import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { createEnquiryOption } from "../actions";

type Row = { id: number; name: string; visible: number };

const kicker = "text-[11px] font-medium uppercase tracking-[0.3em] text-gold";

const errors: Record<string, string> = {
  missing: "Add a name for the option.",
  taken: "This option already exists.",
  failed: "The option could not be added. Try again.",
};

export default async function AdminEnquiryOptions({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireToken();
  const { saved, error } = await searchParams;
  const rows = await query<Row>("SELECT id, name, visible FROM enquiry_options ORDER BY sort_order ASC, id ASC");

  return (
    <>
      <div>
        <span className={kicker}>Contact form</span>
        <h1 className="mt-2 font-display text-[44px] font-normal leading-tight">Enquiry options</h1>
        <p className="mt-3 max-w-[640px] text-sm text-[#4A4034]">
          These are the non-service choices in the contact form, such as partnership or speaking enquiries. Services are managed under Services.
        </p>
      </div>
      <form action={createEnquiryOption} className="flex flex-col gap-3 bg-white p-6 md:flex-row md:items-end">
        <label className="flex flex-1 flex-col gap-2 text-[13px] font-medium">
          Option name
          <input name="name" required maxLength={120} className="border border-[rgba(28,24,19,0.2)] bg-[#FAF7F0] px-3.5 py-2.5 text-sm font-normal" />
        </label>
        <button type="submit" className="h-11 bg-gold px-6 text-sm font-medium text-ivory hover:bg-gold-deep">
          Add option
        </button>
      </form>
      {error ? <p className="text-sm text-[#9A3B2F]">{errors[error] ?? "Something went wrong."}</p> : null}
      {saved ? <p className="text-sm text-teal">Option added.</p> : null}

      <ul className="bg-white">
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between border-b border-[rgba(28,24,19,0.1)] px-[18px] py-4 text-sm">
            <span>{row.name}</span>
            <span className="text-[#4A4034]">{row.visible ? "Shown on the form" : "Hidden"}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
