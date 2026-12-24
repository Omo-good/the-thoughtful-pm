import Link from "next/link";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { money, dateText, isOverdue } from "@/lib/workspace";
import { Badge, Empty, PageHead, table, td, th } from "../ui";

type Row = { id: number; number: string | null; milestone: string; amount: string; currency: string; status: string; due_date: Date | null; client: string };

export default async function InvoicesPage() {
  await requireToken();
  const rows = await query<Row>(
    `SELECT i.id, i.number, i.milestone, i.amount, i.currency, i.status, i.due_date, c.name AS client
     FROM invoices i JOIN engagements e ON e.id = i.engagement_id JOIN clients c ON c.id = e.client_id
     ORDER BY i.id DESC LIMIT 300`,
  );
  const overdue = rows.filter((r) => isOverdue(r.status, r.due_date)).length;

  return (
    <>
      <PageHead kickerText="Billing" title="Invoices">
        <p className="text-sm text-[#5C5244]">
          {rows.length === 0 ? "No invoices yet." : `${rows.length} invoices${overdue ? `, ${overdue} overdue` : ""}. Numbers are assigned when an invoice is issued.`}
        </p>
      </PageHead>
      {rows.length === 0 ? (
        <Empty>Invoices are drafted when an engagement is created. Issue them from each engagement.</Empty>
      ) : (
        <div className="overflow-x-auto bg-white">
          <table className={table}>
            <thead><tr><th className={th}>Number</th><th className={th}>Client</th><th className={th}>Milestone</th><th className={th}>Amount</th><th className={th}>Due</th><th className={th}>Status</th></tr></thead>
            <tbody>
              {rows.map((r) => {
                const od = isOverdue(r.status, r.due_date);
                return (
                  <tr key={r.id}>
                    <td className={td}><Link href={`/admin/invoices/${r.id}`} className="text-gold underline underline-offset-4">{r.number ?? "Draft"}</Link></td>
                    <td className={td}>{r.client}</td>
                    <td className={td}>{r.milestone}</td>
                    <td className={td}>{money(r.amount, r.currency)}</td>
                    <td className={td}>{dateText(r.due_date)}</td>
                    <td className={td}><Badge tone={od ? "terra" : "gold"}>{od ? "Overdue" : r.status}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
