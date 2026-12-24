import { NextResponse } from "next/server";
import { currentToken, verifySession } from "@/lib/admin";
import { conversion, resolveRange, revenueByCurrency, revenueByEngagement } from "@/lib/insights";

/** Quotes a CSV cell and neutralises spreadsheet formulas. */
function cell(value: unknown): string {
  let s = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(rows: unknown[][]): string {
  return rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

export async function GET(request: Request) {
  const token = await currentToken();
  if (!token || !verifySession(token)) return new NextResponse("Sign in to download reports.", { status: 401 });

  const url = new URL(request.url);
  const range = resolveRange({ period: url.searchParams.get("period") ?? undefined, from: url.searchParams.get("from") ?? undefined, to: url.searchParams.get("to") ?? undefined });
  const table = url.searchParams.get("table");
  const stamp = `${range.key}-${range.from ?? "all"}-${range.to ?? "all"}`;

  let csv: string;
  let name: string;
  if (table === "currency") {
    const rows = await revenueByCurrency(range);
    csv = toCsv([["Currency", "Verified total", "Verified payments"], ...rows.map((r) => [r.currency, r.total, r.count])]);
    name = `revenue-by-currency-${stamp}.csv`;
  } else if (table === "engagement") {
    const rows = await revenueByEngagement(range);
    csv = toCsv([["Engagement", "Client", "Currency", "Received"], ...rows.map((r) => [r.engagement, r.client, r.currency, r.total])]);
    name = `revenue-by-engagement-${stamp}.csv`;
  } else if (table === "conversion") {
    const rows = await conversion(range);
    csv = toCsv([["Stage", "Count"], ...rows.map((r) => [r.stage, r.count])]);
    name = `conversion-${stamp}.csv`;
  } else {
    return new NextResponse("Unknown report.", { status: 400 });
  }

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
}
