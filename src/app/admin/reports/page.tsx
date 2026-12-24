import Link from "next/link";
import { requireToken } from "@/lib/admin";
import { money } from "@/lib/workspace";
import { PERIOD_KEYS, conversion, resolveRange, revenueByCurrency, revenueByEngagement, type PeriodKey } from "@/lib/insights";
import { Empty, PageHead, card, field, label, table, td, th } from "../ui";

const tabLabels: Record<PeriodKey, string> = { today: "Today", week: "This week", month: "This month", year: "This year", all: "All time", custom: "Custom" };

/** Percentage between two stages, or a dash when the earlier stage is empty. */
function rate(part: number, whole: number): string {
  return whole > 0 ? `${Math.round((part / whole) * 100)}%` : "–";
}

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ period?: string; from?: string; to?: string }> }) {
  await requireToken();
  const sp = await searchParams;
  const range = resolveRange(sp);
  const [byCurrency, byEngagement, funnel] = await Promise.all([revenueByCurrency(range), revenueByEngagement(range), conversion(range)]);
  const exportQs = `period=${range.key}&from=${range.from ?? ""}&to=${range.to ?? ""}`;

  return (
    <>
      <PageHead kickerText="Reports" title="Revenue and conversion">
        <p className="text-sm text-[#5C5244]">{range.label}. Revenue counts verified payments only, in each currency separately.</p>
      </PageHead>

      <nav aria-label="Date range" className="flex flex-wrap items-end gap-2 text-sm">
        {PERIOD_KEYS.filter((k) => k !== "custom").map((k) => (
          <Link key={k} href={`/admin/reports?period=${k}`} className={`border px-3 py-1 ${range.key === k ? "border-gold bg-white text-gold-deep" : "border-[#DCCDB2] text-[#5C5244]"}`}>
            {tabLabels[k]}
          </Link>
        ))}
        <form action="/admin/reports" className="flex flex-wrap items-end gap-2">
          <input type="hidden" name="period" value="custom" />
          <label className="flex flex-col gap-1"><span className={label}>From</span><input type="date" name="from" defaultValue={range.key === "custom" ? range.from ?? "" : ""} className={field} /></label>
          <label className="flex flex-col gap-1"><span className={label}>To</span><input type="date" name="to" defaultValue={range.key === "custom" ? range.to ?? "" : ""} className={field} /></label>
          <button type="submit" className="inline-flex h-9 items-center border border-gold px-4 text-[13px] text-gold-deep hover:bg-[#F4ECDD]">Apply</button>
        </form>
      </nav>

      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-[22px] font-normal">Revenue by currency</h2>
          <a href={`/admin/reports/export?table=currency&${exportQs}`} className="text-sm text-gold underline underline-offset-4">Download CSV</a>
        </div>
        {byCurrency.length === 0 ? <Empty>No verified payments in this period.</Empty> : (
          <div className="grid gap-4 md:grid-cols-2">
            {byCurrency.map((c) => (
              <div key={c.currency} className="border border-[#EFE6D6] p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#5C5244]">{c.currency}</p>
                <p className="font-display text-[28px]">{money(c.total, c.currency)}</p>
                <p className="text-sm text-[#5C5244]">{c.count} verified {c.count === 1 ? "payment" : "payments"}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-[22px] font-normal">Revenue by engagement</h2>
          <a href={`/admin/reports/export?table=engagement&${exportQs}`} className="text-sm text-gold underline underline-offset-4">Download CSV</a>
        </div>
        {byEngagement.length === 0 ? <p className="text-sm">Nothing to show for this period.</p> : (
          <div className="overflow-x-auto">
            <table className={table}>
              <thead><tr><th className={th}>Engagement</th><th className={th}>Client</th><th className={th}>Currency</th><th className={th}>Received</th></tr></thead>
              <tbody>{byEngagement.map((x) => (
                <tr key={`${x.engagement}-${x.client}-${x.currency}`}><td className={td}>{x.engagement}</td><td className={td}>{x.client}</td><td className={td}>{x.currency}</td><td className={td}>{money(x.total, x.currency)}</td></tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>

      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-[22px] font-normal">Conversion</h2>
          <a href={`/admin/reports/export?table=conversion&${exportQs}`} className="text-sm text-gold underline underline-offset-4">Download CSV</a>
        </div>
        <dl className="grid gap-4 text-sm md:grid-cols-4">
          {funnel.map((s, idx) => {
            const prev = idx === 0 ? null : funnel[idx - 1].count;
            return (
              <div key={s.stage}>
                <dt className="text-[#5C5244]">{s.stage}</dt>
                <dd className="font-display text-[26px]">{s.count}</dd>
                {prev !== null ? <dd className="text-[#5C5244]">{rate(s.count, prev)} of previous stage</dd> : null}
              </div>
            );
          })}
        </dl>
      </section>
    </>
  );
}
