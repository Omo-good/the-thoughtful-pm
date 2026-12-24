"use client";

/** Opens the browser print dialog, where the owner saves the page as a PDF. */
export function PrintButton({ label = "Print or save as PDF" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex h-9 items-center border border-gold px-4 text-[13px] font-medium text-gold-deep hover:bg-[#F4ECDD] print:hidden">
      {label}
    </button>
  );
}
