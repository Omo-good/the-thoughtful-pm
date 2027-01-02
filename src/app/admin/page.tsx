import Link from "next/link";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { money, isOverdue } from "@/lib/workspace";
import { inRange, resolveRange } from "@/lib/insights";

type Count = { status: string; n: number };
type Open = { id: number; currency: string; amount: string; status: string; due_date: Date | null; paid: string | number };
type Money = { currency: string; total: string | number };

/** Returns the count for the given statuses from a GROUP BY result. */
function sumOf(rows: Count[], statuses: string[]): number {
  return rows.filter((r) => statuses.includes(r.status)).reduce((s, r) => s + Number(r.n), 0);
}

/** Money is always shown per currency. NGN and USD are never added together. */
function perCurrency(rows: Record<string, number>): { currency: string; total: number }[] {
  const order = ["NGN", "USD"];
  return Object.entries(rows)
    .map(([currency, total]) => ({ currency, total }))
    .sort((a, b) => order.indexOf(a.currency) - order.indexOf(b.currency));
}

/* Periods the board offers. Custom opens the reports page, where a date range can be chosen. */
const periods = [
  { key: "month", label: "This month" },
  { key: "year", label: "This year" },
];

const cardBase = "flex flex-col gap-1.5 rounded-[10px] border border-[rgba(28,24,19,0.36)] bg-ivory p-3 md:p-[18px]";
const panel = "flex flex-col gap-3 rounded-[10px] border border-[rgba(28,24,19,0.36)] bg-ivory p-4 md:p-5";

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  await requireToken();
  const sp = await searchParams;
  const period = sp.period === "year" ? "year" : "month";
  const range = resolveRange({ period });
  const yearRange = resolveRange({ period: "year" });
  const paidInPeriod = inRange(range, "p.paid_on", "date");
  const enquiredThisYear = inRange(yearRange, "created_at", "datetime");

  const [enq, enqYear, notify, prop, eng, openInv, pendingPay, revenue] = await Promise.all([
    query<Count>("SELECT status, COUNT(*) AS n FROM enquiries GROUP BY status"),
    query<{ n: number }>(`SELECT COUNT(*) AS n FROM enquiries WHERE 1 = 1${enquiredThisYear.sql}`, enquiredThisYear.params),
    query<{ n: number }>("SELECT COUNT(*) AS n FROM enquiries WHERE notify_status <> 'sent'"),
    query<Count & { sent: string | number }>("SELECT status, COUNT(*) AS n, SUM(sent_at IS NOT NULL) AS sent FROM proposals GROUP BY status"),
    query<Count>("SELECT status, COUNT(*) AS n FROM engagements GROUP BY status"),
    query<Open>(
      `SELECT i.id, i.currency, i.amount, i.status, i.due_date,
              COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.invoice_id = i.id AND p.status = 'Verified'), 0) AS paid
       FROM invoices i WHERE i.status IN ('Issued', 'Partially Paid')`,
    ),
    query<{ n: number }>("SELECT COUNT(*) AS n FROM payments WHERE status = 'Pending Verification'"),
    query<Money>(`SELECT p.currency, COALESCE(SUM(p.amount), 0) AS total FROM payments p WHERE p.status = 'Verified'${paidInPeriod.sql} GROUP BY p.currency`, paidInPeriod.params),
  ]);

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
  const overdueNote = perCurrency(overdue).map((r) => money(r.total, r.currency)).join(" · ");

  const newEnquiries = sumOf(enq, ["New"]);
  const proposalsSent = prop.reduce((s, r) => s + Number(r.sent), 0);
  const accepted = sumOf(prop, ["Accepted"]);
  const acceptancePending = sumOf(prop, ["Acceptance Pending Verification"]);
  const activeEng = sumOf(eng, ["Active"]);
  const completedEng = sumOf(eng, ["Completed"]);
  const alertsNotSent = notify[0]?.n ?? 0;
  const paymentsPending = pendingPay[0]?.n ?? 0;

  const attention = [
    { n: newEnquiries, text: `${newEnquiries} ${newEnquiries === 1 ? "enquiry is" : "enquiries are"} still New`, action: "Review", href: "/admin/enquiries", tone: "text-gold" },
    { n: acceptancePending, text: `${acceptancePending} ${acceptancePending === 1 ? "acceptance" : "acceptances"} waiting to verify`, action: "Verify", href: "/admin/proposals", tone: "text-gold" },
    { n: paymentsPending, text: `${paymentsPending} ${paymentsPending === 1 ? "payment" : "payments"} pending`, action: "Verify", href: "/admin/payments", tone: "text-gold" },
    { n: alertsNotSent, text: `${alertsNotSent} enquiry ${alertsNotSent === 1 ? "alert" : "alerts"} not sent`, action: "Resend", href: "/admin/enquiries", tone: "text-gold-deep" },
    { n: overdueCount, text: `${overdueCount} ${overdueCount === 1 ? "invoice is" : "invoices are"} overdue`, action: "Open", href: "/admin/invoices", tone: "text-gold-deep" },
  ].filter((a) => a.n > 0);

  const periodLabel = period === "year" ? "this year" : "this month";
  const revenueRows = perCurrency(Object.fromEntries(revenue.map((r) => [r.currency, Number(r.total)])));

  return (
    <>
      <header className="hidden flex-col gap-4 md:flex md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-[11px] font-semibold tracking-[0.2em] text-gold">Overview</span>
          <h1 className="mt-1.5 font-display text-[40px] font-normal leading-[1.1]">Dashboard</h1>
        </div>
        <nav aria-label="Period" className="flex gap-1.5 rounded-lg bg-ivory p-1 text-[13px]">
          {periods.map((p) => (
            <Link
              key={p.key}
              href={`/admin?period=${p.key}`}
              aria-current={period === p.key ? "true" : undefined}
              className={`rounded-md px-3 py-1.5 ${period === p.key ? "border border-[rgba(28,24,19,0.36)] font-medium" : "text-charcoal hover:text-gold-deep"}`}
            >
              {p.label}
            </Link>
          ))}
          <Link href="/admin/reports" className="rounded-md px-3 py-1.5 text-charcoal hover:text-gold-deep">
            Custom
          </Link>
        </nav>
      </header>

      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-3.5">
        <div className={cardBase}>
          <span className="text-[12px] text-charcoal">New enquiries</span>
          <span className="text-[24px] md:text-[30px] font-semibold leading-none">{newEnquiries}</span>
          <span className="text-[12px] text-charcoal">of {enqYear[0]?.n ?? 0} this year</span>
        </div>
        <div className={`${cardBase} hidden md:flex`}>
          <span className="text-[12px] text-charcoal">Proposals sent</span>
          <span className="text-[24px] md:text-[30px] font-semibold leading-none">{proposalsSent}</span>
          <span className="text-[12px] text-charcoal">{accepted} accepted</span>
        </div>
        <div className={`${cardBase} hidden md:flex`}>
          <span className="text-[12px] text-charcoal">Active engagements</span>
          <span className="text-[24px] md:text-[30px] font-semibold leading-none">{activeEng}</span>
          <span className="text-[12px] text-charcoal">{completedEng} completed</span>
        </div>
        <div className={`${cardBase} border-l-[3px] border-l-gold-deep`}>
          <span className="text-[12px] text-charcoal">Overdue invoices</span>
          <span className="text-[24px] md:text-[30px] font-semibold leading-none text-gold-deep">{overdueCount}</span>
          <span className="text-[12px] text-charcoal">{overdueNote ? `${overdueNote} outstanding` : "Nothing overdue"}</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-3.5">
        <section className={panel}>
          <h2 className="text-[11px] font-semibold md:font-display md:text-[22px] md:font-normal">Needs attention</h2>
          {attention.length === 0 ? (
            <p className="border-t border-[rgba(28,24,19,0.36)] pt-3 text-sm text-charcoal">Nothing needs attention right now.</p>
          ) : (
            <ul className="flex flex-col">
              {attention.map((a) => (
                <li key={a.text} className="flex items-center justify-between gap-4 border-t border-[rgba(28,24,19,0.36)] py-3 text-sm">
                  <span>{a.text}</span>
                  <Link href={a.href} className={`shrink-0 text-[12px] font-semibold ${a.tone}`}>
                    {a.action}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={panel}>
          <h2 className="text-[11px] font-semibold md:font-display md:text-[22px] md:font-normal">Revenue</h2>
          {revenueRows.length === 0 ? (
            <p className="text-sm text-charcoal">No verified payments {periodLabel}.</p>
          ) : (
            revenueRows.map((r) => (
              <div key={r.currency} className="flex flex-col gap-1">
                <span className="text-[12px] text-charcoal">{r.currency} received {periodLabel}</span>
                <span className="text-[14px] font-semibold md:text-[26px]">{money(r.total, r.currency)}</span>
              </div>
            ))
          )}
          <p className="border-t border-[rgba(28,24,19,0.36)] pt-3 text-[12px] leading-[1.5] text-charcoal">NGN and USD are shown separately and never combined.</p>
        </section>
      </div>
    </>
  );
}
