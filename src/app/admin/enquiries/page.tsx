import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { setEnquiryHandled } from "../actions";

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
  handled: number;
};

const kicker = "text-[11px] font-medium uppercase tracking-[0.3em] text-gold";
const card = "flex flex-col gap-3 bg-white p-6";
const button = "h-9 bg-gold px-4 text-[13px] font-medium text-ivory hover:bg-gold-deep";

function when(date: Date | null): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(date));
}

export default async function EnquiriesPage() {
  await requireToken();
  const rows = await query<Row>(
    "SELECT id, created_at, full_name, email, company, building, website, location, service_required, project_stage, budget_range, project_description, preferred_currency, handled FROM enquiries ORDER BY created_at DESC, id DESC LIMIT 200",
  );
  const open = rows.filter((r) => !r.handled).length;

  return (
    <>
      <div>
        <span className={kicker}>Inbox</span>
        <h1 className="mt-2 font-display text-[44px] font-normal leading-tight">Enquiries</h1>
        <p className="mt-2 text-sm text-[#5C5244]">
          {rows.length === 0 ? "No enquiries yet." : `${open} new of ${rows.length} shown (newest first, last 200).`}
        </p>
      </div>

      {rows.map((r) => (
        <article key={r.id} className={card} style={{ opacity: r.handled ? 0.6 : 1 }}>
          <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="font-display text-[22px] font-normal">{r.full_name}</h2>
              <p className="text-sm">
                <a href={`mailto:${r.email}`} className="text-gold underline underline-offset-4">{r.email}</a>
                <span className="text-[#5C5244]"> · {when(r.created_at)}</span>
              </p>
            </div>
            <form action={setEnquiryHandled}>
              <input type="hidden" name="id" value={r.id} />
              <input type="hidden" name="handled" value={r.handled ? "false" : "true"} />
              <button type="submit" className={button}>{r.handled ? "Mark as new" : "Mark as handled"}</button>
            </form>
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
        </article>
      ))}
    </>
  );
}
