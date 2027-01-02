import Link from "next/link";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { createProject, setPublished } from "../actions";

type Row = {
  slug: string;
  name: string;
  tagline: string;
  category: string | null;
  role: string | null;
  platform: string | null;
  status: string;
  published: boolean;
  cover_url: string | null;
};

const kicker = "text-[11px] font-medium uppercase tracking-[0.3em] text-gold";
const action = "ml-3.5 text-[13px] text-gold underline underline-offset-4";

const errors: Record<string, string> = {
  missing: "Add a project name.",
  taken: "A project with this URL already exists. Choose a different URL.",
  failed: "The project could not be created. Try again.",
};

export default async function AdminProjects({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireToken();
  const { saved, error } = await searchParams;
  const rows = (
    await query<Omit<Row, "published"> & { published: number }>(
      "SELECT slug, name, tagline, category, role, platform, status, published, cover_url FROM projects ORDER BY sort_order ASC, name ASC",
    )
  ).map((r) => ({ ...r, published: Boolean(r.published) }));

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className={kicker}>Portfolio</span>
          <h1 className="mt-2 font-display text-[44px] font-normal leading-tight">Projects</h1>
        </div>
      </div>
      <form action={createProject} className="flex flex-col gap-4 bg-ivory p-6 md:flex-row md:items-end">
        <label className="flex flex-1 flex-col gap-2 text-[13px] font-medium">
          Project name
          <input name="name" required maxLength={120} className="border border-[rgba(28,24,19,0.36)] bg-ivory px-3.5 py-2.5 text-sm font-normal" />
        </label>
        <label className="flex flex-1 flex-col gap-2 text-[13px] font-medium">
          Web address (optional)
          <input name="slug" maxLength={80} placeholder="e.g. my-project" className="border border-[rgba(28,24,19,0.36)] bg-ivory px-3.5 py-2.5 text-sm font-normal" />
        </label>
        <button type="submit" className="h-11 bg-gold px-6 text-sm font-medium text-ivory hover:bg-gold-deep md:shrink-0">
          New project
        </button>
      </form>
      {error ? <p className="text-sm text-[#9A3B2F]">{errors[error] ?? "Something went wrong."}</p> : null}
      {saved ? <p className="text-sm text-teal">Saved {saved}.</p> : null}

      <div className="hidden overflow-x-auto bg-ivory md:block">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              {["Project", "My role", "Platform", "Status", "Cover", ""].map((h) => (
                <th key={h} className="bg-ivory px-[18px] py-4 text-left text-[11px] font-medium uppercase tracking-[0.22em] text-gold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.slug} className="border-t border-[rgba(28,24,19,0.1)]">
                <td className="px-[18px] py-4 align-middle">
                  <div className="font-medium">{row.name}</div>
                  <div className="text-xs text-[#5C5244]">
                    {[row.category, row.tagline].filter(Boolean).join(" · ")}
                  </div>
                </td>
                <td className="px-[18px] py-4 align-middle">{row.role ?? "—"}</td>
                <td className="px-[18px] py-4 align-middle">{row.platform ?? "—"}</td>
                <td className="px-[18px] py-4 align-middle">
                  <span
                    className={`inline-flex h-6 items-center px-2.5 text-[11px] font-semibold tracking-[0.04em] ${
                      row.published ? "bg-ivory text-charcoal" : "bg-ivory text-[#5C5244] shadow-[inset_0_0_0_1px_rgba(154,107,47,0.5)]"
                    }`}
                  >
                    {row.published ? "Live" : "Draft"}
                  </span>
                </td>
                <td className="px-[18px] py-4 align-middle text-xs text-[#5C5244]">{row.cover_url ? "Added" : "Cover needed"}</td>
                <td className="px-[18px] py-4 text-right align-middle">
                  <Link href={`/admin/projects/${row.slug}`} className={action}>
                    Edit
                  </Link>
                  <Link href={`/work/${row.slug}`} className={action}>
                    Preview
                  </Link>
                  <form action={setPublished} className="inline">
                    <input type="hidden" name="slug" value={row.slug} />
                    <input type="hidden" name="published" value={row.published ? "false" : "true"} />
                    <button type="submit" className={action}>
                      {row.published ? "Unpublish" : "Publish"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-4 md:hidden">
        {rows.map((row) => (
          <section key={row.slug} className="flex flex-col gap-2.5 bg-ivory p-[18px]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-medium">{row.name}</div>
                <div className="text-xs text-[#5C5244]">{[row.category, row.tagline].filter(Boolean).join(" · ")}</div>
              </div>
              <span
                className={`inline-flex h-6 shrink-0 items-center px-2.5 text-[11px] font-semibold tracking-[0.04em] ${
                  row.published ? "bg-ivory text-charcoal" : "bg-ivory text-[#5C5244] shadow-[inset_0_0_0_1px_rgba(154,107,47,0.5)]"
                }`}
              >
                {row.published ? "Live" : "Draft"}
              </span>
            </div>
            <div className="text-[13px] text-[#1c1813]">
              Role: {row.role ?? "—"} · Platform: {row.platform ?? "—"} · {row.cover_url ? "Added cover" : "Cover needed"}
            </div>
            <div>
              <Link href={`/admin/projects/${row.slug}`} className={action}>
                Edit
              </Link>
              <Link href={`/work/${row.slug}`} className={action}>
                Preview
              </Link>
              <form action={setPublished} className="inline">
                <input type="hidden" name="slug" value={row.slug} />
                <input type="hidden" name="published" value={row.published ? "false" : "true"} />
                <button type="submit" className={action}>
                  {row.published ? "Unpublish" : "Publish"}
                </button>
              </form>
            </div>
          </section>
        ))}
      </div>
      <p className="text-xs text-[#5C5244]">
        Only projects marked Live appear on the public site. Drafts are never shown to visitors. Each project&apos;s case study uses the fields in its editor.
      </p>
    </>
  );
}
