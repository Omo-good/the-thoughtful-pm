import { requireToken } from "@/lib/admin";
import { getLinkedInUrl, getSiteContent } from "@/lib/site-content";
import { savePages } from "../content-actions";
import { SaveButton } from "../SaveButton";

const input = "w-full border border-[rgba(28,24,19,0.36)] bg-ivory px-3 py-2.5 text-[14px] text-charcoal rounded-lg";
const card = "flex flex-col gap-4 rounded-[10px] border border-[rgba(28,24,19,0.36)] bg-ivory p-5 md:p-[22px]";
const label = "flex flex-col gap-1.5 text-[13px] font-medium text-charcoal";

export default async function PagesAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireToken();
  const { saved, error } = await searchParams;
  const content = await getSiteContent();
  const linkedin = await getLinkedInUrl();

  return (
    <form action={savePages} className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-[11px] font-semibold text-gold-deep">Site</span>
          <h1 className="mt-1.5 font-display text-[40px] font-normal leading-[1.1]">Pages and text</h1>
          {saved && !error ? <p className="mt-2 text-sm text-gold-deep">Saved.</p> : null}
          {error === "save" ? <p className="mt-2 text-sm text-[#9A3B2B]">Not saved. Check the database setup and try again.</p> : null}
        </div>
        <SaveButton label="Save" className="inline-flex items-center self-start rounded-lg bg-gold px-4 py-2 text-[13px] font-medium text-ivory hover:bg-gold-deep md:self-auto" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className={card}>
          <h2 className="font-display text-[22px] font-normal">Privacy policy</h2>
          <label className={label}>
            Last updated
            <input name="privacy_updated" defaultValue={content.privacy_updated} required className={input} />
          </label>
        </section>

        <section className={card}>
          <h2 className="font-display text-[22px] font-normal">Footer</h2>
          <label className={label}>
            Tagline
            <input name="footer_tagline" defaultValue={content.footer_tagline} className={input} />
          </label>
          <label className={label}>
            Copyright line (after the year)
            <input name="footer_copyright" defaultValue={content.footer_copyright} className={input} />
          </label>
        </section>

        <section className={card}>
          <h2 className="font-display text-[22px] font-normal">Social links</h2>
          <label className={label}>
            LinkedIn URL
            <input name="linkedin_url" type="url" defaultValue={linkedin} className={input} />
          </label>
          <label className={label}>
            Instagram URL
            <input name="instagram_url" type="url" defaultValue={content.instagram_url} className={input} />
          </label>
        </section>
      </div>
    </form>
  );
}
