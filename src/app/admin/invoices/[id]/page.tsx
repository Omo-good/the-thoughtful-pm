import Link from "next/link";
import { notFound } from "next/navigation";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { money, dateText, isOverdue } from "@/lib/workspace";
import { Badge, Notice, PageHead, button, card, field, ghostButton, label, muted } from "../../ui";
import { PrintButton } from "../../PrintButton";
import { cancelAndReissue, issueInvoice, recordPayment, updateInvoice } from "../../workspace-actions";

type Inv = {
  id: number; engagement_id: number; number: string | null; milestone: string; amount: string; currency: string;
  due_date: Date | null; status: string; note: string | null; issued_at: Date | null; title: string;
  client: string; client_email: string | null; client_kind: string; contact_name: string | null;
};
type Pay = { id: number; amount: string; paid_on: Date; method: string; reference: string | null; status: string; receipt: string | null; rejected_reason: string | null };

export default async function InvoicePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireToken();
  const { id } = await params;
  const sp = await searchParams;
  const iid = Number(id);
  const rows = await query<Inv>(
    `SELECT i.id, i.engagement_id, i.number, i.milestone, i.amount, i.currency, i.due_date, i.status, i.note, i.issued_at,
            e.title, c.name AS client, c.email AS client_email, c.kind AS client_kind, c.contact_name
     FROM invoices i JOIN engagements e ON e.id = i.engagement_id JOIN clients c ON c.id = e.client_id WHERE i.id = ?`,
    [iid],
  );
  const inv = rows[0];
  if (!inv) notFound();
  const payments = await query<Pay>(
    `SELECT p.id, p.amount, p.paid_on, p.method, p.reference, p.status, r.number AS receipt, p.rejected_reason
     FROM payments p LEFT JOIN receipts r ON r.payment_id = p.id WHERE p.invoice_id = ? ORDER BY p.id DESC`,
    [iid],
  );
  const verifiedTotal = payments.filter((p) => p.status === "Verified").reduce((s, p) => s + Number(p.amount), 0);
  const balance = Number(inv.amount) - verifiedTotal;
  const od = isOverdue(inv.status, inv.due_date);
  const isDraft = inv.status === "Draft";
  const canPay = inv.status === "Issued" || inv.status === "Partially Paid" || inv.status === "Overdue";

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <PageHead kickerText="Invoice" title={inv.number ?? "Draft invoice"}>
          <p className="flex flex-wrap items-center gap-3 text-sm">
            <Badge tone={od ? "terra" : "gold"}>{od ? "Overdue" : inv.status}</Badge>
            <Link href={`/admin/engagements/${inv.engagement_id}`} className="text-gold underline underline-offset-4">{inv.title}</Link>
          </p>
        </PageHead>
        {inv.status !== "Draft" ? <PrintButton /> : null}
      </div>
      <Notice saved={sp.saved} error={sp.error} />

      {/* The printable invoice: the owner prints this page, or saves it as a PDF, with the sidebar hidden. */}
      <section className={`${card} print:shadow-none`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-display text-[26px]">The Thoughtful PM<span className="text-[#D2B98E]">.</span></p>
            <p className={muted}>Invoice {inv.number ?? "(number assigned on issue)"}</p>
          </div>
          <div className="text-right text-sm">
            <p>Billed to</p>
            <p className="font-medium">{inv.client}</p>
            {inv.contact_name && inv.client_kind === "Organisation" ? <p>Attn: {inv.contact_name}</p> : null}
            {inv.client_email ? <p>{inv.client_email}</p> : null}
          </div>
        </div>
        <table className="mt-4 w-full text-sm">
          <thead><tr className="border-b border-[#DCCDB2] text-left text-[11px] uppercase tracking-[0.2em] text-[#5C5244]"><th className="py-2">Description</th><th className="py-2 text-right">Amount</th></tr></thead>
          <tbody>
            <tr className="border-b border-[#EFE6D6]"><td className="py-3">{inv.milestone}<br /><span className={muted}>{inv.title}</span></td><td className="py-3 text-right">{money(inv.amount, inv.currency)}</td></tr>
          </tbody>
        </table>
        <div className="mt-4 flex flex-col items-end gap-1 text-sm">
          <p>Amount due: <span className="font-medium">{money(inv.amount, inv.currency)}</span></p>
          <p>Received: {money(verifiedTotal, inv.currency)}</p>
          <p>Balance: {money(Math.max(balance, 0), inv.currency)}</p>
          {inv.due_date ? <p>Due: {dateText(inv.due_date)}</p> : null}
        </div>
        {inv.status !== "Draft" ? (
          <div className="mt-6 border-t border-[#EFE6D6] pt-4 text-sm">
            <p className={label}>How to pay</p>
            <p>Bank transfer. Account details are shown to you in the approved invoice email and are not stored in this page.</p>
          </div>
        ) : null}
        {inv.note ? <p className="mt-4 text-sm text-[#5C5244]">{inv.note}</p> : null}
      </section>

      {isDraft ? (
        <section className={`${card} print:hidden`}>
          <h2 className="font-display text-[22px] font-normal">Edit before issuing</h2>
          <form action={updateInvoice} className="flex flex-col gap-3">
            <input type="hidden" name="id" value={inv.id} />
            <div className="grid gap-3 md:grid-cols-2">
              <label className="flex flex-col gap-1"><span className={label}>Amount ({inv.currency})</span><input name="amount" inputMode="decimal" defaultValue={Number(inv.amount)} required className={field} /></label>
              <label className="flex flex-col gap-1"><span className={label}>Due date</span><input name="due_date" type="date" defaultValue={inv.due_date ? new Date(inv.due_date).toISOString().slice(0, 10) : ""} className={field} /></label>
            </div>
            <label className="flex flex-col gap-1"><span className={label}>Note</span><input name="note" defaultValue={inv.note ?? ""} className={field} /></label>
            <button type="submit" className={ghostButton}>Save draft</button>
          </form>
          <form action={issueInvoice} className="flex flex-col gap-2 border-t border-[#EFE6D6] pt-4">
            <input type="hidden" name="id" value={inv.id} />
            <p className="text-sm text-[#5C5244]">Issuing assigns the invoice number. Issued invoices are read-only.</p>
            <button type="submit" className={button}>Issue invoice</button>
          </form>
        </section>
      ) : null}

      {inv.status !== "Draft" && inv.status !== "Cancelled" && inv.status !== "Paid" && inv.status !== "Partially Paid" ? (
        <section className={`${card} print:hidden`}>
          <h2 className="font-display text-[22px] font-normal">Cancel and reissue</h2>
          <form action={cancelAndReissue} className="flex flex-col gap-2 md:flex-row md:items-end">
            <input type="hidden" name="id" value={inv.id} />
            <label className="flex flex-1 flex-col gap-1"><span className={label}>Reason</span><input name="reason" required className={field} /></label>
            <button type="submit" className={ghostButton}>Cancel and reissue</button>
          </form>
        </section>
      ) : null}

      {canPay ? (
        <section className={`${card} print:hidden`}>
          <h2 className="font-display text-[22px] font-normal">Record a bank transfer</h2>
          <p className="text-sm text-[#5C5244]">Recorded as pending. The balance changes and the receipt is issued only after you verify it on the Payments page.</p>
          <form action={recordPayment} className="grid gap-3 md:grid-cols-2">
            <input type="hidden" name="invoice_id" value={inv.id} />
            <label className="flex flex-col gap-1"><span className={label}>Amount ({inv.currency})</span><input name="amount" inputMode="decimal" required className={field} /></label>
            <label className="flex flex-col gap-1"><span className={label}>Date received</span><input name="paid_on" type="date" required className={field} /></label>
            <label className="flex flex-col gap-1"><span className={label}>Reference</span><input name="reference" className={field} /></label>
            <label className="flex flex-col gap-1"><span className={label}>Notes</span><input name="notes" className={field} /></label>
            <input type="hidden" name="method" value="Bank transfer" />
            <div className="md:col-span-2"><button type="submit" className={button}>Record payment</button></div>
          </form>
        </section>
      ) : null}

      <section className={`${card} print:hidden`}>
        <h2 className="font-display text-[22px] font-normal">Payments</h2>
        {payments.length === 0 ? <p className="text-sm">No payments recorded.</p> : (
          <ul className="flex flex-col gap-2 text-sm">
            {payments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3">
                <span>{money(p.amount, inv.currency)}</span>
                <Badge tone={p.status === "Verified" ? "green" : p.status === "Rejected" ? "terra" : "gold"}>{p.status}</Badge>
                {p.reference ? <span className={muted}>Ref {p.reference}</span> : null}
                {p.receipt ? <Link href={`/admin/receipts/${p.receipt}`} className="text-gold underline underline-offset-4">{p.receipt}</Link> : null}
                {p.rejected_reason ? <span className="text-[#8A3B2E]">{p.rejected_reason}</span> : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
