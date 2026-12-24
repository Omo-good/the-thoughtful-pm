import "server-only";
import { query } from "@/lib/db";
import { todayIso } from "@/lib/workspace";

/**
 * Date ranges for the Insights reports and the Dashboard. Ranges are calendar days in Lagos.
 * Lagos is UTC+1 all year, so DATETIME columns (stored in UTC) are shifted before comparing.
 */
export const PERIOD_KEYS = ["today", "week", "month", "year", "all", "custom"] as const;
export type PeriodKey = (typeof PERIOD_KEYS)[number];
export type Range = { key: PeriodKey; from: string | null; to: string | null; label: string };

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function resolveRange(input: { period?: string; from?: string; to?: string }): Range {
  const today = todayIso();
  const key = (PERIOD_KEYS as readonly string[]).includes(input.period ?? "") ? (input.period as PeriodKey) : "month";
  const yearStart = `${today.slice(0, 4)}-01-01`;
  const monthStart = `${today.slice(0, 8)}01`;
  const dow = new Date(`${today}T00:00:00Z`).getUTCDay(); // 0 = Sunday
  const weekStart = addDays(today, -((dow + 6) % 7)); // weeks start on Monday

  switch (key) {
    case "today":
      return { key, from: today, to: today, label: "Today" };
    case "week":
      return { key, from: weekStart, to: today, label: "This week" };
    case "month":
      return { key, from: monthStart, to: today, label: "This month" };
    case "year":
      return { key, from: yearStart, to: today, label: "This year" };
    case "all":
      return { key, from: null, to: null, label: "All time" };
    case "custom": {
      const from = ISO_DATE.test(input.from ?? "") ? (input.from as string) : monthStart;
      const to = ISO_DATE.test(input.to ?? "") ? (input.to as string) : today;
      const [a, b] = from <= to ? [from, to] : [to, from];
      return { key, from: a, to: b, label: `${a} to ${b}` };
    }
  }
}

/** SQL fragment and parameters that keep rows whose date falls inside the range. */
export function inRange(range: Range, column: string, kind: "date" | "datetime"): { sql: string; params: string[] } {
  if (!range.from || !range.to) return { sql: "", params: [] };
  const expr = kind === "date" ? column : `DATE(CONVERT_TZ(${column}, '+00:00', '+01:00'))`;
  return { sql: ` AND ${expr} BETWEEN ? AND ?`, params: [range.from, range.to] };
}

// ---- Report queries, shared by the Insights page and the CSV export ----


export type CurrencyRow = { currency: string; total: string | number; count: number };
export type EngagementRow = { engagement: string; client: string; currency: string; total: string | number };
export type ConversionRow = { stage: string; count: number };

export async function revenueByCurrency(range: Range): Promise<CurrencyRow[]> {
  const f = inRange(range, "p.paid_on", "date");
  return query<CurrencyRow>(
    `SELECT p.currency, COALESCE(SUM(p.amount), 0) AS total, COUNT(*) AS count
     FROM payments p WHERE p.status = 'Verified'${f.sql} GROUP BY p.currency ORDER BY p.currency`,
    f.params,
  );
}

export async function revenueByEngagement(range: Range): Promise<EngagementRow[]> {
  const f = inRange(range, "p.paid_on", "date");
  return query<EngagementRow>(
    `SELECT e.title AS engagement, c.name AS client, p.currency, COALESCE(SUM(p.amount), 0) AS total
     FROM payments p JOIN invoices i ON i.id = p.invoice_id JOIN engagements e ON e.id = i.engagement_id
     JOIN clients c ON c.id = e.client_id
     WHERE p.status = 'Verified'${f.sql} GROUP BY e.title, c.name, p.currency ORDER BY total DESC LIMIT 200`,
    f.params,
  );
}

/** Funnel counts for the range. Each stage is counted on the date it happened. */
export async function conversion(range: Range): Promise<ConversionRow[]> {
  const enq = inRange(range, "enq.created_at", "datetime");
  const sent = inRange(range, "pr.sent_at", "datetime");
  const acc = inRange(range, "pr.verified_at", "datetime");
  const eng = inRange(range, "e.created_at", "datetime");
  const [e, s, a, g] = await Promise.all([
    query<{ n: number }>(`SELECT COUNT(*) AS n FROM enquiries enq WHERE 1=1${enq.sql}`, enq.params),
    query<{ n: number }>(`SELECT COUNT(*) AS n FROM proposals pr WHERE pr.sent_at IS NOT NULL${sent.sql}`, sent.params),
    query<{ n: number }>(`SELECT COUNT(*) AS n FROM proposals pr WHERE pr.status = 'Accepted'${acc.sql}`, acc.params),
    query<{ n: number }>(`SELECT COUNT(*) AS n FROM engagements e WHERE 1=1${eng.sql}`, eng.params),
  ]);
  return [
    { stage: "Enquiries", count: Number(e[0]?.n ?? 0) },
    { stage: "Proposals sent", count: Number(s[0]?.n ?? 0) },
    { stage: "Proposals accepted", count: Number(a[0]?.n ?? 0) },
    { stage: "Engagements created", count: Number(g[0]?.n ?? 0) },
  ];
}
