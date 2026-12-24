import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { money, dateText } from "@/lib/workspace";
import { Badge, Empty, Notice, PageHead, button, card, field, label, muted, table, td, th } from "../ui";
import { rejectPayment, verifyPayment } from "../workspace-actions";

type Row = {
  id: number; invoice_id: number; amount: string; currency: string; paid_on: Date; method: string; reference: string | null;
  notes: string | null; status: string; invoice_number: string | null; milestone: string; invoice_amount: string; client: string;
  verified_total: string;
};

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireToken();
  const sp = await searchParams;
  const rows = await query<Row>(
    `SELECT p.id, p.invoice_id, p.amount, p.currency, p.paid_on, p.method, p.reference, p.notes, p.status,
            i.number AS invoice_number, i.milestone, i.amount AS invoice_amount, c.name AS client,
            (SELECT COALESCE(SUM(v.amount), 0) FROM payments v WHERE v.invoice_id = i.id AND v.status = 'Verified') AS verified_total
     FROM payments p JOIN invoices i ON i.id = p.invoice_id JOIN engagements e ON e.id = i.engagement_id JOIN clients c ON c.id = e.client_id
     ORDER BY (p.status = 'Pending Verification') DESC, p.id DESC LIMIT 300`,
  );
  const pending = rows.filter((r) => r.status === "Pending Verification");
  const others = rows.filter((r) => r.status !== "Pending Verification");

  return (
    <>
      <PageHead kickerText="Money in" title="Payments">
        <p className="text-sm text-[#5C5244]">{pending.length === 0 ? "Nothing waiting for verification." : `${pending.length} waiting for verification.`}</p>
      </PageHead>
      <Notice saved={sp.saved} error={sp.error} />

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-[24px] font-normal">Pending verification</h2>
        {pending.length === 0 ? <Empty>Recorded payments appear here until you verify them against the bank.</Empty> : null}
        {pending.map((r) => {
          const after = Number(r.verified_total) + Number(r.amount);
          const over = after > Number(r.invoice_amount);
          return (
            <article key={r.id} className={card}>
              <div className="flex flex-col gap-1 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="font-display text-[20px]">{money(r.amount, r.currency)} · {r.client}</p>
                  <p className="text-sm">{r.milestone}{r.invoice_number ? ` · ${r.invoice_number}` : ""}</p>
                  <p className={muted}>Received {dateText(r.paid_on)}{r.reference ? ` · Ref ${r.reference}` : ""}</p>
                  {r.notes ? <p className="text-sm">{r.notes}</p> : null}
                </div>
                <Badge tone="gold">Pending Verification</Badge>
              </div>
              <p className="text-sm">
                Invoice {money(r.invoice_amount, r.currency)} · already verified {money(r.verified_total, r.currency)} · balance after this {money(Math.max(Number(r.invoice_amount) - after, 0), r.currency)}
              </p>
              {over ? <p className="text-sm text-[#8A3B2E]">This would overpay the invoice. It is flagged for you to decide, and nothing is allocated automatically.</p> : null}
              <div className="flex flex-col gap-3 border-t border-[#EFE6D6] pt-4 md:flex-row md:items-end">
                <form action={verifyPayment}>
                  <input type="hidden" name="id" value={r.id} />
                  <button type="submit" className={button}>Verify and issue receipt</button>
                </form>
                <form action={rejectPayment} className="flex flex-1 flex-col gap-2 md:flex-row md:items-end">
                  <input type="hidden" name="id" value={r.id} />
                  <label className="flex flex-1 flex-col gap-1"><span className={label}>Reason to reject</span><input name="reason" className={field} /></label>
                  <button type="submit" className="inline-flex h-9 items-center border border-[#9C4A34] px-4 text-[13px] text-[#8A3B2E]">Reject</button>
                </form>
              </div>
            </article>
          );
        })}
      </section>

      {others.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-[24px] font-normal">History</h2>
          <div className="overflow-x-auto bg-white">
            <table className={table}>
              <thead><tr><th className={th}>Date</th><th className={th}>Client</th><th className={th}>Invoice</th><th className={th}>Amount</th><th className={th}>Status</th></tr></thead>
              <tbody>{others.map((r) => (
                <tr key={r.id}><td className={td}>{dateText(r.paid_on)}</td><td className={td}>{r.client}</td><td className={td}>{r.invoice_number ?? r.milestone}</td><td className={td}>{money(r.amount, r.currency)}</td><td className={td}><Badge tone={r.status === "Verified" ? "green" : "terra"}>{r.status}</Badge></td></tr>
              ))}</tbody>
            </table>
          </div>
        </section>
      ) : null}
    </>
  );
}
