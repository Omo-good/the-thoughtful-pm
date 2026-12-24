import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { MANUAL_STATUSES, REOPENABLE_STATUSES, type EnquiryStatus } from "@/lib/enquiry-status";
import { addEnquiryNote, reopenEnquiry, resendEnquiryAlert, setEnquiryStatus } from "../actions";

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
  notify_error: string | null;
};

type Note = { enquiry_id: number; body: string; created_at: Date | null };
type HistoryEntry = { enquiry_id: number; from_status: string | null; to_status: string; reason: string | null; created_at: Date | null };

const kicker = "text-[11px] font-medium uppercase tracking-[0.3em] text-gold";
const card = "flex flex-col gap-3 bg-white p-6";
const button = "h-9 bg-gold px-4 text-[13px] font-medium text-ivory hover:bg-gold-deep";
const field = "border border-[#DCCDB2] bg-ivory px-3 py-2 text-sm";
const label = "text-[11px] uppercase tracking-[0.2em] text-[#5C5244]";

function when(date: Date | null): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(date));
}

export default async function EnquiriesPage() {
  await requireToken();
  const rows = await query<Row>(
    `SELECT id, created_at, full_name, email, company, building, website, location, service_required, project_stage,
            budget_range, project_description, preferred_currency, status, notify_status, notify_error
     FROM enquiries ORDER BY created_at DESC, id DESC LIMIT 200`,
  );
  const ids = rows.map((r) => r.id);
  const notes = ids.length
    ? await query<Note>("SELECT enquiry_id, body, created_at FROM enquiry_notes WHERE enquiry_id IN (?) ORDER BY created_at DESC", [ids])
    : [];
  const history = ids.length
    ? await query<HistoryEntry>(
        "SELECT enquiry_id, from_status, to_status, reason, created_at FROM enquiry_history WHERE enquiry_id IN (?) ORDER BY created_at DESC, id DESC",
        [ids],
      )
    : [];

  const newCount = rows.filter((r) => r.status === "New").length;
  const unsent = rows.filter((r) => r.notify_status !== "sent").length;

  return (
    <>
      <div>
        <span className={kicker}>Inbox</span>
        <h1 className="mt-2 font-display text-[44px] font-normal leading-tight">Enquiries</h1>
        <p className="mt-2 text-sm text-[#5C5244]">
          {rows.length === 0 ? "No enquiries yet." : `${newCount} new of ${rows.length} shown (newest first, last 200).`}
        </p>
        {unsent > 0 ? (
          <p className="mt-2 text-sm text-[#8A3B2E]">
            {unsent} {unsent === 1 ? "enquiry has" : "enquiries have"} not had an email alert sent. They are saved here, so use Resend alert to notify yourself.
          </p>
        ) : null}
      </div>

      {rows.map((r) => {
        const rNotes = notes.filter((n) => n.enquiry_id === r.id);
        const rHistory = history.filter((h) => h.enquiry_id === r.id);
        const reopenable = REOPENABLE_STATUSES.includes(r.status);
        return (
          <article key={r.id} className={card} style={{ opacity: r.status === "New" ? 1 : 0.85 }}>
            <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
              <div>
                <h2 className="font-display text-[22px] font-normal">{r.full_name}</h2>
                <p className="text-sm">
                  <span className="mr-2 inline-block border border-gold px-2 py-0.5 text-[12px] text-gold-deep">{r.status}</span>
                </p>
                {r.notify_status !== "sent" ? (
                  <p className="text-sm text-[#8A3B2E]">Email alert {r.notify_status === "failed" ? "failed" : "not sent yet"}.</p>
                ) : null}
                <p className="text-sm">
                  <a href={`mailto:${r.email}`} className="text-gold underline underline-offset-4">{r.email}</a>
                  <span className="text-[#5C5244]"> · {when(r.created_at)}</span>
                </p>
              </div>
              {r.notify_status !== "sent" ? (
                <form action={resendEnquiryAlert}>
                  <input type="hidden" name="id" value={r.id} />
                  <button type="submit" className={button}>Resend alert</button>
                </form>
              ) : null}
            </div>

            <dl className="grid gap-x-8 gap-y-2 text-sm md:grid-cols-2">
              <div><dt className="text-[#5C5244]">Service</dt><dd>{r.service_required}</dd></div>
              {r.project_stage ? <div><dt className="text-[#5C5244]">Project stage</dt><dd>{r.project_stage}</dd></div> : null}
              {r.budget_range ? <div><dt className="text-[#5C5244]">Budget</dt><dd>{r.budget_range}{r.preferred_currency ? ` (${r.preferred_currency})` : ""}</dd></div> : null}
              {r.company ? <div><dt className="text-[#5C5244]">Company</dt><dd>{r.company}</dd></div> : null}
              {r.building ? <div><dt className="text-[#5C5244]">Building</dt><dd>{r.building}</dd></div> : null}
              {r.website ? <div><dt className="text-[#5C5244]">Website</dt><dd>{r.website}</dd></div> : null}
              {r.location ? <div><dt className="text-[#5C5244]">Location</dt><dd>{r.location}</dd></div> : null}
            </dl>
            {r.project_description ? <p className="whitespace-pre-wrap text-sm leading-relaxed">{r.project_description}</p> : null}

            <form action={setEnquiryStatus} className="flex flex-col gap-2 border-t border-[#EFE6D6] pt-4 md:flex-row md:items-end">
              <input type="hidden" name="id" value={r.id} />
              <label className="flex flex-1 flex-col gap-1">
                <span className={label}>Status</span>
                <select name="status" defaultValue={r.status} className={field}>
                  {r.status === "Proposal Sent" || r.status === "Accepted" ? <option value={r.status}>{r.status}</option> : null}
                  {MANUAL_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-[2] flex-col gap-1">
                <span className={label}>Reason (optional)</span>
                <input name="reason" maxLength={500} className={field} placeholder="For example: budget too low" />
              </label>
              <button type="submit" className={button}>Save status</button>
            </form>

            <div className="flex flex-col gap-2 border-t border-[#EFE6D6] pt-4">
              <span className={label}>Private notes</span>
              {rNotes.length === 0 ? <p className="text-sm text-[#5C5244]">No notes yet.</p> : null}
              {rNotes.map((n, i) => (
                <div key={i} className="bg-ivory p-3 text-sm">
                  <p className="whitespace-pre-wrap">{n.body}</p>
                  <p className="mt-1 text-[12px] text-[#5C5244]">{when(n.created_at)}</p>
                </div>
              ))}
              <form action={addEnquiryNote} className="flex flex-col gap-2 md:flex-row md:items-end">
                <input type="hidden" name="id" value={r.id} />
                <textarea name="body" rows={2} maxLength={2000} required className={`${field} flex-1`} placeholder="Add a private note" />
                <button type="submit" className={button}>Add note</button>
              </form>
            </div>

            {reopenable ? (
              <form action={reopenEnquiry} className="flex flex-col gap-2 border-t border-[#EFE6D6] pt-4 md:flex-row md:items-end">
                <input type="hidden" name="id" value={r.id} />
                <label className="flex flex-[2] flex-col gap-1">
                  <span className={label}>Reopen: reason (required)</span>
                  <input name="reason" required maxLength={500} className={field} placeholder="For example: client got in touch again" />
                </label>
                <button type="submit" className={button}>Reopen as New</button>
              </form>
            ) : null}

            {rHistory.length > 0 ? (
              <div className="flex flex-col gap-1 border-t border-[#EFE6D6] pt-4 text-[13px] text-[#5C5244]">
                <span className={label}>History</span>
                {rHistory.map((h, i) => (
                  <p key={i}>
                    {when(h.created_at)}: {h.from_status ?? "None"} → {h.to_status}
                    {h.reason ? ` (${h.reason})` : ""}
                  </p>
                ))}
              </div>
            ) : null}
          </article>
        );
      })}
    </>
  );
}
