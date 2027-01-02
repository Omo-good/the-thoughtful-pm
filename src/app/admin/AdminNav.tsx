"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Sections from the approved back-office boards, in board order. */
export const navItems = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/proposals", label: "Proposals" },
  { href: "/admin/clients", label: "Clients" },
  { href: "/admin/engagements", label: "Engagements" },
  { href: "/admin/invoices", label: "Invoices" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/receipts", label: "Receipts" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/insights", label: "Insights" },
  { href: "/admin/about", label: "About" },
  { href: "/admin/pages", label: "Pages" },
  { href: "/admin/settings", label: "Site settings" },
];

export function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

/** The section name shown at the top of the phone layout. */
export function sectionTitle(pathname: string) {
  const match = navItems.filter((item) => isActive(pathname, item.href)).sort((a, b) => b.href.length - a.href.length)[0];
  return match?.label ?? "Back office";
}

/** The sidebar and the phone menu share these links. The phone menu uses the taller rows from its board. */
export function AdminNav({ variant = "side" }: { variant?: "side" | "menu" }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Back office sections" className="flex flex-col gap-0.5">
      {navItems.map((item) => {
        const active = isActive(pathname, item.href);
        const base =
          variant === "menu"
            ? "flex h-11 items-center border-l-2 px-3 text-[15px]"
            : "flex items-center border-l-2 px-3 py-2 text-[14px]";
        const state = active
          ? variant === "menu"
            ? "border-gold bg-charcoal text-ivory"
            : "border-gold bg-[rgba(154,107,47,0.14)] text-ivory"
          : "border-transparent text-[rgba(248,244,236,0.72)] hover:text-ivory";
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`${base} ${state}`}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
