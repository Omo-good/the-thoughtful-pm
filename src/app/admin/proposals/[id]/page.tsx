import Link from "next/link";
import { notFound } from "next/navigation";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { money, dateText, dateTimeText } from "@/lib/workspace";
import { Notice, button, card, field, ghostButton, label, muted } from "../../ui";
import { declineProposal, newProposalVersion, recordAcceptance, saveProposal, sendProposal, verifyAcceptance } from "../../workspace-actions";

type Proposal = {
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
  sent_at: Date | null;
  link_expires_at: Date | null;
  acceptance_method: string | null;
  acceptance_evidence: string | null;
  accepted_at: Date | null;
  verified_at: Date | null;
  full_name: string;
  email: string;
  company: string | null;
  enquiry_status: string;
  created_at: Date | null;
};
type Extras = { fee_basis: string | null; payment_arrangement: string | null; terms: string | null };
type Version = { id: number; version: number; status: string; sent_at: Date | null };

const statusText = (s: string) => (s === "Acceptance Pending Verification" ? "Acceptance pending" : s);
const reference = (id: number) => `PRP-${String(id).padStart(3, "0")}`;
const previewLabel = "text-[11px] font-semibold tracking-[0.2em] text-gold-deep";
const unavailable = "inline-flex h-9 cursor-not-allowed items-center border border-[rgba(28,24,19,0.36)] px-4 text-[13px] opacity-40";

export default async function ProposalPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireToken();
  const { id } = await params;
  const sp = await searchParams;
  const rows = await query<Proposal>(
    `SELECT p.id, p.enquiry_id, p.version, p.status, p.service_name, p.scope, p.deliverables, p.timeline, p.currency, p.fee,
            p.sent_at, p.link_expires_at, p.acceptance_method, p.acceptance_evidence, p.accepted_at, p.verified_at,
            e.full_name, e.email, e.company, e.status AS enquiry_status, p.created_at
     FROM proposals p JOIN enquiries e ON e.id = p.enquiry_id WHERE p.id = ?`,
    [Number(id)],
  );
  const p = rows[0];
  if (!p) notFound();

  // The three extra fields need the proposal-terms migration; until it runs the page shows them empty.
  const extras: Extras = (await query<Extras>("SELECT fee_basis, payment_arrangement, terms FROM proposals WHERE id = ?", [p.id]).catch(() => []))[0] ?? {
    fee_basis: null,
    payment_arrangement: null,
    terms: null,
  };
  const versions = await query<Version>(
    "SELECT id, version, status, sent_at FROM proposals WHERE enquiry_id = ? ORDER BY version DESC",
    [p.enquiry_id],
  );

  const isDraft = p.status === "Draft";
  const hasFee = Number(p.fee) > 0;
  const expired = p.link_expires_at && new Date(p.link_expires_at) < new Date();
  const feeText = hasFee ? money(p.fee, p.currency) : "Not set";
  const sentDate = p.sent_at ? dateText(p.sent_at) : null;

  // The form is one set of fields for both layouts: the desktop left column and the phone form.
  const fieldsDisabled = !isDraft;
  const fieldBox = `${field} w-full`;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs text-[#5C5244]">Proposals / {p.full_name} / {p.service_name}</p>
          <h1 className="mt-1 font-display text-[34px] font-normal leading-tight">
            Proposal {reference(p.id)}{" "}
            <span className="align-middle font-sans text-sm font-semibold text-gold-deep">
              v{p.version} · {statusText(p.status)}
            </span>
          </h1>
        </div>
        <div className="hidden flex-wrap gap-2 md:flex">
          {isDraft ? (
            <button type="submit" form="proposal-form" className={ghostButton}>Save draft</button>
          ) : null}
          <span className={unavailable} aria-disabled="true">Download PDF · not available yet</span>
          <span className={`${unavailable} bg-gold text-ivory`} aria-disabled="true">Send by email · not available yet</span>
        </div>
      </div>

      <Notice saved={sp.saved} error={sp.error} />

      <div className="grid gap-6 md:grid-cols-[400px_minmax(0,1fr)_260px]">
        {/* Left column on desktop, the form on phone */}
        <form id="proposal-form" action={saveProposal} className={`${card} md:border-r md:border-[rgba(28,24,19,0.36)] md:pr-6`}>
          <input type="hidden" name="id" value={p.id} />
          <div className="md:hidden">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-deep">Proposals · v{p.version} · {statusText(p.status)}</p>
          </div>
          <label className="flex flex-col gap-1">
            <span className={label}>Client</span>
            <span className={fieldBox}>{p.full_name}{p.company ? `, ${p.company}` : ""}</span>
          </label>
          <label className="flex flex-col gap-1">
            <span className={label}>Service</span>
            <input name="service_name" defaultValue={p.service_name} required disabled={fieldsDisabled} className={fieldBox} />
          </label>
          <div className="hidden flex-col gap-1 md:flex">
            <span className={label}>Enquiry</span>
            <span className={fieldBox}>{p.full_name} · {p.enquiry_status}</span>
          </div>
          <label className="flex flex-col gap-1">
            <span className={label}>Fee basis</span>
            <input name="fee_basis" defaultValue={extras.fee_basis ?? ""} disabled={fieldsDisabled} placeholder="Fixed fee" className={fieldBox} />
          </label>
          <label className="flex flex-col gap-1">
            <span className={label}>Payment arrangement</span>
            <input name="payment_arrangement" defaultValue={extras.payment_arrangement ?? ""} disabled={fieldsDisabled} placeholder="[Payment arrangement]" className={fieldBox} />
          </label>
          <div className="grid grid-cols-[2fr_1fr] gap-3">
            <label className="flex flex-col gap-1">
              <span className={label}>Fee</span>
              <input name="fee" inputMode="decimal" defaultValue={hasFee ? Number(p.fee) : ""} placeholder="1200000" required disabled={fieldsDisabled} className={fieldBox} />
            </label>
            <label className="flex flex-col gap-1">
              <span className={label}>Currency</span>
              <select name="currency" defaultValue={p.currency} disabled={fieldsDisabled} className={fieldBox}>
                <option value="NGN">NGN</option>
                <option value="USD">USD</option>
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className={label}>Scope summary</span>
            <textarea name="scope" rows={4} defaultValue={p.scope ?? ""} disabled={fieldsDisabled} className={fieldBox} />
          </label>
          <label className="flex flex-col gap-1">
            <span className={label}>Deliverables</span>
            <textarea name="deliverables" rows={3} defaultValue={p.deliverables ?? ""} disabled={fieldsDisabled} className={fieldBox} />
          </label>
          <label className="flex flex-col gap-1">
            <span className={label}>Timeline</span>
            <textarea name="timeline" rows={2} defaultValue={p.timeline ?? ""} disabled={fieldsDisabled} className={fieldBox} />
          </label>
          <label className="flex flex-col gap-1">
            <span className={label}>Terms</span>
            <textarea name="terms" rows={4} defaultValue={extras.terms ?? ""} disabled={fieldsDisabled} className={fieldBox} />
          </label>
          {isDraft ? (
            <p className="text-xs leading-relaxed text-[#5C5244]">Save the draft before you send it.</p>
          ) : (
            <p className="text-xs leading-relaxed text-[#5C5244]">Sent versions are read-only. Use New version to change the terms.</p>
          )}
          <div className="flex flex-col gap-3 md:hidden">
            {isDraft ? <button type="submit" className={ghostButton}>Save draft</button> : null}
            <a href="#preview" className={button}>Review</a>
          </div>
        </form>

        {/* Preview: desktop centre column, and the review section on phone */}
        <section id="preview" className="flex flex-col gap-4 bg-white p-6 md:p-10">
          <p className={previewLabel}>Preview</p>
          <h2 className="font-display text-[34px] font-normal leading-tight">{p.service_name} for {p.company || p.full_name}</h2>
          <p className="text-sm text-[#5C5244]">
            Prepared for {p.full_name} · Version {p.version}{sentDate ? ` · ${sentDate}` : ""}
          </p>
          {p.scope ? <p className="whitespace-pre-wrap text-sm leading-relaxed">{p.scope}</p> : <p className={muted}>No scope summary yet.</p>}
          {p.deliverables ? (
            <div>
              <p className={label}>Deliverables</p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{p.deliverables}</p>
            </div>
          ) : null}
          {p.timeline ? (
            <div>
              <p className={label}>Timeline</p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{p.timeline}</p>
            </div>
          ) : null}
          <div>
            <p className={label}>Fee</p>
            <p className="mt-1 text-sm">{feeText}{extras.fee_basis ? ` · ${extras.fee_basis}` : ""}</p>
          </div>
          {extras.payment_arrangement ? (
            <div>
              <p className={label}>Payment arrangement</p>
              <p className="mt-1 text-sm">{extras.payment_arrangement}</p>
            </div>
          ) : null}
          {extras.terms ? (
            <div>
              <p className={label}>Terms</p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{extras.terms}</p>
            </div>
          ) : null}
        </section>

        {/* Right column: versions, acceptance and actions */}
        <aside className="flex flex-col gap-6">
          <section className={card}>
            <p className={label}>Versions</p>
            {versions.map((v) => (
              <Link
                key={v.id}
                href={`/admin/proposals/${v.id}`}
                className={`flex flex-col gap-1 border p-3 text-sm ${v.id === p.id ? "border-gold" : "border-[rgba(28,24,19,0.36)]"}`}
              >
                <span className="font-semibold">v{v.version} · {statusText(v.status)}</span>
                <span className="text-xs text-[#5C5244]">
                  {v.sent_at ? `${dateText(v.sent_at)} · read only` : "Not yet sent"}
                </span>
              </Link>
            ))}
            <p className="text-xs leading-relaxed text-[#5C5244]">
              Acceptance is verified before any client or engagement is created.
            </p>
          </section>

          <section className={card}>
            <p className={label}>Acceptance</p>
            {p.status === "Sent" ? (
              <form action={recordAcceptance} className="flex flex-col gap-3">
                <input type="hidden" name="id" value={p.id} />
                <p className="text-sm">Link valid until {dateTimeText(p.link_expires_at)}{expired ? " (expired)" : ""}.</p>
                <label className="flex flex-col gap-1">
                  <span className={label}>How the client accepted</span>
                  <select name="method" required className={field} defaultValue="">
                    <option value="" disabled>Choose</option>
                    <option value="Email">Email</option>
                    <option value="Secure link">Secure link</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className={label}>Evidence</span>
                  <input name="evidence" required placeholder="Email date and subject, or link timestamp" className={field} />
                </label>
                <button type="submit" className={button}>Record acceptance</button>
              </form>
            ) : null}
            {p.status === "Acceptance Pending Verification" ? (
              <div className="flex flex-col gap-3 text-sm">
                <p>Recorded by {p.acceptance_method} on {dateTimeText(p.accepted_at)}. Evidence: {p.acceptance_evidence}</p>
                <p className="text-[#8A3B2E]">Check the evidence, then verify. Verifying creates the client and engagement.</p>
                <form action={verifyAcceptance}>
                  <input type="hidden" name="id" value={p.id} />
                  <button type="submit" className={button}>Verify acceptance</button>
                </form>
              </div>
            ) : null}
            {p.status === "Accepted" ? <p className="text-sm">Accepted by {p.acceptance_method} and verified on {dateTimeText(p.verified_at)}.</p> : null}
            {p.status === "Superseded" ? <p className={muted}>A later version was accepted, so this one is superseded.</p> : null}
            {p.status === "Declined" ? <p className={muted}>This version was declined.</p> : null}
            {isDraft ? <p className={muted}>Send the proposal first.</p> : null}
          </section>

          <section className={card}>
            <p className={label}>Actions</p>
            {isDraft ? (
              <form action={sendProposal} className="flex flex-col gap-2">
                <input type="hidden" name="id" value={p.id} />
                <button type="submit" className={button} disabled={!hasFee}>Mark as sent and create link</button>
                <p className="text-xs text-[#5C5244]">This records the send and the 30-day acceptance link. It does not email the client.</p>
              </form>
            ) : null}
            {p.status === "Sent" || p.status === "Acceptance Pending Verification" ? (
              <form action={declineProposal}>
                <input type="hidden" name="id" value={p.id} />
                <button type="submit" className={ghostButton}>Mark as declined</button>
              </form>
            ) : null}
            {!isDraft ? (
              <form action={newProposalVersion}>
                <input type="hidden" name="id" value={p.id} />
                <button type="submit" className={ghostButton}>New version</button>
              </form>
            ) : null}
          </section>

          <section className={card}>
            <p className={label}>Client</p>
            <p className="text-sm">{p.full_name}{p.company ? `, ${p.company}` : ""}</p>
            <a href={`mailto:${p.email}`} className="text-sm text-gold-deep underline underline-offset-4">{p.email}</a>
            <Link href="/admin/enquiries" className="text-sm text-gold-deep underline underline-offset-4">View the enquiry</Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
