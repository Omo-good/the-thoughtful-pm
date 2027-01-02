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
  { href: "/admin/insights", label: "Insights" },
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

/** Sidebar links: the current section in gold, the rest in a readable muted ivory. */
export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Back office sections" className="flex flex-col gap-0.5">
      {navItems.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center rounded-md px-3 py-2.5 text-sm transition-colors ${active ? "font-medium text-gold" : "text-[#CDBFA6] hover:text-ivory"}`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
