"use client";

import { useState } from "react";
import { AdminNav } from "./AdminNav";

type Props = {
  children: React.ReactNode;
  signOutAction: (formData: FormData) => Promise<void>;
};

function SignOut({ action }: { action: (formData: FormData) => Promise<void> }) {
  return (
    <form action={action} className="mt-auto">
      <button type="submit" className="flex min-h-10 w-full items-center px-3.5 text-left text-sm text-[#CDBFA6] hover:text-ivory">
        Sign out
      </button>
    </form>
  );
}

/** Desktop: sidebar beside the page. Phone: a three-line button opens the same sections as a panel. */
export function AdminShell({ children, signOutAction }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ivory text-charcoal md:grid md:grid-cols-[240px_minmax(0,1fr)] print:block print:bg-white">
      <header className="sticky top-0 z-30 flex items-center justify-between bg-charcoal px-4 py-3 text-[#EFE6D4] md:hidden print:hidden">
        <p className="font-display text-[20px] leading-tight">
          The Thoughtful PM<span className="text-[#D2B98E]">.</span>
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="admin-menu"
          className="flex h-10 w-10 items-center justify-center"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        </button>
      </header>

      {open ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-black/40" />
          <aside
            id="admin-menu"
            aria-label="Back office navigation"
            className="absolute inset-y-0 left-0 flex w-64 flex-col gap-1 bg-charcoal px-4 py-6 text-[#EFE6D4]"
          >
            <div className="mb-6 flex items-center justify-between">
              <p className="font-display text-[22px] leading-tight">
                The Thoughtful PM<span className="text-[#D2B98E]">.</span>
              </p>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex h-10 w-10 items-center justify-center">
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
                </svg>
              </button>
            </div>
            <div onClick={() => setOpen(false)} className="flex flex-col gap-1">
              <AdminNav />
            </div>
            <SignOut action={signOutAction} />
          </aside>
        </div>
      ) : null}

      <aside aria-label="Back office navigation" className="hidden flex-col gap-1 bg-charcoal px-5 py-8 text-[#EFE6D4] md:flex print:hidden">
        <p className="mx-2.5 mb-10 font-display text-[24px] leading-tight">
          The Thoughtful PM<span className="text-[#D2B98E]">.</span>
        </p>
        <AdminNav />
        <SignOut action={signOutAction} />
      </aside>

      <main className="flex min-w-0 flex-col gap-7 px-4 py-6 md:px-14 md:py-11 print:p-0">{children}</main>
    </div>
  );
}
