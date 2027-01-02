import Link from "next/link";
import { saveProject } from "../actions";
import { Dropzone } from "../Dropzone";
import { ScreenPicker } from "../ScreenPicker";
import { SaveButton } from "../SaveButton";

type Decision = { title: string; why: string };
type Users = { who?: string; objective?: string; measure?: string };
export type Project = {
  slug: string; name: string; tagline: string; category: string | null; platform: string | null;
  role: string | null; status: string; status_note: string | null; featured: boolean; sort_order: number;
  cover_url: string | null; cover_alt: string | null; seo_description: string | null; problem: string | null;
  users: Users | null; my_role: string | null; decisions: Decision[] | null; challenges: string | null;
  outcome: string | null; highlights: string[] | null; published: boolean;
  product_url: string | null; store_url: string | null;
  hero_url: string | null; hero_alt: string | null; screenshots: { url: string; alt?: string }[] | null;
  role_image_url: string | null; strategy: string | null; written_sections: string | null;
};

// Styles follow the New project board: ivory surfaces, 8px inputs and buttons, 10px cards.
const card = "flex flex-col gap-3 rounded-[10px] border border-[rgba(28,24,19,0.36)] bg-ivory p-[18px]";
const heading = "font-display text-[22px] font-normal";
const label = "flex min-w-0 flex-col gap-1.5 text-[13px] font-medium";
const input = "w-full rounded-[8px] border border-[rgba(28,24,19,0.36)] bg-ivory px-3 py-2.5 text-sm font-normal text-charcoal";
const area = `${input} min-h-[64px] leading-relaxed`;
const help = "text-xs leading-relaxed text-charcoal";
const btn = "inline-flex items-center justify-center rounded-[8px] bg-gold px-3.5 py-[9px] text-[13px] font-medium text-ivory";
const ghost = "inline-flex items-center justify-center rounded-[8px] border border-gold bg-ivory px-3.5 py-[9px] text-[13px] font-medium text-[#7a5219]";
const row = "flex items-center justify-between gap-3 border-b border-[rgba(28,24,19,0.36)] py-3 text-sm last:border-b-0";
const pill = "whitespace-nowrap rounded-full border border-[#7a5219] px-2 py-[3px] text-xs text-[#7a5219]";

function Toggle({ name, label: text, checked }: { name: string; label: string; checked: boolean }) {
  return (
    <label className={`${row} cursor-pointer`}>
      {text}
      <span className="relative inline-flex h-5 w-9 shrink-0 items-center">
        <input type="checkbox" name={name} defaultChecked={checked} className="peer sr-only" />
        <span className="absolute inset-0 rounded-full border border-gold bg-ivory peer-checked:bg-gold" />
        <span className="absolute left-[3px] h-3 w-3 rounded-full bg-gold peer-checked:translate-x-4 peer-checked:bg-ivory" />
      </span>
    </label>
  );
}

export function ProjectEditor({ p, saved, error, isNew = false }: { p: Project; saved?: string; error?: string; isNew?: boolean }) {
  const decisionText = (p.decisions ?? []).map((d) => `${d.title} | ${d.why}`).join("\n");
  const highlightText = (p.highlights ?? []).join("\n");
  const shots = (p.screenshots ?? []).filter((shot) => shot.url);
  const written = new Set((p.written_sections ?? "").split(",").filter(Boolean));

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
    <form action={saveProject} className="flex flex-col gap-[18px]">
      {isNew ? <input type="hidden" name="mode" value="new" /> : <input type="hidden" name="slug" value={p.slug} />}
      {saved && !error ? <p className="text-sm text-teal">Project saved.</p> : null}
      {error === "save" ? <p className="text-sm text-[#9A3B2B]">The project did not save. Check your connection and try again.</p> : null}
      {error === "taken" ? <p className="text-sm text-[#9A3B2B]">That web address is already used by another project.</p> : null}
      {error === "missing" ? <p className="text-sm text-[#9A3B2B]">Add a project name to continue.</p> : null}
      {error === "failed" ? <p className="text-sm text-[#9A3B2B]">The project could not be created. Try again.</p> : null}
      {error === "upload" ? <p className="text-sm text-[#9A3B2B]">Project saved, but an image did not upload. Try a JPG or PNG under 8 MB.</p> : null}

      <div className="hidden flex-wrap items-end justify-between gap-4 md:flex">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.2em] text-[#7a5219]">Projects · {!isNew && p.published ? "Live" : "Draft"}</div>
          <h1 className="mt-1.5 font-display text-[40px] font-normal leading-[1.1]">{isNew ? "New project" : p.name}</h1>
        </div>
        <div className="flex gap-2.5">
          <Link href="/admin/projects" className={ghost}>Cancel</Link>
          <SaveButton label="Save draft" className={ghost} />
          <button type="submit" name="set_live" value="1" className={`${btn} opacity-40`}>Set live</button>
        </div>
      </div>

      <div className="flex flex-col gap-3.5 md:flex-row md:flex-wrap md:items-start">
        {/* Left: the fields. First on phone, too. */}
        <div className={`${card} order-1 min-w-0 md:flex-[1.6] md:gap-3.5`}>
          <label className={label}>
            Project name
            <input name="name" defaultValue={p.name} required className={input} />
          </label>
          <label className={label}>
            Category line
            <input name="category" defaultValue={p.category ?? ""} className={input} />
          </label>
          <label className={label}>
            Tagline
            <textarea name="tagline" defaultValue={p.tagline} maxLength={160} rows={2} className={area} />
          </label>
          <label className={label}>
            Status note
            <input name="status_note" defaultValue={p.status_note ?? ""} className={input} />
          </label>
          <div id="field-cover" className={label}>
            Cover image
            <input type="hidden" name="cover_url" value={p.cover_url ?? ""} />
            <Dropzone src={p.cover_url} name="cover_file" board empty="JPG or PNG under 8 MB. Shrinks to 2400 px on the longest side. Minimum size [to confirm]." />
          </div>

          <label id="field-problem" className={label}>
            Problem
            <textarea name="problem" defaultValue={p.problem ?? ""} rows={3} className={area} />
          </label>
          <label id="field-who" className={label}>
            Who it is for
            <textarea name="users_who" defaultValue={p.users?.who ?? ""} rows={2} className={area} />
          </label>
          <label id="field-strategy" className={label}>
            Strategy and scope
            <textarea name="strategy" defaultValue={p.strategy ?? ""} rows={3} className={area} />
          </label>
          <label id="field-decisions" className={label}>
            Key decisions
            <textarea name="decisions" defaultValue={decisionText} rows={3} placeholder="Title | Why it mattered, one per line" className={area} />
          </label>
          <label id="field-challenges" className={label}>
            Challenges
            <textarea name="challenges" defaultValue={p.challenges ?? ""} rows={3} className={area} />
          </label>
          <label id="field-outcome" className={label}>
            Outcome
            <textarea name="outcome" defaultValue={p.outcome ?? ""} rows={3} className={area} />
          </label>

          <div id="field-screens" className={label}>
            Product screens
            <input type="hidden" name="screenshots_json" value={JSON.stringify(shots)} />
            <div className="flex flex-wrap gap-2.5">
              {shots.map((shot, i) => (
                <div key={shot.url} className="flex w-[92px] flex-col gap-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={shot.url} alt={shot.alt ?? ""} className="h-[120px] w-[92px] rounded-[8px] border border-[rgba(28,24,19,0.36)] object-cover" />
                  <input name={`shot_alt_${i}`} defaultValue={shot.alt} placeholder="Alt text" className={`${input} px-2 py-1.5 text-xs`} />
                  <label className="flex items-center gap-1.5 text-[12px] font-normal">
                    <input type="checkbox" name={`shot_remove_${i}`} className="h-3.5 w-3.5 accent-gold" />
                    Remove
                  </label>
                </div>
              ))}
              {/* Empty slots, four in all, as on the board. Each opens the same file picker. */}
              {Array.from({ length: Math.max(0, 4 - shots.length) }, (_, i) => (
                <label key={`slot-${i}`} htmlFor="screen-input" className="flex h-[120px] w-[92px] cursor-pointer items-center justify-center rounded-[8px] border border-[rgba(28,24,19,0.36)] bg-ivory text-[12px] font-normal text-charcoal">
                  Add
                </label>
              ))}
            </div>
            <ScreenPicker id="screen-input" showButton={false} />
          </div>
        </div>

        {/* Right: Sections, Links, Status. Desktop order is Status, Links, Sections. */}
        <div className="order-2 contents md:order-2 md:flex md:w-80 md:shrink-0 md:flex-col md:gap-3.5">
          <div className={`${card} order-4 md:order-1`}>
            <h3 className={heading}>Status</h3>
            <Toggle name="published" label="Live on site" checked={Boolean(p.published)} />
            <Toggle name="featured" label="On homepage" checked={Boolean(p.featured)} />
            <label className={label}>
              Order
              <input name="sort_order" type="number" defaultValue={p.sort_order} className={input} />
            </label>
            <span className={help}>New projects start as drafts. Drafts never appear on the site.</span>
          </div>

          <div className={`${card} order-3 md:order-2`}>
            <h3 className={heading}>Links</h3>
            <label className={label}>
              Visit the product
              <input name="product_url" type="url" defaultValue={p.product_url ?? ""} placeholder="[URL]" className={input} />
            </label>
            <label className={label}>
              Download the app
              <input name="store_url" type="url" defaultValue={p.store_url ?? ""} placeholder="[URL]" className={input} />
            </label>
          </div>

          <div className={`${card} order-2 md:order-3`}>
            <h3 className={heading}>Sections</h3>
            <span className={help}>Tap a section to go to its field. Draft once text is added; Written when marked done.</span>
            {sections.map((s) => (
              <div key={s.key} className={row}>
                <a href={`#${s.field}`} className="underline underline-offset-4">{s.label}</a>
                <label className="cursor-pointer">
                  <input type="checkbox" name="written" value={s.key} defaultChecked={written.has(s.key)} className="peer sr-only" />
                  <span className={`${pill} peer-checked:hidden`}>{s.filled ? "Draft" : "Not written"}</span>
                  <span className={`${pill} hidden bg-gold-deep text-ivory peer-checked:inline-block`}>Written</span>
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Phone only: the board's two buttons sit at the foot. Desktop uses the header. */}
        <div className="order-5 flex flex-col gap-2.5 md:hidden">
          <SaveButton label="Save draft" className={`${btn} w-full py-3`} />
          <Link href="/admin/projects" className={`${ghost} w-full py-3`}>Cancel</Link>
        </div>

        <div className={`${card} order-6 md:basis-full`}>
          <h3 className={heading}>More fields</h3>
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
              <textarea name="my_role" defaultValue={p.my_role ?? ""} rows={3} className={area} />
            </label>
            <label className={label}>
              Highlights
              <textarea name="highlights" defaultValue={highlightText} rows={3} placeholder="One per line" className={area} />
            </label>
            <label className={label}>
              Search description
              <textarea name="seo_description" defaultValue={p.seo_description ?? ""} maxLength={160} rows={3} className={area} />
            </label>
            {isNew ? (
              <label className={label}>
                Web address (optional)
                <input name="slug" maxLength={80} placeholder="e.g. my-project" className={input} />
              </label>
            ) : null}
            <label className={label}>
              Cover alt text
              <input name="cover_alt" defaultValue={p.cover_alt ?? ""} className={input} />
            </label>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className={label}>
              Case study hero
              <input type="hidden" name="hero_url_current" value={p.hero_url ?? ""} />
              <Dropzone src={p.hero_url} name="hero_file" empty="Drop a full-width image here" wide />
              <label className="flex items-center gap-2 text-[13px] font-normal">
                <input type="checkbox" name="clear_hero" className="h-3.5 w-3.5 accent-gold" />
                Remove the hero image
              </label>
              <label className={label}>
                Hero alt text
                <input name="hero_alt" defaultValue={p.hero_alt ?? ""} className={input} />
              </label>
            </div>
            <div className={label}>
              My role image
              <input type="hidden" name="role_image_url_current" value={p.role_image_url ?? ""} />
              <Dropzone src={p.role_image_url} name="role_image_file" empty="Drop an image of your work here" />
              <label className="flex items-center gap-2 text-[13px] font-normal">
                <input type="checkbox" name="clear_role_image" className="h-3.5 w-3.5 accent-gold" />
                Remove this image
              </label>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
