"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AdminNav, isActive, sectionTitle } from "./AdminNav";

type Props = {
  children: React.ReactNode;
  signOutAction: (formData: FormData) => Promise<void>;
};

/* The four phone tabs from the dashboard board. More opens the full list of sections. */
const tabs = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/proposals", label: "Proposals" },
  { href: "/admin/invoices", label: "Invoices" },
];

function SignOut({ action }: { action: (formData: FormData) => Promise<void> }) {
  return (
    <form action={action} className="mt-auto">
      <button type="submit" className="flex min-h-10 w-full items-center rounded-md px-3 py-2.5 text-left text-sm text-[#CDBFA6] hover:text-ivory">
        Sign out
      </button>
    </form>
  );
}

/** Desktop: sidebar beside the page. Phone: section title with a menu button, and tabs along the bottom, as on the board. */
export function AdminShell({ children, signOutAction }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const title = sectionTitle(pathname);

  return (
    <div className="min-h-screen bg-ivory text-charcoal md:grid md:grid-cols-[232px_minmax(0,1fr)] print:block print:bg-white">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between bg-ivory px-5 md:hidden print:hidden">
        <p className="font-display text-[26px] leading-none">{title}</p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="admin-menu"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(28,24,19,0.36)]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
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
              <p className="px-3 font-display text-[22px] leading-tight">The Thoughtful PM</p>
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

      <aside aria-label="Back office navigation" className="hidden flex-col gap-1 bg-charcoal px-4 py-7 text-[#EFE6D4] md:flex print:hidden">
        <p className="mx-3 mb-9 font-display text-[24px] leading-tight">The Thoughtful PM</p>
        <AdminNav />
        <SignOut action={signOutAction} />
      </aside>

      <main className="flex min-w-0 flex-col gap-7 px-5 pb-28 pt-2 md:px-11 md:py-9 print:p-0">{children}</main>

      <nav aria-label="Back office tabs" className="fixed inset-x-0 bottom-0 z-30 flex justify-around bg-charcoal px-2 pb-6 pt-3 text-[11px] md:hidden print:hidden">
        {tabs.map((tab) => {
          const active = isActive(pathname, tab.href);
          return (
            <Link key={tab.href} href={tab.href} aria-current={active ? "page" : undefined} className={active ? "font-medium text-gold" : "text-[#CDBFA6]"}>
              {tab.label}
            </Link>
          );
        })}
        <button type="button" onClick={() => setOpen(true)} className="text-[#CDBFA6]">
          More
        </button>
      </nav>
    </div>
  );
}
