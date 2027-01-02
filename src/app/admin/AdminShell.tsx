"use client";

import { useState } from "react";
import { AdminNav } from "./AdminNav";

type Props = {
  children: React.ReactNode;
  signOutAction: (formData: FormData) => Promise<void>;
};

/** Desktop: 232px charcoal sidebar. Phone: a bordered top bar with Menu, which opens the full list of sections. */
export function AdminShell({ children, signOutAction }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ivory text-charcoal md:grid md:grid-cols-[232px_minmax(0,1fr)] print:block print:bg-white">
      <header className="flex h-14 items-center justify-between border-b border-[rgba(28,24,19,0.36)] px-5 md:hidden print:hidden">
        <p className="font-display text-[20px] leading-none">The Thoughtful PM</p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="admin-menu"
          className="text-[13px] text-charcoal"
        >
          Menu
        </button>
      </header>

      {open ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-[rgba(28,24,19,0.4)]" />
          <aside
            id="admin-menu"
            aria-label="Back office navigation"
            className="absolute inset-y-0 left-0 flex w-64 flex-col gap-1 bg-charcoal px-4 py-5 text-ivory"
          >
            <div className="mb-7 flex items-center justify-between">
              <p className="font-display text-[22px] leading-tight">The Thoughtful PM</p>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex h-10 w-10 items-center justify-center">
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
                </svg>
              </button>
            </div>
            <div onClick={() => setOpen(false)}>
              <AdminNav variant="menu" />
            </div>
            <form action={signOutAction} className="mt-auto">
              <button type="submit" className="flex h-11 w-full items-center px-3 text-left text-[15px] text-ivory">
                Sign out
              </button>
            </form>
          </aside>
        </div>
      ) : null}

      <aside aria-label="Back office navigation" className="hidden flex-col gap-0.5 bg-charcoal px-4 py-7 text-ivory md:flex print:hidden">
        <p className="mb-6 px-3 font-display text-[24px] leading-tight">The Thoughtful PM</p>
        <AdminNav />
        <form action={signOutAction} className="mt-auto">
          <button type="submit" className="flex w-full items-center px-3 py-2 text-left text-[14px] text-[rgba(248,244,236,0.72)] hover:text-ivory">
            Sign out
          </button>
        </form>
      </aside>

      <main className="flex min-w-0 flex-col gap-4 px-5 pb-10 pt-6 md:gap-[18px] md:px-10 md:py-[34px] print:p-0">{children}</main>
    </div>
  );
}
