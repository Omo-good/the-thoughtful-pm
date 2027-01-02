import Link from "next/link";
import { requireToken } from "@/lib/admin";
import { saveService } from "../../actions";
import { SaveButton } from "../../SaveButton";
import { ServiceItems } from "../../ServiceItems";
import { IconPicker } from "../../IconPicker";
import { listCustomIcons } from "@/lib/service-icons";

// Matches the New service board. Fields on the board only; prices and the icon are added on the Edit service page.
const card = "flex flex-col gap-[18px] bg-white p-7";
const label = "flex flex-col gap-2 text-[13px] font-medium";
const input = "w-full border border-[rgba(28,24,19,0.2)] bg-[#FAF7F0] px-3.5 py-2.5 text-sm font-normal text-charcoal";
const help = "text-xs font-normal text-[#5C5244]";
const ghost = "inline-flex h-11 items-center border border-gold px-[22px] text-sm font-medium text-[#7a5219]";
const solid = "inline-flex h-11 items-center bg-gold px-[22px] text-sm font-medium text-ivory hover:bg-gold-deep";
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

export default async function NewService({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireToken();
  const { error } = await searchParams;
  const customs = await listCustomIcons();

  return (
    <form action={saveService} className="flex flex-col gap-7">
      <input type="hidden" name="mode" value="new" />
      {error === "taken" ? <p className="text-sm text-[#9A3B2B]">A service with that name already exists. Change the name and try again.</p> : null}
      {error === "missing" ? <p className="text-sm text-[#9A3B2B]">Add a service name to continue.</p> : null}
      {error === "failed" ? <p className="text-sm text-[#9A3B2B]">The service could not be created. Try again.</p> : null}

      <div className="hidden items-end justify-between gap-4 md:flex">
        <div>
          <span className="block text-[11px] font-medium uppercase tracking-[0.3em] text-gold">Services</span>
          <h1 className="mt-2 font-display text-[44px] font-normal leading-tight">New service</h1>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/services" className={ghost}>Cancel</Link>
          <SaveButton label="Save" className={solid} />
        </div>
      </div>

      <div className="flex flex-col gap-6 md:hidden">
        <h1 className="font-display text-[32px] font-normal leading-tight">New service</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className={card}>
          <label className={label}>
            Service name
            <input name="name" required className={input} />
          </label>
          <IconPicker initialCustom={customs} defaultKey="document" canAdd />
          <label className={label}>
            Short description
            <textarea name="short_name" rows={2} className={input} />
          </label>
          <label className={label}>
            Problem this service solves
            <textarea name="problem" rows={3} className={input} />
          </label>
          <label className={label}>
            Who it is for
            <textarea name="target_customer" rows={3} className={input} />
          </label>
          <ServiceItems initial={[]} />
          <label className={label}>
            How it works
            <textarea name="how_it_works" rows={5} className={input} />
            <span className={help}>Paragraphs are separated by a blank line.</span>
          </label>
        </div>

        <div className="flex flex-col gap-6">
          <div className={card}>
            <h2 className="font-display text-2xl font-normal">Fee and payment</h2>
            <label className={label}>
              Price (NGN)
              <input name="price_ngn" placeholder="e.g. ₦100,000 or ₦100,000 - ₦600,000" className={input} />
            </label>
            <label className={label}>
              Price (USD)
              <input name="price_usd" placeholder="e.g. $100 or $100 - $600" className={input} />
            </label>
            <label className={label}>
              Fee basis
              <input name="fee_basis" placeholder="Choose a fee basis" className={input} />
            </label>
            <label className={label}>
              Payment arrangement
              <input name="payment_arrangement" placeholder="e.g. 60% initial, 40% after draft" className={input} />
            </label>
            <Toggle name="show_price" label="Show price on site" checked={false} />
          </div>

          <div className={card}>
            <h2 className="font-display text-2xl font-normal">Website</h2>
            <Toggle name="show_on_home" label="Show on homepage" checked={false} />
            <div className="flex items-center justify-between gap-4 text-[13px] font-medium">
              Accepting proposals
              <span className="rounded-full border border-[#7a5219] px-2 py-0.5 text-xs font-normal text-[#7a5219]">Open</span>
              <input type="hidden" name="accepting" value="open" />
            </div>
            <label className={label}>
              Order in list
              <input name="sort_order" type="number" defaultValue={6} className={input} />
            </label>
            <p className={help}>New services stay off the Services page until you show them from the Edit service page. The homepage shows three services.</p>
          </div>

          <div className="flex flex-col gap-2.5 md:hidden">
            <SaveButton label="Save" className={`${solid} w-full justify-center`} />
            <Link href="/admin/services" className={`${ghost} w-full justify-center`}>Cancel</Link>
          </div>
        </div>
      </div>
    </form>
  );
}
