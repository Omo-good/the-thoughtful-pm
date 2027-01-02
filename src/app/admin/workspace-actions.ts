"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import {
  ACCEPTANCE_LINK_DAYS,
  ENGAGEMENT_STATUSES,
  CLIENT_STATUSES,
  exec,
  isCurrency,
  logAudit,
  nextNumber,
  lagosYear,
  parseAmount,
  parseDate,
  splitFee,
  text,
  FIRST_PAYMENT_PCT,
} from "@/lib/workspace";

type EnquiryRow = {
  id: number;
  full_name: string;
  email: string;
  company: string | null;
  service_required: string;
  preferred_currency: string | null;
  status: string;
};
type ProposalRow = {
  id: number;
  enquiry_id: number;
  version: number;
  status: string;
  service_name: string;
  scope: string | null;
  deliverables: string | null;
  timeline: string | null;
  currency: string;
  fee: string;
};
type InvoiceRow = {
  id: number;
  engagement_id: number;
  number: string | null;
  milestone: string;
  amount: string;
  currency: string;
  due_date: Date | string | null;
  status: string;
  note: string | null;
};
type PaymentRow = { id: number; invoice_id: number; amount: string; status: string };

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

/** Changes the enquiry's status for the proposal flow and records it in the history. */
async function moveEnquiry(enquiryId: number, to: string, reason: string | null): Promise<void> {
  const rows = await query<{ status: string }>("SELECT status FROM enquiries WHERE id = ?", [enquiryId]);
  const from = rows[0]?.status ?? null;
  if (from === to) return;
  await exec("UPDATE enquiries SET status = ? WHERE id = ?", [to, enquiryId]);
  await exec("INSERT INTO enquiry_history (enquiry_id, from_status, to_status, reason) VALUES (?, ?, ?, ?)", [
    enquiryId,
    from,
    to,
    reason,
  ]);
}

async function getProposal(id: number): Promise<ProposalRow | undefined> {
  const rows = await query<ProposalRow>(
    "SELECT id, enquiry_id, version, status, service_name, scope, deliverables, timeline, currency, fee FROM proposals WHERE id = ?",
    [id],
  );
  return rows[0];
}

function refresh() {
  revalidatePath("/admin", "layout");
}

// ---------- Proposals ----------

/** Creates a new draft proposal for an enquiry, as version 1 or the next version after the latest one. */
export async function createProposal(formData: FormData) {
  await requireToken();
  const enquiryId = Number(formData.get("enquiry_id"));
  const enquiries = await query<EnquiryRow>(
    "SELECT id, full_name, email, company, service_required, preferred_currency, status FROM enquiries WHERE id = ?",
    [enquiryId],
  );
  const enquiry = enquiries[0];
  if (!enquiry) fail("/admin/proposals", "That enquiry no longer exists.");

  const latest = await query<{ v: number | null }>("SELECT MAX(version) AS v FROM proposals WHERE enquiry_id = ?", [enquiryId]);
  const version = (latest[0]?.v ?? 0) + 1;
  const currency = enquiry.preferred_currency && isCurrency(enquiry.preferred_currency) ? enquiry.preferred_currency : "NGN";

  const res = await exec(
    "INSERT INTO proposals (enquiry_id, version, status, service_name, currency, fee) VALUES (?, ?, 'Draft', ?, ?, 0)",
    [enquiryId, version, enquiry.service_required, currency],
  );
  await logAudit("proposal.created", "proposal", res.insertId, `Version ${version} for enquiry ${enquiryId}`);
  refresh();
  redirect(`/admin/proposals/${res.insertId}`);
}

/** Starts a new draft from a sent or declined version. The original is never changed. */
export async function newProposalVersion(formData: FormData) {
  await requireToken();
  const source = await getProposal(Number(formData.get("id")));
  if (!source) fail("/admin/proposals", "That proposal no longer exists.");
  const latest = await query<{ v: number }>("SELECT MAX(version) AS v FROM proposals WHERE enquiry_id = ?", [source.enquiry_id]);
  const version = (latest[0]?.v ?? source.version) + 1;
  const res = await exec(
    `INSERT INTO proposals (enquiry_id, version, status, service_name, scope, deliverables, timeline, currency, fee)
     VALUES (?, ?, 'Draft', ?, ?, ?, ?, ?, ?)`,
    [source.enquiry_id, version, source.service_name, source.scope, source.deliverables, source.timeline, source.currency, source.fee],
  );
  await logAudit("proposal.new_version", "proposal", res.insertId, `From version ${source.version}`);
  refresh();
  redirect(`/admin/proposals/${res.insertId}`);
}

export async function saveProposal(formData: FormData) {
  await requireToken();
  const id = Number(formData.get("id"));
  const path = `/admin/proposals/${id}`;
  const proposal = await getProposal(id);
  if (!proposal) fail("/admin/proposals", "That proposal no longer exists.");
  if (proposal.status !== "Draft") fail(path, "Only a draft can be edited. Use New version to change a sent proposal.");

  const serviceName = text(formData.get("service_name"), 200);
  if (!serviceName) fail(path, "Add the service name.");
  const currency = String(formData.get("currency") ?? "");
  if (!isCurrency(currency)) fail(path, "Choose NGN or USD.");
  const fee = parseAmount(formData.get("fee"));
  if (fee === null) fail(path, "Enter the fee as a positive amount, for example 1200000.");

  const core = [serviceName, text(formData.get("scope"), 4000), text(formData.get("deliverables"), 4000), text(formData.get("timeline"), 1000), currency, fee, id] as const;
  const extras = [text(formData.get("fee_basis"), 60) || null, text(formData.get("payment_arrangement"), 200) || null, text(formData.get("terms"), 4000) || null];
  // Until the proposal-terms migration has run, the three extra fields are left out rather than failing the save.
  await exec(
    "UPDATE proposals SET service_name = ?, scope = ?, deliverables = ?, timeline = ?, currency = ?, fee = ?, fee_basis = ?, payment_arrangement = ?, terms = ? WHERE id = ?",
    [...core.slice(0, 6), ...extras, id],
  ).catch(() =>
    exec("UPDATE proposals SET service_name = ?, scope = ?, deliverables = ?, timeline = ?, currency = ?, fee = ? WHERE id = ?", [...core]),
  );
  refresh();
  redirect(`${path}?saved=1`);
}

/** Marks a draft as sent and creates the acceptance link, valid for 30 days. Nothing is emailed by this action. */
export async function sendProposal(formData: FormData) {
  await requireToken();
  const id = Number(formData.get("id"));
  const path = `/admin/proposals/${id}`;
  const proposal = await getProposal(id);
  if (!proposal) fail("/admin/proposals", "That proposal no longer exists.");
  if (proposal.status !== "Draft") fail(path, "This proposal has already been sent.");
  if (Number(proposal.fee) <= 0) fail(path, "Save a fee before sending.");

  const token = randomBytes(24).toString("hex");
  await exec(
    `UPDATE proposals SET status = 'Sent', sent_at = NOW(), link_token = ?,
       link_expires_at = DATE_ADD(NOW(), INTERVAL ${ACCEPTANCE_LINK_DAYS} DAY) WHERE id = ?`,
    [token, id],
  );
  await moveEnquiry(proposal.enquiry_id, "Proposal Sent", `Proposal version ${proposal.version} sent`);
  await logAudit("proposal.sent", "proposal", id, `Version ${proposal.version}`);
  refresh();
  redirect(`${path}?saved=1`);
}

/** Records how the client accepted: an email or the secure link. Verification comes next. */
export async function recordAcceptance(formData: FormData) {
  await requireToken();
  const id = Number(formData.get("id"));
  const path = `/admin/proposals/${id}`;
  const proposal = await getProposal(id);
  if (!proposal) fail("/admin/proposals", "That proposal no longer exists.");
  if (proposal.status !== "Sent") fail(path, "Only a sent proposal can record an acceptance.");
  const method = String(formData.get("method") ?? "");
  if (method !== "Email" && method !== "Secure link") fail(path, "Choose how the client accepted.");
  const evidence = text(formData.get("evidence"), 500);
  if (!evidence) fail(path, "Add the evidence, such as the email date or the link timestamp.");

  await exec(
    "UPDATE proposals SET status = 'Acceptance Pending Verification', acceptance_method = ?, acceptance_evidence = ?, accepted_at = NOW() WHERE id = ?",
    [method, evidence, id],
  );
  await logAudit("proposal.acceptance_recorded", "proposal", id, `${method}: ${evidence}`);
  refresh();
  redirect(`${path}?saved=1`);
}

/**
 * Verifies an acceptance. Only now does the system create or reuse the client (matched by email),
 * create the engagement, and draft the two payment milestones from the service arrangement.
 */
export async function verifyAcceptance(formData: FormData) {
  await requireToken();
  const id = Number(formData.get("id"));
  const path = `/admin/proposals/${id}`;
  const proposal = await getProposal(id);
  if (!proposal) fail("/admin/proposals", "That proposal no longer exists.");
  if (proposal.status !== "Acceptance Pending Verification") fail(path, "This acceptance is not waiting for verification.");

  const enquiries = await query<EnquiryRow>(
    "SELECT id, full_name, email, company, service_required, preferred_currency, status FROM enquiries WHERE id = ?",
    [proposal.enquiry_id],
  );
  const enquiry = enquiries[0];
  if (!enquiry) fail(path, "The enquiry for this proposal no longer exists.");

  await exec("UPDATE proposals SET status = 'Accepted', verified_at = NOW() WHERE id = ?", [id]);
  await exec(
    "UPDATE proposals SET status = 'Superseded' WHERE enquiry_id = ? AND id <> ? AND status IN ('Sent', 'Acceptance Pending Verification')",
    [proposal.enquiry_id, id],
  );
  await moveEnquiry(proposal.enquiry_id, "Accepted", `Proposal version ${proposal.version} accepted and verified`);

  // Reuse a client with the same email; otherwise create one.
  let clientId: number;
  const existing = enquiry.email
    ? await query<{ id: number }>("SELECT id FROM clients WHERE email = ? LIMIT 1", [enquiry.email])
    : [];
  if (existing[0]) {
    clientId = existing[0].id;
  } else {
    const name = enquiry.company?.trim() || enquiry.full_name;
    const res = await exec(
      "INSERT INTO clients (kind, name, contact_name, email, status) VALUES (?, ?, ?, ?, 'Active')",
      [enquiry.company?.trim() ? "Organisation" : "Individual", name, enquiry.full_name, enquiry.email],
    );
    clientId = res.insertId;
    await logAudit("client.created", "client", clientId, name);
  }

  const fee = Number(proposal.fee);
  const currency = isCurrency(proposal.currency) ? proposal.currency : "NGN";
  const eng = await exec(
    `INSERT INTO engagements (client_id, enquiry_id, proposal_id, title, currency, fee, first_payment_pct, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'Awaiting Initial Payment')`,
    [clientId, proposal.enquiry_id, id, proposal.service_name, currency, fee, FIRST_PAYMENT_PCT],
  );
  const { first, balance } = splitFee(fee, FIRST_PAYMENT_PCT);
  await exec(
    "INSERT INTO invoices (engagement_id, milestone, amount, currency, status) VALUES (?, ?, ?, ?, 'Draft')",
    [eng.insertId, `Initial payment (${FIRST_PAYMENT_PCT}%)`, first, currency],
  );
  await exec(
    "INSERT INTO invoices (engagement_id, milestone, amount, currency, status) VALUES (?, ?, ?, ?, 'Draft')",
    [eng.insertId, `Balance (${100 - FIRST_PAYMENT_PCT}%) after draft deliverables`, balance, currency],
  );
  await logAudit("engagement.created", "engagement", eng.insertId, `From proposal ${id}`);
  refresh();
  redirect(`/admin/engagements/${eng.insertId}`);
}

export async function declineProposal(formData: FormData) {
  await requireToken();
  const id = Number(formData.get("id"));
  const proposal = await getProposal(id);
  if (!proposal) fail("/admin/proposals", "That proposal no longer exists.");
  if (proposal.status !== "Sent" && proposal.status !== "Acceptance Pending Verification") {
    fail(`/admin/proposals/${id}`, "Only a sent proposal can be declined.");
  }
  await exec("UPDATE proposals SET status = 'Declined' WHERE id = ?", [id]);
  await logAudit("proposal.declined", "proposal", id, `Version ${proposal.version}`);
  refresh();
  redirect(`/admin/proposals/${id}?saved=1`);
}

// ---------- Clients ----------

export async function updateClient(formData: FormData) {
  await requireToken();
  const id = Number(formData.get("id"));
  const path = `/admin/clients/${id}`;
  const name = text(formData.get("name"), 200);
  if (!name) fail(path, "Add the client's name.");
  const status = String(formData.get("status") ?? "");
  if (!(CLIENT_STATUSES as readonly string[]).includes(status)) fail(path, "Choose a valid client status.");
  const kind = formData.get("kind") === "Organisation" ? "Organisation" : "Individual";
  await exec(
    "UPDATE clients SET kind = ?, name = ?, contact_name = ?, email = ?, phone = ?, billing_details = ?, status = ?, notes = ? WHERE id = ?",
    [
      kind,
      name,
      text(formData.get("contact_name"), 200) || null,
      text(formData.get("email"), 200) || null,
      text(formData.get("phone"), 60) || null,
      text(formData.get("billing_details"), 1000) || null,
      status,
      text(formData.get("notes"), 2000) || null,
      id,
    ],
  );
  refresh();
  redirect(`${path}?saved=1`);
}

// ---------- Engagements ----------

export async function setEngagementStatus(formData: FormData) {
  await requireToken();
  const id = Number(formData.get("id"));
  const path = `/admin/engagements/${id}`;
  const status = String(formData.get("status") ?? "");
  if (!(ENGAGEMENT_STATUSES as readonly string[]).includes(status)) fail(path, "Choose a valid engagement status.");

  if (status === "Ready to Start") {
    // Ready to Start needs a verified initial payment and onboarding done, or a recorded exception.
    const rows = await query<{ onboarding_done: number; exception_reason: string | null; first_status: string | null }>(
      `SELECT e.onboarding_done, e.exception_reason,
              (SELECT i.status FROM invoices i WHERE i.engagement_id = e.id ORDER BY i.id ASC LIMIT 1) AS first_status
       FROM engagements e WHERE e.id = ?`,
      [id],
    );
    const eng = rows[0];
    if (!eng) fail(path, "That engagement no longer exists.");
    const paid = eng.first_status === "Paid" || eng.first_status === "Partially Paid";
    const onboarded = Boolean(eng.onboarding_done);
    if (!(paid && onboarded) && !eng.exception_reason) {
      fail(path, "Ready to Start needs the initial payment verified and onboarding complete, or a recorded exception.");
    }
  }

  await exec("UPDATE engagements SET status = ? WHERE id = ?", [status, id]);
  await logAudit("engagement.status", "engagement", id, status);
  refresh();
  redirect(`${path}?saved=1`);
}

export async function setOnboarding(formData: FormData) {
  await requireToken();
  const id = Number(formData.get("id"));
  const done = formData.get("done") === "1" ? 1 : 0;
  await exec("UPDATE engagements SET onboarding_done = ? WHERE id = ?", [done, id]);
  refresh();
  redirect(`/admin/engagements/${id}?saved=1`);
}

export async function setException(formData: FormData) {
  await requireToken();
  const id = Number(formData.get("id"));
  const path = `/admin/engagements/${id}`;
  const reason = text(formData.get("reason"), 500);
  await exec("UPDATE engagements SET exception_reason = ? WHERE id = ?", [reason || null, id]);
  if (reason) await logAudit("engagement.exception", "engagement", id, reason);
  refresh();
  redirect(`${path}?saved=1`);
}

// ---------- Invoices ----------

async function getInvoice(id: number): Promise<InvoiceRow | undefined> {
  const rows = await query<InvoiceRow>(
    "SELECT id, engagement_id, number, milestone, amount, currency, due_date, status, note FROM invoices WHERE id = ?",
    [id],
  );
  return rows[0];
}

/** Edits the amount, due date and note while an invoice is still a draft. */
export async function updateInvoice(formData: FormData) {
  await requireToken();
  const id = Number(formData.get("id"));
  const path = `/admin/invoices/${id}`;
  const invoice = await getInvoice(id);
  if (!invoice) fail("/admin/invoices", "That invoice no longer exists.");
  if (invoice.status !== "Draft") fail(path, "Only a draft invoice can be edited. Cancel and reissue to change an issued invoice.");
  const amount = parseAmount(formData.get("amount"));
  if (amount === null) fail(path, "Enter the amount as a positive number.");
  await exec("UPDATE invoices SET amount = ?, due_date = ?, note = ? WHERE id = ?", [
    amount,
    parseDate(formData.get("due_date")),
    text(formData.get("note"), 500) || null,
    id,
  ]);
  refresh();
  redirect(`${path}?saved=1`);
}

/** Issues the invoice and assigns its number (TPM-INV-YYYY-XXX). Issued invoices are read-only. */
export async function issueInvoice(formData: FormData) {
  await requireToken();
  const id = Number(formData.get("id"));
  const path = `/admin/invoices/${id}`;
  const invoice = await getInvoice(id);
  if (!invoice) fail("/admin/invoices", "That invoice no longer exists.");
  if (invoice.status !== "Draft") fail(path, "This invoice has already been issued.");
  if (!parseDate(formData.get("due_date")) && !invoice.due_date) fail(path, "Add a due date before issuing.");
  const due = parseDate(formData.get("due_date"));
  const number = await nextNumber("INV", lagosYear());
  await exec(
    "UPDATE invoices SET status = 'Issued', number = ?, issued_at = NOW(), due_date = COALESCE(?, due_date) WHERE id = ?",
    [number, due, id],
  );
  await logAudit("invoice.issued", "invoice", id, number);
  refresh();
  redirect(`${path}?saved=1`);
}

/** Cancels an issued invoice (kept in the history) and drafts a replacement with the same terms. */
export async function cancelAndReissue(formData: FormData) {
  await requireToken();
  const id = Number(formData.get("id"));
  const path = `/admin/invoices/${id}`;
  const invoice = await getInvoice(id);
  if (!invoice) fail("/admin/invoices", "That invoice no longer exists.");
  if (invoice.status === "Draft" || invoice.status === "Cancelled") fail(path, "Only an issued invoice can be cancelled and reissued.");
  if (invoice.status === "Paid" || invoice.status === "Partially Paid") {
    fail(path, "This invoice has verified payments. Record the correction in the payment history instead.");
  }
  const reason = text(formData.get("reason"), 300);
  if (!reason) fail(path, "Give a reason for cancelling this invoice.");
  await exec("UPDATE invoices SET status = 'Cancelled', note = ? WHERE id = ?", [`Cancelled: ${reason}`, id]);
  const res = await exec(
    "INSERT INTO invoices (engagement_id, milestone, amount, currency, due_date, status, note) VALUES (?, ?, ?, ?, ?, 'Draft', ?)",
    [invoice.engagement_id, invoice.milestone, invoice.amount, invoice.currency, invoice.due_date, `Reissued from ${invoice.number ?? "draft"}`],
  );
  await logAudit("invoice.cancelled", "invoice", id, `${invoice.number ?? "draft"}: ${reason}`);
  refresh();
  redirect(`/admin/invoices/${res.insertId}?saved=1`);
}

// ---------- Payments ----------

/** Records a bank transfer against an issued invoice. Balances change only after verification. */
export async function recordPayment(formData: FormData) {
  await requireToken();
  const invoiceId = Number(formData.get("invoice_id"));
  const path = "/admin/payments";
  const invoice = await getInvoice(invoiceId);
  if (!invoice) fail(path, "That invoice no longer exists.");
  if (invoice.status === "Draft" || invoice.status === "Cancelled") fail(path, "Payments can only be recorded against an issued invoice.");
  const amount = parseAmount(formData.get("amount"));
  if (amount === null) fail(`/admin/invoices/${invoiceId}`, "Enter the amount as a positive number.");
  const paidOn = parseDate(formData.get("paid_on"));
  if (!paidOn) fail(`/admin/invoices/${invoiceId}`, "Choose the date the money arrived.");
  const res = await exec(
    "INSERT INTO payments (invoice_id, amount, currency, paid_on, method, reference, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending Verification')",
    [
      invoiceId,
      amount,
      invoice.currency,
      paidOn,
      text(formData.get("method"), 40) || "Bank transfer",
      text(formData.get("reference"), 200) || null,
      text(formData.get("notes"), 500) || null,
    ],
  );
  await logAudit("payment.recorded", "payment", res.insertId, `${invoice.number ?? invoice.milestone}`);
  refresh();
  redirect(`/admin/payments?saved=1`);
}

/**
 * Verifies a payment. Only verification changes the invoice balance, creates the receipt,
 * and moves a new engagement from Awaiting Initial Payment to Onboarding.
 */
export async function verifyPayment(formData: FormData) {
  await requireToken();
  const id = Number(formData.get("id"));
  const rows = await query<PaymentRow>("SELECT id, invoice_id, amount, status FROM payments WHERE id = ?", [id]);
  const payment = rows[0];
  if (!payment) fail("/admin/payments", "That payment no longer exists.");
  if (payment.status !== "Pending Verification") fail("/admin/payments", "This payment is not waiting for verification.");

  await exec("UPDATE payments SET status = 'Verified', verified_at = NOW() WHERE id = ?", [id]);
  const receiptNo = await nextNumber("RCT", lagosYear());
  await exec("INSERT INTO receipts (payment_id, number) VALUES (?, ?)", [id, receiptNo]);

  const invoice = await getInvoice(payment.invoice_id);
  if (!invoice) fail("/admin/payments", "The invoice for this payment no longer exists.");
  const sums = await query<{ total: string }>(
    "SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE invoice_id = ? AND status = 'Verified'",
    [invoice.id],
  );
  const paid = Number(sums[0]?.total ?? 0);
  const due = Number(invoice.amount);
  const nextStatus = paid >= due ? "Paid" : paid > 0 ? "Partially Paid" : invoice.status;
  await exec("UPDATE invoices SET status = ? WHERE id = ?", [nextStatus, invoice.id]);

  // Overpayments are flagged for the owner, never allocated automatically.
  if (paid > due) await logAudit("payment.overpayment", "invoice", invoice.id, `Paid ${paid} against ${due}`);

  // The first milestone of an engagement, once paid, starts onboarding.
  const first = await query<{ id: number }>("SELECT id FROM invoices WHERE engagement_id = ? ORDER BY id ASC LIMIT 1", [
    invoice.engagement_id,
  ]);
  if (first[0]?.id === invoice.id && (nextStatus === "Paid" || nextStatus === "Partially Paid")) {
    await exec(
      "UPDATE engagements SET status = 'Onboarding' WHERE id = ? AND status = 'Awaiting Initial Payment'",
      [invoice.engagement_id],
    );
  }
  await logAudit("payment.verified", "payment", id, receiptNo);
  refresh();
  redirect(`/admin/receipts/${receiptNo}`);
}

export async function rejectPayment(formData: FormData) {
  await requireToken();
  const id = Number(formData.get("id"));
  const reason = text(formData.get("reason"), 500);
  if (!reason) fail("/admin/payments", "Give a reason for rejecting this payment.");
  await exec("UPDATE payments SET status = 'Rejected', rejected_reason = ? WHERE id = ? AND status = 'Pending Verification'", [reason, id]);
  await logAudit("payment.rejected", "payment", id, reason);
  refresh();
  redirect("/admin/payments?saved=1");
}
