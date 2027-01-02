import Link from "next/link";
import { notFound } from "next/navigation";
import { asBools, requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { saveProject } from "../../actions";
import { Dropzone } from "../../Dropzone";
import { ScreenPicker } from "../../ScreenPicker";
import { SaveButton } from "../../SaveButton";

type Decision = { title: string; why: string };
type Users = { who?: string; objective?: string; measure?: string };
type Project = {
  slug: string; name: string; tagline: string; category: string | null; platform: string | null;
  role: string | null; status: string; status_note: string | null; featured: boolean; sort_order: number;
  cover_url: string | null; cover_alt: string | null; seo_description: string | null; problem: string | null;
  users: Users | null; my_role: string | null; decisions: Decision[] | null; challenges: string | null;
  outcome: string | null; highlights: string[] | null; published: boolean;
  product_url: string | null; store_url: string | null;
  hero_url: string | null; hero_alt: string | null; screenshots: { url: string; alt?: string }[] | null;
  role_image_url: string | null; strategy: string | null; written_sections: string | null;
};

const card = "flex flex-col gap-[18px] border border-[rgba(28,24,19,0.36)] rounded-[10px] p-[22px]";
const label = "flex flex-col gap-2 text-[13px] font-medium";
const input = "w-full border border-[rgba(28,24,19,0.36)] bg-ivory px-3.5 py-2.5 text-sm font-normal text-charcoal";
const help = "text-xs font-normal text-[#5C5244]";
const heading = "font-display text-2xl font-normal";
const secondary = "inline-flex h-11 items-center border border-gold px-[22px] text-sm font-medium text-[#7a5219]";

function Toggle({ name, label: text, checked }: { name: string; label: string; checked: boolean }) {
  return (
    <label className="flex items-center justify-between gap-4 text-[13px] font-medium">
      {text}
      <span className="relative inline-flex h-5 w-9 shrink-0 items-center">
        <input type="checkbox" name={name} defaultChecked={checked} className="peer sr-only" />
        <span className="absolute inset-0 rounded-full border border-gold bg-ivory transition-colors peer-checked:bg-gold" />
        <span className="absolute left-[3px] h-3 w-3 rounded-full bg-gold transition-transform peer-checked:translate-x-4 peer-checked:bg-ivory" />
      </span>
    </label>
  );
}

export default async function EditProject({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireToken();
  const { slug } = await params;
  const { saved, error } = await searchParams;
  const rows = await query<Project>(
    `SELECT *, users_json AS users, decisions_json AS decisions, highlights_json AS highlights,
            screenshots_json AS screenshots
     FROM projects WHERE slug = ?`,
    [slug],
  );
  const p = asBools(rows[0], ["featured", "published"]) as Project | undefined;
  if (!p) notFound();

  const decisionText = (p.decisions ?? []).map((d) => `${d.title} | ${d.why}`).join("\n");
  const highlightText = (p.highlights ?? []).join("\n");
  const shots = (p.screenshots ?? []).filter((shot) => shot.url);
  const written = new Set((p.written_sections ?? "").split(",").filter(Boolean));

  // Each section: whether it has text, and the field it jumps to.
  const sections = [
    { key: "problem", label: "Problem", filled: Boolean(p.problem?.trim()), field: "field-problem" },
    { key: "users", label: "Who it is for", filled: Boolean(p.users?.who?.trim()), field: "field-who" },
    { key: "strategy", label: "Strategy and scope", filled: Boolean(p.strategy?.trim()), field: "field-strategy" },
    { key: "decisions", label: "Key decisions", filled: (p.decisions ?? []).length > 0, field: "field-decisions" },
    { key: "challenges", label: "Challenges", filled: Boolean(p.challenges?.trim()), field: "field-challenges" },
    { key: "outcome", label: "Outcome", filled: Boolean(p.outcome?.trim()), field: "field-outcome" },
    { key: "screens", label: "Product screens", filled: shots.length > 0, field: "field-screens" },
  ];

  return (
    <form action={saveProject} className="flex flex-col gap-7">
      <input type="hidden" name="slug" value={p.slug} />
      {saved && !error ? <p className="text-sm text-teal">Project saved.</p> : null}
      {error === "save" ? <p className="text-sm text-[#9A3B2B]">The project did not save. Check your connection and try again.</p> : null}
      {error === "upload" ? <p className="text-sm text-[#9A3B2B]">Project saved, but an image did not upload. Try a JPG or PNG under 8 MB.</p> : null}

      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-deep">Projects · {p.published ? "Live" : "Draft"}</span>
          <h1 className="mt-2 font-display text-[44px] font-normal leading-tight">{p.name}</h1>
          <a href={`/work/${p.slug}`} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-[#7a5219] underline underline-offset-4">Preview the case study</a>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/projects" className={secondary}>Cancel</Link>
          <SaveButton label="Save draft" className="inline-flex h-11 items-center border border-gold px-[22px] text-sm font-medium text-[#7a5219] hover:bg-sand" />
          <button type="submit" name="set_live" value="1" className="inline-flex h-11 cursor-pointer items-center bg-gold px-[22px] text-sm font-medium text-ivory hover:bg-gold-deep">
            Set live
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className={card}>
          <label className={label}>
            Project name
            <input name="name" defaultValue={p.name} required className={input} />
          </label>
          <label className={label}>
            Category line
            <input name="category" defaultValue={p.category ?? ""} className={input} />
          </label>
          <label className={label}>
            Tagline (one sentence, max 160)
            <textarea name="tagline" defaultValue={p.tagline} maxLength={160} rows={2} className={input} />
          </label>
          <label className={label}>
            Status note
            <input name="status_note" defaultValue={p.status_note ?? ""} className={input} />
          </label>

          <div id="field-cover" className="flex flex-col gap-2 text-[13px] font-medium">
            Cover image
            <input type="hidden" name="cover_url" value={p.cover_url ?? ""} />
            <Dropzone src={p.cover_url} name="cover_file" empty="Drop an image here" />
            <span className={help}>JPG or PNG under 8 MB. Shown as the picture on this project&rsquo;s card on the Work page. Minimum 2400 × 1350 px. {p.cover_url ? "Uploaded." : "Not uploaded yet."}</span>
          </div>

          <label id="field-problem" className={label}>
            Problem
            <textarea name="problem" defaultValue={p.problem ?? ""} rows={3} className={input} />
          </label>
          <label id="field-who" className={label}>
            Who it is for
            <textarea name="users_who" defaultValue={p.users?.who ?? ""} rows={2} className={input} />
          </label>
          <label id="field-strategy" className={label}>
            Strategy and scope
            <textarea name="strategy" defaultValue={p.strategy ?? ""} rows={3} className={input} />
          </label>
          <label id="field-decisions" className={label}>
            Key decisions (up to 3, one per line as “Title | Why it mattered”)
            <textarea name="decisions" defaultValue={decisionText} rows={4} className={input} />
          </label>
          <label id="field-challenges" className={label}>
            Challenges
            <textarea name="challenges" defaultValue={p.challenges ?? ""} rows={3} className={input} />
          </label>
          <label id="field-outcome" className={label}>
            Outcome
            <textarea name="outcome" defaultValue={p.outcome ?? ""} rows={3} className={input} />
          </label>

          <div id="field-screens" className="flex flex-col gap-3 text-[13px] font-medium">
            Product screens
            <input type="hidden" name="screenshots_json" value={JSON.stringify(shots)} />
            {shots.length > 0 ? (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {shots.map((shot, i) => (
                  <li key={shot.url} className="flex flex-col gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={shot.url} alt={shot.alt ?? ""} className="h-[120px] w-full object-cover" />
                    <input name={`shot_alt_${i}`} defaultValue={shot.alt} placeholder="Alt text" className={`${input} text-xs`} />
                    <label className="flex items-center gap-2 text-[12px] font-normal">
                      <input type="checkbox" name={`shot_remove_${i}`} className="h-4 w-4 accent-gold" />
                      Remove
                    </label>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex h-[90px] items-center justify-center border border-[rgba(28,24,19,0.36)] text-[13px] font-normal text-[#5C5244]">No product screens yet</div>
            )}
            <ScreenPicker />
            <span className={`${help}`}>The first screen is the large one on the case study page. Minimum 1600 × 1200 px each.</span>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className={card}>
            <h2 className={heading}>Status</h2>
            <Toggle name="published" label="Live on site" checked={Boolean(p.published)} />
            <Toggle name="featured" label="On homepage" checked={Boolean(p.featured)} />
            <label className={label}>
              Order
              <input name="sort_order" type="number" defaultValue={p.sort_order} className={input} />
            </label>
            <span className={help}>New projects start as drafts. Drafts never appear on the site.</span>
          </div>

          <div className={card}>
            <h2 className={heading}>Links</h2>
            <label className={label}>
              Visit the product
              <input name="product_url" type="url" defaultValue={p.product_url ?? ""} placeholder="https://" className={input} />
            </label>
            <label className={label}>
              Download the app
              <input name="store_url" type="url" defaultValue={p.store_url ?? ""} placeholder="https://" className={input} />
            </label>
          </div>

          <div className={card}>
            <h2 className={heading}>Sections</h2>
            <span className={help}>Tap a section to go to its field. Draft once text is added; Written when marked done.</span>
            {sections.map((s) => (
              <div key={s.key} className="flex items-center justify-between gap-3 border-b border-[rgba(28,24,19,0.36)] py-3 text-sm last:border-b-0">
                <a href={`#${s.field}`} className="underline-offset-4 hover:underline">{s.label}</a>
                <label className="cursor-pointer">
                  <input type="checkbox" name="written" value={s.key} defaultChecked={written.has(s.key)} className="peer sr-only" />
                  <span className="inline-block border border-gold-deep px-2.5 py-0.5 text-[12px] text-gold-deep peer-checked:hidden">
                    {s.filled ? "Draft" : "Not written"}
                  </span>
                  <span className="hidden border border-gold-deep bg-gold-deep px-2.5 py-0.5 text-[12px] text-ivory peer-checked:inline-block">Written</span>
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={card}>
        <h2 className={heading}>More fields</h2>
        <span className={help}>These fields are not on the New project design. They stay here so nothing is lost.</span>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>
            Platform
            <input name="platform" defaultValue={p.platform ?? ""} className={input} />
          </label>
          <label className={label}>
            My role
            <input name="role" defaultValue={p.role ?? ""} className={input} />
          </label>
          <label className={label}>
            Status
            <select name="status" defaultValue={p.status} className={input}>
              <option>Live</option>
              <option>Beta</option>
              <option>In progress</option>
              <option>Concept</option>
            </select>
          </label>
          <label className={label}>
            Objective
            <input name="users_objective" defaultValue={p.users?.objective ?? ""} className={input} />
          </label>
          <label className={label}>
            Measure
            <input name="users_measure" defaultValue={p.users?.measure ?? ""} className={input} />
          </label>
          <label className={label}>
            My role in detail
            <textarea name="my_role" defaultValue={p.my_role ?? ""} rows={3} className={input} />
          </label>
          <label className={label}>
            Highlights (one per line)
            <textarea name="highlights" defaultValue={highlightText} rows={3} className={input} />
          </label>
          <label className={label}>
            Search description (max 160)
            <textarea name="seo_description" defaultValue={p.seo_description ?? ""} maxLength={160} rows={3} className={input} />
          </label>
          <label className={label}>
            Cover alt text
            <input name="cover_alt" defaultValue={p.cover_alt ?? ""} className={input} />
          </label>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-3 text-[13px] font-medium">
            Case study hero
            <input type="hidden" name="hero_url_current" value={p.hero_url ?? ""} />
            <Dropzone src={p.hero_url} name="hero_file" empty="Drop a full-width image here" wide />
            <span className={help}>Full-width band at the top of the case study page. Minimum 2400 × 1350 px.</span>
            <label className="flex items-center gap-2 text-[13px] font-medium">
              <input type="checkbox" name="clear_hero" className="h-4 w-4 accent-gold" />
              Remove the hero image
            </label>
            <label className={label}>
              Hero alt text
              <input name="hero_alt" defaultValue={p.hero_alt ?? ""} className={input} />
            </label>
          </div>
          <div className="flex flex-col gap-3 text-[13px] font-medium">
            My role image
            <input type="hidden" name="role_image_url_current" value={p.role_image_url ?? ""} />
            <Dropzone src={p.role_image_url} name="role_image_file" empty="Drop an image of your work here" />
            <span className={help}>Shown in the My role section, for example a flow, diagram or screen you designed. {p.role_image_url ? "Uploaded." : "Not uploaded yet."}</span>
            <label className="flex items-center gap-2 text-[13px] font-medium">
              <input type="checkbox" name="clear_role_image" className="h-4 w-4 accent-gold" />
              Remove this image
            </label>
          </div>
        </div>
      </div>
    </form>
  );
}
