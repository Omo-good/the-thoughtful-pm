import Link from "next/link";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { createProject, setHomepage } from "../actions";

type Row = {
  slug: string;
  name: string;
  published: number;
  featured: number;
  sort_order: number;
  cover_url: string | null;
  problem: string | null;
  my_role: string | null;
  outcome: string | null;
};

const kicker = "text-[11px] font-medium uppercase tracking-[0.2em] text-gold-deep";
const button = "inline-flex h-10 cursor-pointer items-center bg-gold px-5 text-[13px] font-medium text-ivory hover:bg-gold-deep";
const field = "border border-[rgba(28,24,19,0.36)] bg-ivory px-3.5 py-2.5 text-sm font-normal";
const errors: Record<string, string> = {
  missing: "Add a project name.",
  taken: "A project with this web address already exists. Choose a different one.",
  failed: "The project could not be created. Try again.",
  homepage: "The homepage shows three projects. Turn one off before turning another on.",
};

/** A case study is complete when its problem, my role and outcome are written. */
function caseStudy(row: Row): "Complete" | "Needs review" {
  return row.problem?.trim() && row.my_role?.trim() && row.outcome?.trim() ? "Complete" : "Needs review";
}

function Pill({ children }: { children: React.ReactNode }) {
  return <span className="inline-block border border-gold-deep px-2.5 py-0.5 text-[12px] text-gold-deep">{children}</span>;
}

function HomepageToggle({ row }: { row: Row }) {
  const on = Boolean(row.featured);
  return (
    <form action={setHomepage} className="inline">
      <input type="hidden" name="slug" value={row.slug} />
      <button
        type="submit"
        name="featured"
        value={on ? "false" : "true"}
        aria-label={on ? `Remove ${row.name} from the homepage` : `Show ${row.name} on the homepage`}
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-gold ${on ? "bg-gold" : "bg-ivory"}`}
      >
        <span className={`absolute top-[3px] h-3 w-3 rounded-full ${on ? "left-[19px] bg-ivory" : "left-[3px] bg-gold"}`} />
      </button>
    </form>
  );
}

function AddProject({ className }: { className: string }) {
  return (
    <details className={className}>
      <summary className={`${button} list-none`}>Add project</summary>
      <form action={createProject} className="mt-3 flex flex-col gap-3 bg-ivory p-5">
        <label className="flex flex-col gap-2 text-[13px] font-medium">
          Project name
          <input name="name" required maxLength={120} className={field} />
        </label>
        <label className="flex flex-col gap-2 text-[13px] font-medium">
          Web address (optional)
          <input name="slug" maxLength={80} placeholder="e.g. my-project" className={field} />
        </label>
        <button type="submit" className={`${button} w-fit`}>New project</button>
      </form>
    </details>
  );
}

export default async function AdminProjects({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireToken();
  const { saved, error } = await searchParams;
  const rows = await query<Row>(
    "SELECT slug, name, published, featured, sort_order, cover_url, problem, my_role, outcome FROM projects ORDER BY sort_order ASC, name ASC",
  );

  const live = rows.filter((r) => r.published).length;
  const draft = rows.length - live;
  const homepage = rows.filter((r) => r.published && r.featured).length;
  const missingCover = rows.filter((r) => !r.cover_url).length;
  const tiles = [
    { label: "Live", value: String(live) },
    { label: "Draft", value: String(draft) },
    { label: "On homepage", value: `${homepage} of 3` },
    { label: "Missing a cover", value: String(missingCover) },
  ];

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className={kicker}>Projects</span>
          <h1 className="mt-2 font-display text-[44px] font-normal leading-tight">Work</h1>
        </div>
        <AddProject className="hidden md:block" />
      </div>

      {error ? <p className="text-sm text-[#9A3B2F]">{errors[error] ?? "Something went wrong."}</p> : null}
      {saved ? <p className="text-sm text-teal">Saved {saved}.</p> : null}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="flex flex-col gap-1.5 border border-[rgba(28,24,19,0.36)] p-4">
            <span className="text-xs">{t.label}</span>
            <span className="font-display text-[30px] leading-none">{t.value}</span>
          </div>
        ))}
      </div>

      <div className="hidden border border-[rgba(28,24,19,0.36)] md:block">
        <div className="grid grid-cols-[2.2fr_1fr_1fr_.8fr_1fr_1.2fr] gap-3 border-b border-[rgba(28,24,19,0.36)] px-[18px] py-3 text-xs">
          <span>Project</span>
          <span>Status</span>
          <span>Homepage</span>
          <span>Order</span>
          <span>Cover</span>
          <span>Case study</span>
        </div>
        {rows.map((row) => (
          <div key={row.slug} className="grid grid-cols-[2.2fr_1fr_1fr_.8fr_1fr_1.2fr] items-center gap-3 border-b border-[rgba(28,24,19,0.36)] px-[18px] py-3.5 text-sm last:border-b-0">
            <Link href={`/admin/projects/${row.slug}`} className="min-w-0 hover:text-gold-deep">{row.name}</Link>
            <span><Pill>{row.published ? "Live" : "Draft"}</Pill></span>
            <span><HomepageToggle row={row} /></span>
            <span>{row.sort_order}</span>
            <span>{row.cover_url ? "Set" : "Missing"}</span>
            <span>{caseStudy(row)}</span>
          </div>
        ))}
        {rows.length === 0 ? <p className="px-[18px] py-4 text-sm">No projects yet.</p> : null}
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {rows.map((row) => (
          <section key={row.slug} className="flex flex-col gap-0 border border-[rgba(28,24,19,0.36)] px-4">
            <div className="flex items-center justify-between gap-3 border-b border-[rgba(28,24,19,0.36)] py-3">
              <Link href={`/admin/projects/${row.slug}`}>{row.name}</Link>
              <Pill>{row.published ? "Live" : "Draft"}</Pill>
            </div>
            <div className="flex items-center justify-between gap-3 py-3 text-sm">
              <span>Homepage</span>
              <HomepageToggle row={row} />
            </div>
          </section>
        ))}
        <AddProject className="md:hidden [&>summary]:w-full [&>summary]:justify-center" />
      </div>

      <p className="text-xs">The homepage shows selected projects in this order. Draft projects never appear on the site.</p>
    </>
  );
}
