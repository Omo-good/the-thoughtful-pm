import "server-only";
import type { ResultSetHeader } from "mysql2";
import { getPool, query } from "@/lib/db";

// Status lists from the approved PRD. Values are stored as text, so keep these in step with the database.
export const CLIENT_STATUSES = ["Active", "Past", "Archived"] as const;
export const PROPOSAL_STATUSES = [
  "Draft",
  "Sent",
  "Acceptance Pending Verification",
  "Accepted",
  "Declined",
  "Expired",
  "Superseded",
] as const;
export const ENGAGEMENT_STATUSES = [
  "Awaiting Initial Payment",
  "Onboarding",
  "Ready to Start",
  "Active",
  "On Hold",
  "Completed",
  "Cancelled",
] as const;
export const INVOICE_STATUSES = ["Draft", "Issued", "Partially Paid", "Paid", "Overdue", "Cancelled"] as const;
export const PAYMENT_STATUSES = ["Pending Verification", "Verified", "Rejected"] as const;
export const CURRENCIES = ["NGN", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

/** Link validity for an acceptance link, as agreed in the design (30 days). */
export const ACCEPTANCE_LINK_DAYS = 30;
/** First payment share of the fee, as agreed (60%). The balance is the remainder (40%). */
export const FIRST_PAYMENT_PCT = 60;

export function isCurrency(value: string): value is Currency {
  return (CURRENCIES as readonly string[]).includes(value);
}

/** Money is shown in the currency it is held in. NGN and USD are never converted or added together. */
export function money(amount: number | string, currency: string): string {
  const n = Number(amount);
  if (!Number.isFinite(n)) return "";
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(n);
}

export function dateText(value: Date | string | null | undefined): string {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Africa/Lagos" }).format(new Date(value));
}

export function dateTimeText(value: Date | string | null | undefined): string {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(value));
}

/** Today's date in Lagos as YYYY-MM-DD, used for overdue checks and default dates. */
export function todayIso(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
}

export function lagosYear(): number {
  return Number(new Intl.DateTimeFormat("en-GB", { year: "numeric", timeZone: "Africa/Lagos" }).format(new Date()));
}

/** Overdue is shown when an unpaid invoice is past its due date. The stored status is not changed. */
export function isOverdue(status: string, dueDate: Date | string | null): boolean {
  if (!dueDate) return false;
  if (status !== "Issued" && status !== "Partially Paid") return false;
  return new Date(dueDate).toISOString().slice(0, 10) < todayIso();
}

/** Run an INSERT/UPDATE/DELETE and return its result. */
export async function exec(sql: string, params: unknown[] = []): Promise<ResultSetHeader> {
  const [res] = await getPool().query(sql, params);
  return res as ResultSetHeader;
}

/**
 * Next number for a kind in a year, e.g. TPM-INV-2026-001 or TPM-RCT-2026-001.
 * Uses a per-year counter row so numbers never repeat.
 */
export async function nextNumber(kind: "INV" | "RCT", year: number): Promise<string> {
  await exec(
    "INSERT INTO counters (kind, year, last_seq) VALUES (?, ?, 1) ON DUPLICATE KEY UPDATE last_seq = last_seq + 1",
    [kind, year],
  );
  const rows = await query<{ last_seq: number }>("SELECT last_seq FROM counters WHERE kind = ? AND year = ?", [kind, year]);
  const seq = rows[0]?.last_seq ?? 1;
  return `TPM-${kind}-${year}-${String(seq).padStart(3, "0")}`;
}

export async function logAudit(action: string, entity: string, entityId: number | null, detail?: string): Promise<void> {
  await exec("INSERT INTO audit_log (action, entity, entity_id, detail) VALUES (?, ?, ?, ?)", [
    action,
    entity,
    entityId,
    detail ?? null,
  ]);
}

/** Splits a fee into the first payment and the balance, to the cent, with the balance as the remainder. */
export function splitFee(fee: number, firstPct: number = FIRST_PAYMENT_PCT): { first: number; balance: number } {
  const first = Math.round(((fee * firstPct) / 100) * 100) / 100;
  const balance = Math.round((fee - first) * 100) / 100;
  return { first, balance };
}

/** Parses a typed amount. Only positive numbers with at most two decimals are accepted. */
export function parseAmount(value: FormDataEntryValue | null): number | null {
  const text = String(value ?? "").replace(/,/g, "").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
  const n = Number(text);
  return n > 0 ? n : null;
}

export function parseDate(value: FormDataEntryValue | null): string | null {
  const text = String(value ?? "").trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : null;
}

export function text(value: FormDataEntryValue | null, max = 500): string {
  return String(value ?? "").trim().slice(0, max);
}
