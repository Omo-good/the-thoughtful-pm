"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/enquiry-options", label: "Enquiry options" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/proposals", label: "Proposals" },
  { href: "/admin/clients", label: "Clients" },
  { href: "/admin/engagements", label: "Engagements" },
  { href: "/admin/invoices", label: "Invoices" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/receipts", label: "Receipts" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/insights", label: "Insights" },
  { href: "/admin/settings", label: "Site settings" },
];

/** Sidebar links with the current section highlighted in gold, as on the approved back-office boards. */
export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Back office sections" className="flex flex-col gap-1">
      {navItems.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-10 items-center border-l-2 px-2 py-2 text-xs leading-tight transition-colors md:px-3.5 md:text-sm ${
              active ? "border-gold bg-[#2B2116] text-ivory" : "border-transparent text-[#CDBFA6] hover:text-ivory"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
