import Link from "next/link";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { ENQUIRY_STATUSES, REOPENABLE_STATUSES, isEnquiryStatus, type EnquiryStatus } from "@/lib/enquiry-status";
import { addEnquiryNote, reopenEnquiry, resendEnquiryAlert, setEnquiryStatus } from "../actions";
import { createProposal } from "../workspace-actions";

type Row = {
  id: number;
  created_at: Date | null;
  full_name: string;
  email: string;
  company: string | null;
  building: string | null;
  website: string | null;
  location: string | null;
  service_required: string;
  project_stage: string | null;
  budget_range: string | null;
  project_description: string | null;
  preferred_currency: string | null;
  status: EnquiryStatus;
  notify_status: "pending" | "sent" | "failed";
};

type SearchParams = { q?: string; status?: string; range?: string; id?: string };

const PAGE = "/admin/enquiries";
/** The statuses the board offers as buttons. Close sets "Closed – No Engagement". */
const BOARD_STATUSES: EnquiryStatus[] = ["New", "Under Review", "Contacted", "Qualified"];
const CLOSED: EnquiryStatus = "Closed – No Engagement";

const kicker = "text-[11px] font-medium uppercase tracking-[0.3em] text-gold";
const field = "border border-[rgba(28,24,19,0.2)] bg-[#FAF7F0] px-3.5 py-2.5 text-sm font-normal";
const primary = "inline-flex h-11 items-center justify-center bg-gold px-5 text-sm font-medium text-ivory hover:bg-gold-deep";
const outline = "inline-flex h-11 items-center justify-center border border-gold px-5 text-sm font-medium text-[#7a5219]";
const section = "flex flex-col gap-3 border-t border-[rgba(28,24,19,0.1)] pt-5";
const eyebrow = "text-[11px] font-medium uppercase tracking-[0.2em] text-[#5C5244]";

function href(params: Record<string, string | undefined>): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) sp.set(key, value);
  const qs = sp.toString();
  return qs ? `${PAGE}?${qs}` : PAGE;
}

/** Start of the current month in Lagos (UTC+1), as a UTC timestamp for the query. */
function monthStartUtc(): string {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit" }).formatToParts(new Date());
  const year = Number(parts.find((p) => p.type === "year")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);
  return new Date(Date.UTC(year, month - 1, 1) - 60 * 60 * 1000).toISOString().slice(0, 19).replace("T", " ");
}

function ago(date: Date | null): string {
  if (!date) return "";
  const seconds = (new Date(date).getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  for (const [unit, size] of [["day", 86400], ["hour", 3600], ["minute", 60]] as const) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return rtf.format(0, "minute");
}

function when(date: Date | null): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(date));
}

function StatusTag({ status }: { status: EnquiryStatus }) {
  const active = status === "New";
  return (
    <span className={`inline-flex h-6 shrink-0 items-center px-2.5 text-[11px] font-semibold tracking-[0.04em] ${active ? "bg-sand text-[#2B2116]" : "bg-panel text-[#5C5244] shadow-[inset_0_0_0_1px_rgba(154,107,47,0.5)]"}`}>
      {status}
    </span>
  );
}

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireToken();
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 120);
  const status = params.status && isEnquiryStatus(params.status) ? params.status : "";
  const range = params.range === "all" ? "all" : "month";

  const where: string[] = [];
  const values: unknown[] = [];
  if (q) {
    where.push("(full_name LIKE ? OR email LIKE ? OR company LIKE ?)");
    values.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (status) {
    where.push("status = ?");
    values.push(status);
  }
  if (range === "month") {
    where.push("created_at >= ?");
    values.push(monthStartUtc());
  }
  const rows = await query<Row>(
    `SELECT id, created_at, full_name, email, company, building, website, location, service_required, project_stage,
            budget_range, project_description, preferred_currency, status, notify_status
     FROM enquiries ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
     ORDER BY created_at DESC, id DESC LIMIT 200`,
    values,
  );

  const selected = rows.find((r) => String(r.id) === params.id) ?? rows[0];
  const notes = selected
    ? await query<{ body: string; created_at: Date | null }>("SELECT body, created_at FROM enquiry_notes WHERE enquiry_id = ? ORDER BY created_at DESC", [selected.id])
    : [];
  const history = selected
    ? await query<{ from_status: string | null; to_status: string; reason: string | null; created_at: Date | null }>(
        "SELECT from_status, to_status, reason, created_at FROM enquiry_history WHERE enquiry_id = ? ORDER BY created_at DESC, id DESC",
        [selected.id],
      )
    : [];

  const filters = { q: q || undefined, status: status || undefined, range: range === "all" ? "all" : undefined };
  // On phones, the detail view opens only for a chosen enquiry; otherwise the list shows.
  const openOnPhone = Boolean(params.id) && Boolean(selected);
  const unsent = rows.filter((r) => r.notify_status !== "sent").length;

  return (
    <>
      <div>
        <span className={kicker}>Inbox</span>
        <h1 className="mt-2 font-display text-[44px] font-normal leading-tight">Enquiries</h1>
        {unsent > 0 ? (
          <p className="mt-2 text-sm text-[#8A3B2E]">
            {unsent} {unsent === 1 ? "enquiry has" : "enquiries have"} not had an email alert sent. Use Resend alert to notify yourself.
          </p>
        ) : null}
      </div>

      <form className="flex flex-col gap-3 md:flex-row md:items-center">
        <input name="q" defaultValue={q} placeholder="Search name, email or company" className={`${field} flex-1`} />
        <select name="status" defaultValue={status} className={`${field} md:w-56`}>
          <option value="">Status: Any</option>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select name="range" defaultValue={range} className={`${field} md:w-48`}>
          <option value="month">Date: This month</option>
          <option value="all">Date: All time</option>
        </select>
        <button type="submit" className={`${outline} md:hidden`}>Apply</button>
      </form>

      <div className="flex gap-2 overflow-x-auto text-[12px] md:hidden">
        {[
          { label: "All", value: "" },
          { label: "New", value: "New" },
          { label: "Qualified", value: "Qualified" },
          { label: "Sent", value: "Proposal Sent" },
        ].map((chip) => (
          <Link
            key={chip.label}
            href={href({ ...filters, status: chip.value || undefined })}
            className={`shrink-0 rounded-full px-3 py-1.5 ${(status || "") === chip.value ? "bg-charcoal text-ivory" : "border border-[rgba(28,24,19,0.36)]"}`}
          >
            {chip.label}
          </Link>
        ))}
      </div>

      <div className="flex flex-col gap-5 md:flex-row md:items-start">
        <div className={`flex-1 bg-white md:min-w-0 md:flex-[1.25] ${openOnPhone ? "hidden md:block" : ""}`}>
          {rows.length === 0 ? <p className="p-6 text-sm text-[#5C5244]">No enquiries match these filters.</p> : null}
          {rows.map((r) => {
            const current = selected?.id === r.id;
            return (
              <Link
                key={r.id}
                href={href({ ...filters, id: String(r.id) })}
                className={`flex items-start justify-between gap-4 border-t border-[rgba(28,24,19,0.1)] px-[18px] py-4 first:border-t-0 ${current ? "bg-[rgba(154,107,47,0.08)]" : ""}`}
              >
                <div className="min-w-0">
                  <div className="font-medium">{r.full_name}</div>
                  <div className="text-xs text-[#5C5244]">
                    {[r.company, ago(r.created_at)].filter(Boolean).join(" · ")}
                  </div>
                  <div className="mt-1 text-[13px]">{r.service_required}</div>
                </div>
                <StatusTag status={r.status} />
              </Link>
            );
          })}
        </div>

        {selected ? (
          <article className={`flex-1 flex-col gap-5 bg-white p-6 md:min-w-0 md:flex md:p-[22px] ${openOnPhone ? "flex" : "hidden"}`}>
            <Link href={href(filters)} className="text-[13px] text-[#7a5219] underline underline-offset-4 md:hidden">
              ← Enquiries
            </Link>
            <div>
              <h2 className="font-display text-[28px] font-normal leading-tight">{selected.full_name}</h2>
              <p className="mt-1 text-[13px] text-[#1c1813]">
                <a href={`mailto:${selected.email}`} className="text-[#7a5219] underline underline-offset-4">{selected.email}</a>
                {selected.company ? ` · ${selected.company}` : ""}
                {selected.created_at ? ` · ${ago(selected.created_at)}` : ""}
              </p>
              <p className="mt-1 text-[13px]">{selected.service_required}</p>
            </div>

            {selected.notify_status !== "sent" ? (
              <form action={resendEnquiryAlert} className="flex items-center justify-between gap-3 text-sm text-[#8A3B2E]">
                Email alert {selected.notify_status === "failed" ? "failed" : "not sent yet"}.
                <input type="hidden" name="id" value={selected.id} />
                <button type="submit" className={outline}>Resend alert</button>
              </form>
            ) : null}

            {selected.project_description ? (
              <p className="whitespace-pre-wrap bg-ivory p-3 text-[13px] leading-relaxed">{selected.project_description}</p>
            ) : null}

            {selected.project_stage || selected.budget_range || selected.website || selected.location || selected.building ? (
              <dl className="grid gap-x-6 gap-y-2 text-[13px] md:grid-cols-2">
                {selected.project_stage ? <div><dt className="text-[#5C5244]">Project stage</dt><dd>{selected.project_stage}</dd></div> : null}
                {selected.budget_range ? <div><dt className="text-[#5C5244]">Budget</dt><dd>{selected.budget_range}{selected.preferred_currency ? ` (${selected.preferred_currency})` : ""}</dd></div> : null}
                {selected.building ? <div><dt className="text-[#5C5244]">Building</dt><dd>{selected.building}</dd></div> : null}
                {selected.website ? <div><dt className="text-[#5C5244]">Website</dt><dd>{selected.website}</dd></div> : null}
                {selected.location ? <div><dt className="text-[#5C5244]">Location</dt><dd>{selected.location}</dd></div> : null}
              </dl>
            ) : null}

            <form action={setEnquiryStatus} className="flex flex-col gap-3">
              <input type="hidden" name="id" value={selected.id} />
              <span className={eyebrow}>Status</span>
              <div className="flex flex-wrap gap-2">
                {BOARD_STATUSES.map((s) => {
                  const active = selected.status === s;
                  return (
                    <button
                      key={s}
                      type="submit"
                      name="status"
                      value={s}
                      className={`h-9 px-3.5 text-[13px] ${active ? "border border-gold bg-sand font-semibold text-[#2B2116]" : "border border-[rgba(28,24,19,0.36)] hover:border-gold"}`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
              {!BOARD_STATUSES.includes(selected.status) ? (
                <p className="text-[13px] text-[#5C5244]">Current status: {selected.status}.</p>
              ) : null}
            </form>

            <div className={section}>
              <span className={eyebrow}>Private notes</span>
              {notes.length === 0 ? <p className="text-sm text-[#5C5244]">No notes yet.</p> : null}
              {notes.map((n, i) => (
                <div key={i} className="bg-ivory p-3 text-sm">
                  <p className="whitespace-pre-wrap">{n.body}</p>
                  <p className="mt-1 text-[12px] text-[#5C5244]">{when(n.created_at)}</p>
                </div>
              ))}
              <form action={addEnquiryNote} className="flex flex-col gap-2">
                <input type="hidden" name="id" value={selected.id} />
                <textarea name="body" rows={3} maxLength={2000} required placeholder="Add an internal note…" className={`${field} border-dashed`} />
                <button type="submit" className={`${outline} w-fit`}>Add note</button>
              </form>
            </div>

            {REOPENABLE_STATUSES.includes(selected.status) ? (
              <form action={reopenEnquiry} className={`${section} md:flex-row md:items-end`}>
                <input type="hidden" name="id" value={selected.id} />
                <label className="flex flex-1 flex-col gap-2 text-[13px] font-medium">
                  Reopen: reason (required)
                  <input name="reason" required maxLength={500} className={field} placeholder="For example: client got in touch again" />
                </label>
                <button type="submit" className={outline}>Reopen as New</button>
              </form>
            ) : null}

            {history.length > 0 ? (
              <div className={`${section} text-[13px] text-[#5C5244]`}>
                <span className={eyebrow}>History</span>
                {history.map((h, i) => (
                  <p key={i}>
                    {when(h.created_at)}: {h.from_status ?? "None"} → {h.to_status}
                    {h.reason ? ` (${h.reason})` : ""}
                  </p>
                ))}
              </div>
            ) : null}

            <div className="flex flex-row gap-3 border-t border-[rgba(28,24,19,0.1)] pt-5">
              <form action={createProposal} className="flex-1">
                <input type="hidden" name="enquiry_id" value={selected.id} />
                <button type="submit" className={`${primary} w-full`}>Create proposal</button>
              </form>
              <form action={setEnquiryStatus}>
                <input type="hidden" name="id" value={selected.id} />
                <button type="submit" name="status" value={CLOSED} className={outline}>Close</button>
              </form>
            </div>
          </article>
        ) : (
          <p className="text-sm text-[#5C5244]">No enquiries match these filters.</p>
        )}
      </div>
    </>
  );
}
