import Link from "next/link";
import { notFound } from "next/navigation";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { money, dateTimeText } from "@/lib/workspace";
import { Badge, Notice, PageHead, button, card, field, ghostButton, label, muted } from "../../ui";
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
};

const tone = (s: string) => (s === "Accepted" ? "green" : s === "Declined" || s === "Acceptance Pending Verification" ? "terra" : s === "Superseded" ? "muted" : "gold");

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
            e.full_name, e.email, e.company
     FROM proposals p JOIN enquiries e ON e.id = p.enquiry_id WHERE p.id = ?`,
    [Number(id)],
  );
  const p = rows[0];
  if (!p) notFound();

  const isDraft = p.status === "Draft";
  const hasFee = Number(p.fee) > 0;
  const expired = p.link_expires_at && new Date(p.link_expires_at) < new Date();
  // Sent versions are read-only; their content cannot change after the client has seen them.
  const readOnlyText = "text-sm leading-relaxed whitespace-pre-wrap";

  return (
    <>
      <PageHead kickerText={`Proposal · version ${p.version}`} title={p.full_name}>
        <p className="flex flex-wrap items-center gap-3 text-sm">
          <Badge tone={tone(p.status)}>{p.status}</Badge>
          <Link href="/admin/proposals" className="text-gold underline underline-offset-4">All proposals</Link>
        </p>
      </PageHead>
      <Notice saved={sp.saved} error={sp.error} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-6">
          {isDraft ? (
            <form action={saveProposal} className={card}>
              <input type="hidden" name="id" value={p.id} />
              <h2 className="font-display text-[22px] font-normal">Proposal</h2>
              <label className="flex flex-col gap-1">
                <span className={label}>Service</span>
                <input name="service_name" defaultValue={p.service_name} required className={field} />
              </label>
              <label className="flex flex-col gap-1">
                <span className={label}>Scope</span>
                <textarea name="scope" rows={5} defaultValue={p.scope ?? ""} className={field} />
              </label>
              <label className="flex flex-col gap-1">
                <span className={label}>Deliverables</span>
                <textarea name="deliverables" rows={4} defaultValue={p.deliverables ?? ""} className={field} />
              </label>
              <label className="flex flex-col gap-1">
                <span className={label}>Timeline</span>
                <textarea name="timeline" rows={2} defaultValue={p.timeline ?? ""} className={field} />
              </label>
              <div className="grid gap-3 md:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className={label}>Currency</span>
                  <select name="currency" defaultValue={p.currency} className={field}>
                    <option value="NGN">NGN</option>
                    <option value="USD">USD</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className={label}>Fee</span>
                  <input name="fee" inputMode="decimal" defaultValue={Number(p.fee) > 0 ? Number(p.fee) : ""} placeholder="1200000" required className={field} />
                </label>
              </div>
              <div className="flex flex-wrap gap-3">
                <button type="submit" className={ghostButton}>Save draft</button>
              </div>
            </form>
          ) : (
            <section className={card}>
              <h2 className="font-display text-[22px] font-normal">{p.service_name}</h2>
              <p className={muted}>Fee: {hasFee ? money(p.fee, p.currency) : "not set"}</p>
              {p.scope ? <div><p className={label}>Scope</p><p className={readOnlyText}>{p.scope}</p></div> : null}
              {p.deliverables ? <div><p className={label}>Deliverables</p><p className={readOnlyText}>{p.deliverables}</p></div> : null}
              {p.timeline ? <div><p className={label}>Timeline</p><p className={readOnlyText}>{p.timeline}</p></div> : null}
              <p className="text-xs text-[#5C5244]">Sent versions are read-only. Use New version to change the terms.</p>
            </section>
          )}

          <section className={card}>
            <h2 className="font-display text-[22px] font-normal">Acceptance</h2>
            {p.status === "Sent" ? (
              <form action={recordAcceptance} className="flex flex-col gap-3">
                <input type="hidden" name="id" value={p.id} />
                <p className="text-sm">
                  Link valid until {dateTimeText(p.link_expires_at)}{expired ? " (expired)" : ""}.
                </p>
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
                <p>
                  Recorded by {p.acceptance_method} on {dateTimeText(p.accepted_at)}. Evidence: {p.acceptance_evidence}
                </p>
                <p className="text-[#8A3B2E]">Check the evidence, then verify. Verifying creates the client and engagement.</p>
                <form action={verifyAcceptance}>
                  <input type="hidden" name="id" value={p.id} />
                  <button type="submit" className={button}>Verify acceptance</button>
                </form>
              </div>
            ) : null}

            {p.status === "Accepted" ? (
              <p className="text-sm">Accepted by {p.acceptance_method} and verified on {dateTimeText(p.verified_at)}.</p>
            ) : null}
            {p.status === "Superseded" ? <p className={muted}>A later version was accepted, so this one is superseded.</p> : null}
            {p.status === "Declined" ? <p className={muted}>This version was declined.</p> : null}
            {p.status === "Draft" ? <p className={muted}>Send the proposal first.</p> : null}
          </section>
        </div>

        <aside className="flex flex-col gap-6">
          <section className={card}>
            <h2 className="font-display text-[20px] font-normal">Actions</h2>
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
            {p.status !== "Draft" ? (
              <form action={newProposalVersion}>
                <input type="hidden" name="id" value={p.id} />
                <button type="submit" className={ghostButton}>New version</button>
              </form>
            ) : null}
          </section>

          <section className={card}>
            <h2 className="font-display text-[20px] font-normal">Client</h2>
            <p className="text-sm">{p.full_name}{p.company ? `, ${p.company}` : ""}</p>
            <a href={`mailto:${p.email}`} className="text-sm text-gold underline underline-offset-4">{p.email}</a>
            <Link href={`/admin/enquiries`} className="text-sm text-gold underline underline-offset-4">View the enquiry</Link>
          </section>
        </aside>
      </div>
    </>
  );
}
