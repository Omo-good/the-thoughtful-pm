import Link from "next/link";
import { notFound } from "next/navigation";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { money, dateText } from "@/lib/workspace";
import { Badge, Notice, PageHead, button, card, field, label, table, td, th } from "../../ui";
import { updateClient } from "../../workspace-actions";

type Client = { id: number; kind: string; name: string; contact_name: string | null; email: string | null; phone: string | null; billing_details: string | null; status: string; notes: string | null };
type Eng = { id: number; title: string; currency: string; fee: string; status: string; created_at: Date | null };
type Inv = { id: number; number: string | null; milestone: string; amount: string; currency: string; status: string; engagement_id: number };
type Rec = { number: string; amount: string; currency: string; paid_on: Date; reference: string | null; invoice_number: string | null };

export default async function ClientPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireToken();
  const { id } = await params;
  const sp = await searchParams;
  const cid = Number(id);
  const rows = await query<Client>("SELECT id, kind, name, contact_name, email, phone, billing_details, status, notes FROM clients WHERE id = ?", [cid]);
  const c = rows[0];
  if (!c) notFound();
  const engagements = await query<Eng>("SELECT id, title, currency, fee, status, created_at FROM engagements WHERE client_id = ? ORDER BY created_at DESC", [cid]);
  const invoices = await query<Inv>(
    `SELECT i.id, i.number, i.milestone, i.amount, i.currency, i.status, i.engagement_id
     FROM invoices i JOIN engagements e ON e.id = i.engagement_id WHERE e.client_id = ? ORDER BY i.id DESC`,
    [cid],
  );
  const receipts = await query<Rec>(
    `SELECT r.number, p.amount, p.currency, p.paid_on, p.reference, i.number AS invoice_number
     FROM receipts r JOIN payments p ON p.id = r.payment_id JOIN invoices i ON i.id = p.invoice_id
     JOIN engagements e ON e.id = i.engagement_id WHERE e.client_id = ? ORDER BY r.issued_at DESC`,
    [cid],
  );

  return (
    <>
      <PageHead kickerText="Client" title={c.name}>
        <p className="flex flex-wrap gap-3 text-sm"><Badge>{c.status}</Badge><Link href="/admin/clients" className="text-gold underline underline-offset-4">All clients</Link></p>
      </PageHead>
      <Notice saved={sp.saved} error={sp.error} />

      <form action={updateClient} className={card}>
        <input type="hidden" name="id" value={c.id} />
        <h2 className="font-display text-[22px] font-normal">Details</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="flex flex-col gap-1"><span className={label}>Name</span><input name="name" defaultValue={c.name} required className={field} /></label>
          <label className="flex flex-col gap-1"><span className={label}>Type</span>
            <select name="kind" defaultValue={c.kind} className={field}><option>Individual</option><option>Organisation</option></select></label>
          <label className="flex flex-col gap-1"><span className={label}>Contact name</span><input name="contact_name" defaultValue={c.contact_name ?? ""} className={field} /></label>
          <label className="flex flex-col gap-1"><span className={label}>Email</span><input name="email" type="email" defaultValue={c.email ?? ""} className={field} /></label>
          <label className="flex flex-col gap-1"><span className={label}>Phone</span><input name="phone" defaultValue={c.phone ?? ""} className={field} /></label>
          <label className="flex flex-col gap-1"><span className={label}>Status</span>
            <select name="status" defaultValue={c.status} className={field}><option>Active</option><option>Past</option><option>Archived</option></select></label>
        </div>
        <label className="flex flex-col gap-1"><span className={label}>Billing details</span><textarea name="billing_details" rows={2} defaultValue={c.billing_details ?? ""} className={field} /></label>
        <label className="flex flex-col gap-1"><span className={label}>Notes</span><textarea name="notes" rows={3} defaultValue={c.notes ?? ""} className={field} /></label>
        <button type="submit" className={button}>Save client</button>
      </form>

      <section className={card}>
        <h2 className="font-display text-[22px] font-normal">Engagements</h2>
        {engagements.length === 0 ? <p className="text-sm">No engagements yet.</p> : (
          <div className="overflow-x-auto"><table className={table}><thead><tr><th className={th}>Engagement</th><th className={th}>Fee</th><th className={th}>Status</th><th className={th}>Started</th></tr></thead>
            <tbody>{engagements.map((e) => (<tr key={e.id}><td className={td}><Link href={`/admin/engagements/${e.id}`} className="text-gold underline underline-offset-4">{e.title}</Link></td><td className={td}>{money(e.fee, e.currency)}</td><td className={td}><Badge>{e.status}</Badge></td><td className={td}>{dateText(e.created_at)}</td></tr>))}</tbody></table></div>)}
      </section>

      <section className={card}>
        <h2 className="font-display text-[22px] font-normal">Invoices</h2>
        {invoices.length === 0 ? <p className="text-sm">No invoices yet.</p> : (
          <ul className="flex flex-col gap-2 text-sm">{invoices.map((i) => (<li key={i.id} className="flex flex-wrap items-center gap-3"><Link href={`/admin/invoices/${i.id}`} className="text-gold underline underline-offset-4">{i.number ?? "Draft"} · {i.milestone}</Link><span>{money(i.amount, i.currency)}</span><Badge>{i.status}</Badge></li>))}</ul>)}
      </section>

      <section className={card}>
        <h2 className="font-display text-[22px] font-normal">Receipts</h2>
        {receipts.length === 0 ? <p className="text-sm">No receipts yet. Receipts are issued when a payment is verified.</p> : (
          <ul className="flex flex-col gap-2 text-sm">{receipts.map((r) => (<li key={r.number}><Link href={`/admin/receipts/${r.number}`} className="text-gold underline underline-offset-4">{r.number}</Link> · {money(r.amount, r.currency)} · {dateText(r.paid_on)}{r.invoice_number ? ` · ${r.invoice_number}` : ""}</li>))}</ul>)}
      </section>
    </>
  );
}
