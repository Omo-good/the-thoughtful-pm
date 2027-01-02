import Link from "next/link";
import { siteConfig } from "@/data/site-config";
import { CopyrightYear } from "@/components/layout/CopyrightYear";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { getLinkedInUrl, getSiteContent } from "@/lib/site-content";

const footerLinks = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/insights", label: "Insights" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
];

/** Charcoal band on every public page, as on the approved boards. */
async function DarkFooter() {
  const content = await getSiteContent();
  const linkedin = await getLinkedInUrl();
  return (
    <footer className="mt-16 bg-charcoal px-5 pb-10 pt-10 text-[14px] text-ivory sm:px-8 md:mt-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between md:gap-9">
          <div>
            <p className="font-display text-[20px] leading-[1.2] md:text-[22px]">{siteConfig.brandName}</p>
            <p className="mt-2">{content.footer_tagline}</p>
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
            <SocialLinks className="gap-5" linkedin={linkedin} instagram={content.instagram_url} />
          </div>
        </div>
        <p className="mt-6 text-[12px] md:mt-8 md:text-[13px]">
          © <CopyrightYear /> {content.footer_copyright}
        </p>
      </div>
    </footer>
  );
}

export async function SiteFooter() {
  return <DarkFooter />;
}
