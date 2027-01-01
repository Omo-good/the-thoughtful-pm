"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/data/site-config";
import { CopyrightYear } from "@/components/layout/CopyrightYear";
import { SocialLinks } from "@/components/ui/SocialLinks";

const footerLinks = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/insights", label: "Insights" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
];

function LightFooter() {
  return (
    <footer className="mt-24 border-t border-[rgba(28,24,19,0.36)] bg-ivory text-[14px] text-charcoal">
      <div className="mx-auto max-w-7xl px-5 pt-10 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-[20px] leading-[1.2] md:text-[22px]">{siteConfig.brandName}</p>
            <p className="mt-2">Building products with curiosity, clarity &amp; care.</p>
            {siteConfig.email ? (
              <p className="mt-2">
                <a href={`mailto:${siteConfig.email}`} className="text-charcoal hover:underline">
                  {siteConfig.email}
                </a>
              </p>
            ) : null}
          </div>
          <nav aria-label="Footer" className="order-3 mt-5 flex flex-wrap gap-x-4 gap-y-3 md:order-none md:mt-0 md:gap-x-9">
            {footerLinks.map((item) => (
              <Link key={item.href} href={item.href} className="text-charcoal hover:underline">
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="order-2 mt-5 text-gold-deep md:order-none md:mt-0">
            <SocialLinks className="gap-5" />
          </div>
        </div>
        <p className="mt-4 pb-6 text-[12px] md:mt-8 md:text-[13px]">
          © <CopyrightYear /> {siteConfig.professionalName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

/** Homepage and About: charcoal band, as on the approved boards. */
function DarkFooter() {
  return (
    <footer className="mt-16 bg-charcoal px-5 pb-10 pt-10 text-[14px] text-ivory sm:px-8 md:mt-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between md:gap-9">
          <div>
            <p className="font-display text-[20px] leading-[1.2] md:text-[22px]">{siteConfig.brandName}</p>
            <p className="mt-2">{siteConfig.tagline}</p>
            {siteConfig.email ? (
              <p className="mt-2">
                <a href={`mailto:${siteConfig.email}`} className="text-ivory hover:underline">
                  {siteConfig.email}
                </a>
              </p>
            ) : null}
          </div>
          <nav aria-label="Footer" className="order-3 mt-5 flex flex-wrap gap-x-4 gap-y-3 md:order-none md:mt-0 md:gap-x-9">
            {footerLinks.map((item) => (
              <Link key={item.href} href={item.href} className="text-ivory hover:underline">
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="order-2 mt-5 text-gold [&_a]:text-gold [&_a:hover]:text-ivory md:order-none md:mt-0">
            <SocialLinks className="gap-5" />
          </div>
        </div>
        <p className="mt-6 text-[12px] md:mt-8 md:text-[13px]">
          © <CopyrightYear /> {siteConfig.professionalName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export function SiteFooter() {
  const pathname = usePathname();
  return pathname === "/" || pathname === "/about" ? <DarkFooter /> : <LightFooter />;
}
