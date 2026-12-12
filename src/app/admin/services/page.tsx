import Link from "next/link";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { createService } from "../actions";

type Row = { slug: string; name: string; short_name: string; price_ngn: string; price_usd: string; price_unit: string | null; visible: boolean };

const kicker = "text-[11px] font-medium uppercase tracking-[0.3em] text-gold";
const action = "ml-3.5 text-[13px] text-gold underline underline-offset-4";

const errors: Record<string, string> = {
  missing: "Add a service name.",
  taken: "A service with this web address already exists. Choose a different one.",
  failed: "The service could not be created. Try again.",
};

export default async function AdminServices({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireToken();
  const { saved, error } = await searchParams;
  const rows = (
    await query<Omit<Row, "visible"> & { visible: number }>(
      "SELECT slug, name, short_name, price_ngn, price_usd, price_unit, visible FROM services ORDER BY sort_order ASC",
    )
  ).map((r) => ({ ...r, visible: Boolean(r.visible) }));

  return (
    <>
      <div>
        <span className={kicker}>Offer</span>
        <h1 className="mt-2 font-display text-[44px] font-normal leading-tight">Services</h1>
      </div>
      <form action={createService} className="flex flex-col gap-3 bg-white p-6 md:flex-row md:items-end">
        <label className="flex flex-1 flex-col gap-2 text-[13px] font-medium">
          Service name
          <input name="name" required maxLength={120} className="border border-[rgba(28,24,19,0.2)] bg-[#FAF7F0] px-3.5 py-2.5 text-sm font-normal" />
        </label>
        <label className="flex flex-1 flex-col gap-2 text-[13px] font-medium">
          Web address (optional)
          <input name="slug" maxLength={80} placeholder="e.g. product-audit" className="border border-[rgba(28,24,19,0.2)] bg-[#FAF7F0] px-3.5 py-2.5 text-sm font-normal" />
        </label>
        <button type="submit" className="h-11 bg-gold px-6 text-sm font-medium text-ivory hover:bg-gold-deep">
          New service
        </button>
      </form>
      {error ? <p className="text-sm text-[#9A3B2F]">{errors[error] ?? "Something went wrong."}</p> : null}
      {saved ? <p className="text-sm text-teal">Saved {saved}.</p> : null}

      <div className="overflow-x-auto bg-white">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              {["Service", "Price", "Visibility", ""].map((h) => (
                <th key={h} className="bg-[#FAF7F0] px-[18px] py-4 text-left text-[11px] font-medium uppercase tracking-[0.22em] text-gold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.slug} className="border-t border-[rgba(28,24,19,0.1)]">
                <td className="px-[18px] py-4 align-middle font-medium">
                  {String(index + 1).padStart(2, "0")} · {row.name}
                </td>
                <td className="px-[18px] py-4 align-middle text-xs text-[#5C5244]">
                  {row.price_ngn} / {row.price_usd}
                  {row.price_unit ? ` ${row.price_unit}` : ""}
                </td>
                <td className="px-[18px] py-4 align-middle">
                  <span
                    className={`inline-flex h-6 items-center px-2.5 text-[11px] font-semibold tracking-[0.04em] ${
                      row.visible ? "bg-sand text-[#2B2116]" : "bg-panel text-[#5C5244] shadow-[inset_0_0_0_1px_rgba(154,107,47,0.5)]"
                    }`}
                  >
                    {row.visible ? "On page" : "Hidden"}
                  </span>
                </td>
                <td className="px-[18px] py-4 text-right align-middle">
                  <Link href={`/admin/services/${row.slug}`} className={action}>
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-[#5C5244]">
        Each service has its own section on the Services page and a &ldquo;Request this service&rdquo; link to the contact form. Hidden services do not appear on the site.
      </p>
    </>
  );
}
