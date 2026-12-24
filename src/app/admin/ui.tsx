import Link from "next/link";

export const kicker = "text-[11px] font-medium uppercase tracking-[0.3em] text-gold";
export const card = "flex flex-col gap-3 bg-white p-6";
export const button = "inline-flex h-9 items-center bg-gold px-4 text-[13px] font-medium text-ivory hover:bg-gold-deep";
export const ghostButton = "inline-flex h-9 items-center border border-gold px-4 text-[13px] font-medium text-gold-deep hover:bg-[#F4ECDD]";
export const field = "border border-[#DCCDB2] bg-ivory px-3 py-2 text-sm";
export const label = "text-[11px] uppercase tracking-[0.2em] text-[#5C5244]";
export const muted = "text-sm text-[#5C5244]";
export const table = "w-full border-collapse text-left text-sm";
export const th = "border-b border-[#DCCDB2] px-3 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#5C5244]";
export const td = "border-b border-[#EFE6D6] px-3 py-3 align-top";

/** One style for every status, with the text label, so colour is never the only signal. */
export function Badge({ children, tone = "gold" }: { children: React.ReactNode; tone?: "gold" | "terra" | "green" | "muted" }) {
  const tones = {
    gold: "border-gold text-gold-deep",
    terra: "border-[#9C4A34] text-[#8A3B2E]",
    green: "border-[#2F5B3A] text-[#2F5B3A]",
    muted: "border-[#A89C88] text-[#5C5244]",
  };
  return <span className={`inline-block whitespace-nowrap border px-2 py-0.5 text-[12px] ${tones[tone]}`}>{children}</span>;
}

/** Success and error notices, shown as a single line above the page content. */
export function Notice({ saved, error }: { saved?: string; error?: string }) {
  if (error) return <p className="border-l-2 border-[#9C4A34] bg-white px-4 py-2 text-sm text-[#8A3B2E]">{error}</p>;
  if (saved) return <p className="border-l-2 border-gold bg-white px-4 py-2 text-sm text-gold-deep">Saved.</p>;
  return null;
}

export function Empty({ children, href, action }: { children: React.ReactNode; href?: string; action?: string }) {
  return (
    <div className="bg-white p-8 text-sm text-[#5C5244]">
      <p>{children}</p>
      {href && action ? (
        <Link href={href} className="mt-3 inline-block text-gold underline underline-offset-4">
          {action}
        </Link>
      ) : null}
    </div>
  );
}

export function PageHead({ kickerText, title, children }: { kickerText: string; title: string; children?: React.ReactNode }) {
  return (
    <div>
      <span className={kicker}>{kickerText}</span>
      <h1 className="mt-2 font-display text-[40px] font-normal leading-tight md:text-[44px]">{title}</h1>
      {children ? <div className="mt-2">{children}</div> : null}
    </div>
  );
}
