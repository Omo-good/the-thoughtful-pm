import Link from "next/link";
import { notFound } from "next/navigation";
import { asBools, requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { saveService } from "../../actions";
import { SaveButton } from "../../SaveButton";
import { ServiceItems } from "../../ServiceItems";

type Service = {
  slug: string; name: string; short_name: string; target_customer: string; problem: string;
  deliverables: string[] | null; how_it_works: string | null; icon_key: string | null;
  price_ngn: string | null; price_usd: string | null;
  fee_basis: string | null; payment_arrangement: string | null; accepting?: boolean;
  show_price?: boolean; show_on_home?: boolean; sort_order: number; visible: boolean;
};

const card = "flex flex-col gap-[18px] bg-white p-7";
const label = "flex flex-col gap-2 text-[13px] font-medium";
const input = "w-full border border-[rgba(28,24,19,0.2)] bg-[#FAF7F0] px-3.5 py-2.5 text-sm font-normal text-charcoal";
const kicker = "text-[11px] font-medium uppercase tracking-[0.3em] text-gold";
const help = "text-xs font-normal text-[#5C5244]";

const stroke = (active: boolean) => (active ? "#9a6b2f" : "#1c1813");
const icons: { key: string; name: string; svg: () => React.ReactNode }[] = [
  { key: "document", name: "Document", svg: () => (<><rect x="8" y="6" width="24" height="28" rx="2" /><path d="M14 14h12M14 20h12M14 26h7" /></>) },
  { key: "target", name: "Target", svg: () => (<><circle cx="20" cy="20" r="12" /><circle cx="20" cy="20" r="5" /></>) },
  { key: "search", name: "Search", svg: () => (<><circle cx="18" cy="18" r="9" /><path d="M25 25l8 8" /></>) },
  { key: "people", name: "People", svg: () => (<><circle cx="15" cy="15" r="5" /><circle cx="27" cy="16" r="4" /><path d="M6 32c1-6 5-9 9-9s8 3 9 9M24 27c3 0 7 2 8 6" /></>) },
  { key: "mentor", name: "Mentor", svg: () => (<><path d="M6 14l14-6 14 6-14 6z" /><path d="M12 17v7c0 2 4 4 8 4s8-2 8-4v-7" /></>) },
];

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

export default async function EditService({ params }: { params: Promise<{ slug: string }> }) {
  await requireToken();
  const { slug } = await params;
  const rows = await query<Service>("SELECT *, deliverables_json AS deliverables FROM services WHERE slug = ?", [slug]);
  const s = asBools(rows[0], ["visible", "accepting", "show_price", "show_on_home"]) as Service | undefined;
  if (!s) notFound();

  const selectedIcon = s.icon_key ?? "document";

  return (
    <form action={saveService} className="flex flex-col gap-7">
      <input type="hidden" name="slug" value={s.slug} />

      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <Link href="/admin/services" className="text-xs text-[#5C5244] underline underline-offset-4">
            ← Services
          </Link>
          <span className={`${kicker} mt-2 block`}>Services</span>
          <h1 className="mt-2 font-display text-[44px] font-normal leading-tight">Edit service</h1>
        </div>
        <div className="flex gap-3">
          <Link href="/services" className="inline-flex h-11 items-center border border-gold px-[22px] text-sm font-medium text-[#7a5219]">
            Preview on site
          </Link>
          <SaveButton label="Save" className="inline-flex h-11 items-center bg-gold px-[22px] text-sm font-medium text-ivory hover:bg-gold-deep" />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className={card}>
          <label className={label}>
            Service name
            <input name="name" defaultValue={s.name} required className={input} />
          </label>

          <div className="flex flex-col gap-2 text-[13px] font-medium">
            Icon
            <div className="flex flex-wrap gap-2.5">
              {icons.map((icon) => {
                const active = icon.key === selectedIcon;
                return (
                  <label key={icon.key} className="cursor-pointer">
                    <input type="radio" name="icon_key" value={icon.key} defaultChecked={active} className="peer sr-only" />
                    <span className="flex w-[84px] flex-col items-center gap-1.5 rounded-lg border border-[rgba(28,24,19,0.36)] py-2.5 text-[11px] peer-checked:border-gold">
                      <svg width="28" height="28" viewBox="0 0 40 40" fill="none" stroke={stroke(active)} strokeWidth="1.4">
                        {icon.svg()}
                      </svg>
                      {icon.name}
                    </span>
                  </label>
                );
              })}
            </div>
            <span className={help}>Choose one. Shown on the service card and at the top of its details. Services without one show the default.</span>
          </div>

          <label className={label}>
            Short description
            <textarea name="short_name" defaultValue={s.short_name} rows={2} required className={input} />
          </label>
          <label className={label}>
            Problem this service solves
            <textarea name="problem" defaultValue={s.problem} rows={3} required className={input} />
          </label>
          <label className={label}>
            Who it is for
            <textarea name="target_customer" defaultValue={s.target_customer} rows={3} required className={input} />
          </label>
          <ServiceItems initial={s.deliverables ?? []} />
          <label className={label}>
            How it works
            <textarea name="how_it_works" defaultValue={s.how_it_works ?? ""} rows={5} className={input} />
            <span className={help}>Paragraphs are separated by a blank line.</span>
          </label>
        </div>

        <div className="flex flex-col gap-6">
          <div className={card}>
            <h2 className="font-display text-2xl font-normal">Fee and payment</h2>
            <label className={label}>
              Price (NGN)
              <input name="price_ngn" defaultValue={s.price_ngn ?? ""} placeholder="e.g. ₦100,000 or ₦100,000 - ₦600,000" className={input} />
            </label>
            <label className={label}>
              Price (USD)
              <input name="price_usd" defaultValue={s.price_usd ?? ""} placeholder="e.g. $100 or $100 - $600" className={input} />
            </label>
            <label className={label}>
              Fee basis
              <input name="fee_basis" defaultValue={s.fee_basis ?? ""} className={input} />
            </label>
            <label className={label}>
              Payment arrangement
              <input name="payment_arrangement" defaultValue={s.payment_arrangement ?? ""} className={input} />
            </label>
            <Toggle name="show_price" label="Show price on site" checked={s.show_price !== false} />
          </div>

          <div className={card}>
            <h2 className="font-display text-2xl font-normal">Website</h2>
            <Toggle name="show_on_home" label="Show on homepage" checked={s.show_on_home !== false} />
            <Toggle name="visible" label="Show on services page" checked={s.visible} />
            <label className="flex items-center justify-between gap-4 text-[13px] font-medium">
              Accepting proposals
              <select name="accepting" defaultValue={s.accepting === false ? "paused" : "open"} className="border border-gold bg-ivory px-3 py-1 text-xs font-medium text-[#7a5219]">
                <option value="open">Open</option>
                <option value="paused">Paused</option>
              </select>
            </label>
            <label className={label}>
              Order in list
              <input name="sort_order" type="number" defaultValue={s.sort_order} className={input} />
            </label>
            <p className={help}>The homepage shows three services. Paused services stay on the site but do not accept new proposals.</p>
          </div>
        </div>
      </div>
    </form>
  );
}
