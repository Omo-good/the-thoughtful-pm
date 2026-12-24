import Link from "next/link";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { money, isOverdue, todayIso } from "@/lib/workspace";
import { inRange, resolveRange } from "@/lib/insights";
import { Badge, PageHead, card, label, muted } from "./ui";

type Count = { status: string; n: number };
type Open = { id: number; currency: string; amount: string; status: string; due_date: Date | null; paid: string | number };
type Money = { currency: string; total: string | number };

/** Returns the count for the given statuses from a GROUP BY result. */
function sumOf(rows: Count[], statuses: string[]): number {
  return rows.filter((r) => statuses.includes(r.status)).reduce((s, r) => s + Number(r.n), 0);
}

/** Money is always shown per currency. NGN and USD are never added together. */
function perCurrency(rows: { currency: string; total: number }[]): { currency: string; total: number }[] {
  const order = ["NGN", "USD"];
  return [...rows].sort((a, b) => order.indexOf(a.currency) - order.indexOf(b.currency));
}

export default async function AdminDashboard() {
  await requireToken();
  const month = resolveRange({ period: "month" });
  const paidMonth = inRange(month, "p.paid_on", "date");

  const [enq, notify, prop, eng, inv, clients, openInv, pendingPay, revMonth, projects, services, settings] = await Promise.all([
    query<Count>("SELECT status, COUNT(*) AS n FROM enquiries GROUP BY status"),
    query<{ n: number }>("SELECT COUNT(*) AS n FROM enquiries WHERE notify_status <> 'sent'"),
    query<Count & { sent: string | number }>("SELECT status, COUNT(*) AS n, SUM(sent_at IS NOT NULL) AS sent FROM proposals GROUP BY status"),
    query<Count>("SELECT status, COUNT(*) AS n FROM engagements GROUP BY status"),
    query<Count>("SELECT status, COUNT(*) AS n FROM invoices GROUP BY status"),
    query<{ n: number }>("SELECT COUNT(*) AS n FROM clients"),
    query<Open>(
      `SELECT i.id, i.currency, i.amount, i.status, i.due_date,
              COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.invoice_id = i.id AND p.status = 'Verified'), 0) AS paid
       FROM invoices i WHERE i.status IN ('Issued', 'Partially Paid')`,
    ),
    query<{ n: number }>("SELECT COUNT(*) AS n FROM payments WHERE status = 'Pending Verification'"),
    query<Money>(`SELECT p.currency, COALESCE(SUM(p.amount), 0) AS total FROM payments p WHERE p.status = 'Verified'${paidMonth.sql} GROUP BY p.currency`, paidMonth.params),
    query<{ published: boolean; cover_url: string | null }>("SELECT published, cover_url FROM projects"),
    query<{ visible: boolean }>("SELECT visible FROM services"),
    query<{ display_name: string }>("SELECT display_name FROM site_settings WHERE id = 1"),
  ]);

  const firstName = settings[0]?.display_name?.split(" ")[0] || "there";
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Africa/Lagos" }).format(new Date()));
  const greeting = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";

  // Open invoices: outstanding balance per currency, and the overdue subset.
  const outstanding: Record<string, number> = {};
  const overdue: Record<string, number> = {};
  let overdueCount = 0;
  for (const i of openInv) {
    const balance = Number(i.amount) - Number(i.paid);
    outstanding[i.currency] = (outstanding[i.currency] ?? 0) + balance;
    if (isOverdue(i.status, i.due_date)) {
      overdue[i.currency] = (overdue[i.currency] ?? 0) + balance;
      overdueCount += 1;
    }
  }

  const newEnquiries = sumOf(enq, ["New"]);
  const openEnquiries = sumOf(enq, ["New", "Under Review", "Contacted"]);
  const proposalsSent = prop.reduce((s, r) => s + Number(r.sent), 0);
  const acceptancePending = sumOf(prop, ["Acceptance Pending Verification"]);
  const accepted = sumOf(prop, ["Accepted"]);
  const engagementCount = (s: string) => sumOf(eng, [s]);
  const activeEng = engagementCount("Active");
  const completedEng = engagementCount("Completed");

  // Workflow track: each stage shows how many records are there now and links to its list.
  const track = [
    { label: "Enquiry", n: openEnquiries, href: "/admin/enquiries" },
    { label: "Qualified", n: sumOf(enq, ["Qualified"]), href: "/admin/enquiries" },
    { label: "Proposal", n: proposalsSent, href: "/admin/proposals" },
    { label: "Accepted", n: accepted, href: "/admin/proposals" },
    { label: "Client", n: clients[0]?.n ?? 0, href: "/admin/clients" },
    { label: "Engagement", n: eng.reduce((s, r) => s + Number(r.n), 0), href: "/admin/engagements" },
    { label: "Invoice", n: sumOf(inv, ["Issued", "Partially Paid", "Paid"]), href: "/admin/invoices" },
    { label: "Paid", n: sumOf(inv, ["Paid"]), href: "/admin/invoices" },
    { label: "Onboarding", n: engagementCount("Onboarding"), href: "/admin/engagements" },
    { label: "Ready", n: engagementCount("Ready to Start"), href: "/admin/engagements" },
    { label: "Active", n: activeEng, href: "/admin/engagements" },
    { label: "Completed", n: completedEng, href: "/admin/engagements" },
  ];

  const attention = [
    { label: "New enquiries", n: newEnquiries, href: "/admin/enquiries" },
    { label: "Enquiry alerts not sent", n: notify[0]?.n ?? 0, href: "/admin/enquiries" },
    { label: "Proposals awaiting acceptance verification", n: acceptancePending, href: "/admin/proposals" },
    { label: "Overdue invoices", n: overdueCount, href: "/admin/invoices" },
    { label: "Payments pending verification", n: pendingPay[0]?.n ?? 0, href: "/admin/payments" },
  ];

  const live = projects.filter((p) => p.published).length;
  const coversMissing = projects.filter((p) => !p.cover_url).length;
  const servicesOnPage = services.filter((s) => s.visible).length;
  const moneyRows = (rows: Record<string, number>) => perCurrency(Object.entries(rows).map(([currency, total]) => ({ currency, total })));

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHead kickerText="Back office" title={`Good ${greeting}, ${firstName}`} />
        <Link href="/admin/enquiries" className="inline-flex h-11 items-center bg-gold px-[22px] text-sm font-medium text-ivory hover:bg-gold-deep">
          Open enquiries
        </Link>
      </div>

      {/* Workflow track: where each enquiry and engagement sits, from first contact to completion. */}
      <section className={card}>
        <h2 className="font-display text-[22px] font-normal">Workflow</h2>
        <ol className="flex gap-2 overflow-x-auto pb-2">
          {track.map((s, idx) => (
            <li key={s.label} className="flex shrink-0 items-center gap-2">
              <Link href={s.href} className="flex min-w-[108px] flex-col border border-[#DCCDB2] bg-ivory px-3 py-2 hover:border-gold">
                <span className={label}>{s.label}</span>
                <span className="font-display text-[26px] leading-none">{s.n}</span>
              </Link>
              {idx < track.length - 1 ? <span aria-hidden="true" className="text-[#A89C88]">→</span> : null}
            </li>
          ))}
        </ol>
      </section>

      <section className={card}>
        <h2 className="font-display text-[22px] font-normal">Needs attention</h2>
        <ul className="flex flex-col divide-y divide-[#EFE6D6]">
          {attention.map((a) => (
            <li key={a.label} className="flex items-center justify-between gap-4 py-3 text-[15px]">
              <Link href={a.href} className="text-gold underline underline-offset-4">{a.label}</Link>
              {a.n > 0 ? <Badge tone="terra">{a.n}</Badge> : <span className={muted}>None</span>}
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className={card}><span className="font-display text-[40px] leading-none">{newEnquiries}</span><span className={muted}>New enquiries</span></div>
        <div className={card}><span className="font-display text-[40px] leading-none">{proposalsSent}</span><span className={muted}>Proposals sent</span></div>
        <div className={card}><span className="font-display text-[40px] leading-none">{accepted}</span><span className={muted}>Proposals accepted</span></div>
        <div className={card}><span className="font-display text-[40px] leading-none">{activeEng}</span><span className={muted}>Active engagements · {completedEng} completed</span></div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <section className={card}>
          <h2 className="font-display text-[20px] font-normal">Outstanding</h2>
          {moneyRows(outstanding).length === 0 ? <p className={muted}>Nothing owed.</p> : moneyRows(outstanding).map((r) => (
            <p key={r.currency} className="text-[15px]">{money(r.total, r.currency)} <span className={muted}>{r.currency}</span></p>
          ))}
          <Link href="/admin/invoices" className="text-sm text-gold underline underline-offset-4">View invoices</Link>
        </section>
        <section className={card}>
          <h2 className="font-display text-[20px] font-normal">Overdue</h2>
          {moneyRows(overdue).length === 0 ? <p className={muted}>No overdue invoices.</p> : moneyRows(overdue).map((r) => (
            <p key={r.currency} className="text-[15px] text-[#8A3B2E]">{money(r.total, r.currency)} <span className={muted}>{r.currency}</span></p>
          ))}
        </section>
        <section className={card}>
          <h2 className="font-display text-[20px] font-normal">Received this month</h2>
          {revMonth.length === 0 ? <p className={muted}>No verified payments yet this month.</p> : revMonth.map((r) => (
            <p key={r.currency} className="text-[15px]">{money(r.total, r.currency)} <span className={muted}>{r.currency}</span></p>
          ))}
          <Link href="/admin/reports?period=month" className="text-sm text-gold underline underline-offset-4">Open reports</Link>
        </section>
      </div>

      <section className={card}>
        <h2 className="font-display text-[20px] font-normal">Website</h2>
        <p className={muted}>
          {live} live projects · {projects.length - live} drafts · {coversMissing} covers missing · {services.length - servicesOnPage} services hidden from the page
        </p>
        <p className={`${muted} text-xs`}>Today is {todayIso()} in Lagos.</p>
      </section>
    </>
  );
}
