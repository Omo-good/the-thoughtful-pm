import Link from "next/link";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { money, dateText } from "@/lib/workspace";
import { Empty, PageHead, table, td, th } from "../ui";

type Row = { number: string; amount: string; currency: string; paid_on: Date; client: string; invoice_number: string | null };

export default async function ReceiptsPage() {
  await requireToken();
  const rows = await query<Row>(
    `SELECT r.number, p.amount, p.currency, p.paid_on, c.name AS client, i.number AS invoice_number
     FROM receipts r JOIN payments p ON p.id = r.payment_id JOIN invoices i ON i.id = p.invoice_id
     JOIN engagements e ON e.id = i.engagement_id JOIN clients c ON c.id = e.client_id
     ORDER BY r.issued_at DESC LIMIT 300`,
  );
  return (
    <>
      <PageHead kickerText="Money in" title="Receipts">
        <p className="text-sm text-[#5C5244]">Receipts are issued only for verified payments.</p>
      </PageHead>
      {rows.length === 0 ? <Empty>No receipts yet.</Empty> : (
        <div className="overflow-x-auto bg-white">
          <table className={table}>
            <thead><tr><th className={th}>Receipt</th><th className={th}>Client</th><th className={th}>Invoice</th><th className={th}>Amount</th><th className={th}>Paid</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.number}>
                <td className={td}><Link href={`/admin/receipts/${r.number}`} className="text-gold underline underline-offset-4">{r.number}</Link></td>
                <td className={td}>{r.client}</td><td className={td}>{r.invoice_number ?? ""}</td>
                <td className={td}>{money(r.amount, r.currency)}</td><td className={td}>{dateText(r.paid_on)}</td>
              </tr>))}</tbody>
          </table>
        </div>
      )}
    </>
  );
}
