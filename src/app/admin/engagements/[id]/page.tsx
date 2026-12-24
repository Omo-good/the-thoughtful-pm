import Link from "next/link";
import { notFound } from "next/navigation";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { ENGAGEMENT_STATUSES, money, dateText, isOverdue } from "@/lib/workspace";
import { Badge, Notice, PageHead, button, card, field, ghostButton, label, muted, table, td, th } from "../../ui";
import { setEngagementStatus, setException, setOnboarding } from "../../workspace-actions";

type Eng = {
  id: number; client_id: number; client: string; enquiry_id: number; proposal_id: number; title: string; currency: string;
  fee: string; first_payment_pct: number; status: string; onboarding_done: number; exception_reason: string | null; created_at: Date | null;
};
type Inv = { id: number; number: string | null; milestone: string; amount: string; currency: string; status: string; due_date: Date | null };

export default async function EngagementPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireToken();
  const { id } = await params;
  const sp = await searchParams;
  const eid = Number(id);
  const rows = await query<Eng>(
    `SELECT e.id, e.client_id, c.name AS client, e.enquiry_id, e.proposal_id, e.title, e.currency, e.fee, e.first_payment_pct,
            e.status, e.onboarding_done, e.exception_reason, e.created_at
     FROM engagements e JOIN clients c ON c.id = e.client_id WHERE e.id = ?`,
    [eid],
  );
  const e = rows[0];
  if (!e) notFound();
  const invoices = await query<Inv>("SELECT id, number, milestone, amount, currency, status, due_date FROM invoices WHERE engagement_id = ? ORDER BY id ASC", [eid]);
  const first = invoices[0];
  const firstPaid = first?.status === "Paid" || first?.status === "Partially Paid";
  const onboarded = Boolean(e.onboarding_done);
  const readyMet = firstPaid && onboarded;
  const readyOk = readyMet || Boolean(e.exception_reason);

  return (
    <>
      <PageHead kickerText="Engagement" title={e.title}>
        <p className="flex flex-wrap items-center gap-3 text-sm">
          <Badge>{e.status}</Badge>
          <Link href={`/admin/clients/${e.client_id}`} className="text-gold underline underline-offset-4">{e.client}</Link>
        </p>
      </PageHead>
      <Notice saved={sp.saved} error={sp.error} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-6">
          <section className={card}>
            <h2 className="font-display text-[22px] font-normal">Agreed terms</h2>
            <dl className="grid gap-2 text-sm md:grid-cols-2">
              <div><dt className={muted}>Fee</dt><dd>{money(e.fee, e.currency)}</dd></div>
              <div><dt className={muted}>First payment</dt><dd>{e.first_payment_pct}%</dd></div>
              <div><dt className={muted}>Started</dt><dd>{dateText(e.created_at)}</dd></div>
              <div><dt className={muted}>Proposal</dt><dd><Link href={`/admin/proposals/${e.proposal_id}`} className="text-gold underline underline-offset-4">View accepted version</Link></dd></div>
            </dl>
          </section>

          <section className={card}>
            <h2 className="font-display text-[22px] font-normal">Invoices</h2>
            <div className="overflow-x-auto"><table className={table}>
              <thead><tr><th className={th}>Milestone</th><th className={th}>Number</th><th className={th}>Amount</th><th className={th}>Due</th><th className={th}>Status</th></tr></thead>
              <tbody>{invoices.map((i) => (
                <tr key={i.id}>
                  <td className={td}><Link href={`/admin/invoices/${i.id}`} className="text-gold underline underline-offset-4">{i.milestone}</Link></td>
                  <td className={td}>{i.number ?? "Not issued"}</td>
                  <td className={td}>{money(i.amount, i.currency)}</td>
                  <td className={td}>{dateText(i.due_date)}</td>
                  <td className={td}><Badge tone={isOverdue(i.status, i.due_date) ? "terra" : "gold"}>{isOverdue(i.status, i.due_date) ? "Overdue" : i.status}</Badge></td>
                </tr>))}</tbody>
            </table></div>
          </section>

          <section className={card}>
            <h2 className="font-display text-[22px] font-normal">Onboarding</h2>
            <form action={setOnboarding} className="flex flex-wrap items-center gap-3 text-sm">
              <input type="hidden" name="id" value={e.id} />
              <input type="hidden" name="done" value={onboarded ? "0" : "1"} />
              <span>{onboarded ? "Onboarding complete." : "Onboarding not yet complete."}</span>
              <button type="submit" className={ghostButton}>{onboarded ? "Mark as not complete" : "Mark onboarding complete"}</button>
            </form>
          </section>

          <section className={card}>
            <h2 className="font-display text-[22px] font-normal">Exception</h2>
            <form action={setException} className="flex flex-col gap-2">
              <input type="hidden" name="id" value={e.id} />
              <label className="flex flex-col gap-1"><span className={label}>Documented exception (leave blank to clear)</span>
                <input name="reason" defaultValue={e.exception_reason ?? ""} className={field} /></label>
              <button type="submit" className={ghostButton}>Save exception</button>
            </form>
          </section>
        </div>

        <aside className="flex flex-col gap-6">
          <section className={card}>
            <h2 className="font-display text-[20px] font-normal">Ready to Start check</h2>
            <ul className="flex flex-col gap-1 text-sm">
              <li>{firstPaid ? "✓" : "✗"} Initial payment verified</li>
              <li>{onboarded ? "✓" : "✗"} Onboarding complete</li>
              <li>{e.exception_reason ? "✓" : "–"} Documented exception (optional)</li>
            </ul>
            <form action={setEngagementStatus} className="flex flex-col gap-2">
              <input type="hidden" name="id" value={e.id} />
              <label className="flex flex-col gap-1"><span className={label}>Status</span>
                <select name="status" defaultValue={e.status} className={field}>
                  {ENGAGEMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select></label>
              <button type="submit" className={button}>Update status</button>
              {!readyOk ? <p className="text-xs text-[#8A3B2E]">Ready to Start is blocked until the first payment is verified and onboarding is complete, or an exception is recorded.</p> : null}
            </form>
          </section>
        </aside>
      </div>
    </>
  );
}
