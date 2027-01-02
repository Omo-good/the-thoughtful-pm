import Link from "next/link";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { createService } from "../actions";

type Row = {
  slug: string; name: string; price_ngn: string; price_usd: string; price_unit: string | null; visible: boolean;
  accepting: boolean; fee_basis: string | null; payment_arrangement: string | null; proposals: number;
};
type Stored = Omit<Row, "visible" | "accepting"> & { visible: number; accepting?: number };

const kicker = "text-[11px] font-medium uppercase tracking-[0.3em] text-gold";
const action = "ml-3.5 text-[13px] text-gold underline underline-offset-4";

const errors: Record<string, string> = {
  missing: "Add a service name.",
  taken: "A service with this web address already exists. Choose a different one.",
  failed: "The service could not be created. Try again.",
};

function AcceptingTag({ accepting }: { accepting: boolean }) {
  return (
    <span
      className={`inline-flex h-6 items-center px-2.5 text-[11px] font-semibold tracking-[0.04em] ${
        accepting ? "bg-sand text-[#2B2116]" : "bg-panel text-[#5C5244] shadow-[inset_0_0_0_1px_rgba(154,107,47,0.5)]"
      }`}
    >
      {accepting ? "Open" : "Paused"}
    </span>
  );
}

export default async function AdminServices({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireToken();
  const { saved, error } = await searchParams;
  // Until the 2027-01-03 service migration runs, the newer columns do not exist: fall back to the older fields.
  const rows: Row[] = await query<Stored>(
    `SELECT slug, name, price_ngn, price_usd, price_unit, visible, accepting, fee_basis, payment_arrangement,
            (SELECT COUNT(*) FROM proposals p WHERE p.service_name = services.name) AS proposals
     FROM services ORDER BY sort_order ASC`,
  )
    .catch(() =>
      query<Stored>(
        `SELECT slug, name, price_ngn, price_usd, price_unit, visible, NULL AS fee_basis, NULL AS payment_arrangement, 0 AS proposals
         FROM services ORDER BY sort_order ASC`,
      ),
    )
    .then((list) =>
      list.map((r) => ({
        ...r,
        visible: Boolean(r.visible),
        accepting: r.accepting === undefined ? true : Boolean(r.accepting),
      })),
    );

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

      <div className="hidden overflow-x-auto bg-white md:block">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              {["Service", "Fee basis", "Price", "Payment arrangement", "Accepting", "Proposals", ""].map((h, i) => (
                <th key={i} className="bg-[#FAF7F0] px-[18px] py-4 text-left text-[11px] font-medium uppercase tracking-[0.22em] text-gold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.slug} className="border-t border-[rgba(28,24,19,0.1)]">
                <td className="px-[18px] py-4 align-middle font-medium">
                  <Link href={`/admin/services/${row.slug}`} className="hover:text-gold-deep">
                    {row.name}
                  </Link>
                </td>
                <td className="px-[18px] py-4 align-middle">{row.fee_basis ?? "—"}</td>
                <td className="px-[18px] py-4 align-middle text-sm">
                  {[row.price_ngn, row.price_usd].filter((p) => p && p.trim()).join(" · ") || "—"}
                </td>
                <td className="px-[18px] py-4 align-middle text-xs text-[#5C5244]">{row.payment_arrangement ?? "—"}</td>
                <td className="px-[18px] py-4 align-middle">
                  <AcceptingTag accepting={row.accepting} />
                </td>
                <td className="px-[18px] py-4 align-middle">{row.proposals}</td>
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

      <div className="flex flex-col gap-4 md:hidden">
        {rows.map((row) => (
          <section key={row.slug} className="flex flex-col gap-2.5 bg-white p-[18px]">
            <div className="flex items-start justify-between gap-3">
              <Link href={`/admin/services/${row.slug}`} className="font-medium">
                {row.name}
              </Link>
              <AcceptingTag accepting={row.accepting} />
            </div>
            <div className="text-[13px]">{row.fee_basis ?? "—"}</div>
            <div>
              <Link href={`/admin/services/${row.slug}`} className={action}>
                Edit
              </Link>
            </div>
          </section>
        ))}
      </div>

      <p className="text-xs text-[#5C5244]">
        Paused services stay visible on the website but do not accept new proposals. Payment arrangements are read from each service&apos;s approved record and agreement.
      </p>
    </>
  );
}
