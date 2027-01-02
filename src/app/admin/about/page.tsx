import { requireToken } from "@/lib/admin";
import { parseItems, getSiteContent, expertiseDefaults, principleDefaults } from "@/lib/site-content";
import { saveAbout } from "../content-actions";
import { SaveButton } from "../SaveButton";

const input = "w-full border border-[rgba(28,24,19,0.36)] bg-ivory px-3 py-2.5 text-[14px] text-charcoal rounded-lg";
const area = `${input} min-h-[96px] leading-[1.5]`;
const card = "flex flex-col gap-4 rounded-[10px] border border-[rgba(28,24,19,0.36)] bg-ivory p-5 md:p-[22px]";
const label = "flex flex-col gap-1.5 text-[13px] font-medium text-charcoal";

export default async function AboutAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireToken();
  const { saved, error } = await searchParams;
  const content = await getSiteContent();
  const principles = parseItems(content.about_principles, principleDefaults);
  const expertise = parseItems(content.about_expertise, expertiseDefaults);

  return (
    <form action={saveAbout} className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-[11px] font-semibold text-gold-deep">Site</span>
          <h1 className="mt-1.5 font-display text-[40px] font-normal leading-[1.1]">About</h1>
          {saved && !error ? <p className="mt-2 text-sm text-gold-deep">Saved. The About page is updated.</p> : null}
          {error === "save" ? <p className="mt-2 text-sm text-[#9A3B2B]">Not saved. Check the database setup and try again.</p> : null}
        </div>
        <div className="flex gap-2.5">
          <a href="/about" target="_blank" rel="noreferrer" className="inline-flex items-center rounded-lg border border-gold bg-ivory px-3.5 py-2 text-[13px] font-medium text-gold-deep">
            Preview on site
          </a>
          <SaveButton label="Save" className="inline-flex items-center rounded-lg bg-gold px-4 py-2 text-[13px] font-medium text-ivory hover:bg-gold-deep" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:items-start">
        <div className="flex flex-col gap-4">
          <section className={card}>
            <h2 className="font-display text-[22px] font-normal">Introduction</h2>
            <label className={label}>
              Headline
              <input name="headline" defaultValue={content.about_headline} required className={input} />
            </label>
            <label className={label}>
              Role line
              <input name="role" defaultValue={content.about_role} className={input} />
            </label>
            <label className={label}>
              Bio paragraph 1
              <textarea name="bio_1" defaultValue={content.about_bio_1} className={area} />
            </label>
            <label className={label}>
              Bio paragraph 2
              <textarea name="bio_2" defaultValue={content.about_bio_2} className={area} />
            </label>
            <label className={label}>
              Bio paragraph 3 (optional)
              <textarea name="bio_3" defaultValue={content.about_bio_3} className={area} />
            </label>
          </section>

          <section className={card}>
            <h2 className="font-display text-[22px] font-normal">How I think about product management</h2>
            {principles.map((item, i) => (
              <label key={item.title} className={label}>
                {item.title}
                <textarea name={`principle_${i}`} defaultValue={item.description} className={area} />
              </label>
            ))}
          </section>

          <section className={card}>
            <h2 className="font-display text-[22px] font-normal">Where I add value</h2>
            {expertise.map((item, i) => (
              <div key={i} className="flex flex-col gap-2 border-t border-[rgba(28,24,19,0.36)] pt-4 first:border-t-0 first:pt-0">
                <label className={label}>
                  Area {i + 1} title
                  <input name={`area_title_${i}`} defaultValue={item.title} className={input} />
                </label>
                <label className={label}>
                  Description
                  <textarea name={`area_description_${i}`} defaultValue={item.description} className={area} />
                </label>
              </div>
            ))}
          </section>
        </div>

        <aside className={`${card} md:sticky md:top-6`}>
          <h2 className="font-display text-[22px] font-normal">Preview</h2>
          <p className="font-display text-[26px] leading-[1.2]">{content.about_headline}</p>
          <p className="text-[12px] text-charcoal">{content.about_role}</p>
          <p className="border-t border-[rgba(28,24,19,0.36)] pt-3 text-[12px] leading-[1.5] text-charcoal">
            Each principle and value area appears on the About page in the order shown here.
          </p>
        </aside>
      </div>
    </form>
  );
}
