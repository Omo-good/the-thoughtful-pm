import Link from "next/link";
import { notFound } from "next/navigation";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { money, dateText } from "@/lib/workspace";
import { muted } from "../../ui";
import { PrintButton } from "../../PrintButton";

type Row = {
  number: string; issued_at: Date | null; amount: string; currency: string; paid_on: Date; reference: string | null;
  invoice_number: string | null; milestone: string; client: string; client_email: string | null; invoice_amount: string; invoice_id: number;
};

export default async function ReceiptPage({ params }: { params: Promise<{ number: string }> }) {
  await requireToken();
  const { number } = await params;
  const rows = await query<Row>(
    `SELECT r.number, r.issued_at, p.amount, p.currency, p.paid_on, p.reference, i.number AS invoice_number, i.milestone,
            i.amount AS invoice_amount, i.id AS invoice_id, c.name AS client, c.email AS client_email
     FROM receipts r JOIN payments p ON p.id = r.payment_id JOIN invoices i ON i.id = p.invoice_id
     JOIN engagements e ON e.id = i.engagement_id JOIN clients c ON c.id = e.client_id WHERE r.number = ?`,
    [number],
  );
  const r = rows[0];
  if (!r) notFound();
  const paidToDate = await query<{ total: string }>(
    "SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE invoice_id = ? AND status = 'Verified'",
    [r.invoice_id],
  );
  const total = Number(paidToDate[0]?.total ?? 0);
  const balance = Math.max(Number(r.invoice_amount) - total, 0);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-gold">Receipt</span>
          <h1 className="mt-2 font-display text-[40px] font-normal">{r.number}</h1>
          <Link href="/admin/receipts" className="text-sm text-gold underline underline-offset-4">All receipts</Link>
        </div>
        <PrintButton />
      </div>

      <section className="mt-6 bg-white p-8 print:mt-0 print:p-0 print:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-display text-[26px]">The Thoughtful PM<span className="text-[#D2B98E]">.</span></p>
            <p className={muted}>Receipt {r.number}</p>
          </div>
          <div className="text-right text-sm">
            <p>Received from</p>
            <p className="font-medium">{r.client}</p>
            {r.client_email ? <p>{r.client_email}</p> : null}
          </div>
        </div>
        <dl className="mt-6 grid gap-3 text-sm md:grid-cols-2">
          <div><dt className={muted}>Amount received</dt><dd className="font-display text-[22px]">{money(r.amount, r.currency)}</dd></div>
          <div><dt className={muted}>Date received</dt><dd>{dateText(r.paid_on)}</dd></div>
          <div><dt className={muted}>For</dt><dd>{r.milestone}{r.invoice_number ? ` · ${r.invoice_number}` : ""}</dd></div>
          <div><dt className={muted}>Reference</dt><dd>{r.reference ?? "None given"}</dd></div>
          <div><dt className={muted}>Invoice total</dt><dd>{money(r.invoice_amount, r.currency)}</dd></div>
          <div><dt className={muted}>Balance remaining</dt><dd>{money(balance, r.currency)}</dd></div>
        </dl>
        <p className="mt-6 text-xs text-[#5C5244]">Issued {dateText(r.issued_at)} after the payment was verified.</p>
      </section>
    </>
  );
}
