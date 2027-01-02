import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { buildMetadata } from "@/lib/metadata";
import { getServices, getShowPrices } from "@/lib/back-office";
import { siteConfig, absoluteUrl } from "@/data/site-config";
import { JsonLd } from "@/components/ui/JsonLd";

// Back-office changes to services and prices appear within five minutes, without a redeploy.
export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "Services",
  description:
    "Product discovery, PRD and requirements sprints, product audits and fractional Product Management for founders, startups and growing businesses.",
  path: "/services",
});


// Icons from the approved Services boards, matched by service slug. Unknown services get the first icon.
const serviceIcons: Record<string, ReactNode> = {
  "prd-requirements-sprint": (
    <path d="M12 6h16v28H12zM16 14h8M16 20h8M16 26h5" />
  ),
  "product-discovery-mvp": (
    <>
      <circle cx="20" cy="20" r="12" />
      <circle cx="20" cy="20" r="5" />
    </>
  ),
  "product-audit": (
    <>
      <circle cx="18" cy="18" r="9" />
      <path d="M25 25l8 8" />
    </>
  ),
  "fractional-product-management": (
    <>
      <circle cx="15" cy="15" r="5" />
      <circle cx="27" cy="16" r="4" />
      <path d="M6 32c1-6 5-9 9-9s8 3 9 9M24 27c3 0 7 2 8 6" />
    </>
  ),
  "product-management-mentorship": (
    <>
      <path d="M6 14l14-6 14 6-14 6z" />
      <path d="M12 17v7c0 2 4 4 8 4s8-2 8-4v-7" />
    </>
  ),
};
const fallbackIcon = serviceIcons["prd-requirements-sprint"];

const howIWork = [
  { title: "Understand", text: "Learn about the business, users and challenges." },
  { title: "Define", text: "Establish the problem, objectives and priorities." },
  { title: "Plan", text: "Develop the approach, requirements and roadmap." },
  { title: "Execute", text: "Work collaboratively to move decisions into action." },
  { title: "Evaluate", text: "Review outcomes and identify what comes next." },
];

export default async function ServicesPage() {
  const services = await getServices();
  const showPrices = await getShowPrices();

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: siteConfig.brandName,
    provider: { "@type": "Person", name: siteConfig.professionalName, jobTitle: siteConfig.professionalTitle },
    url: absoluteUrl("/services"),
    areaServed: "Worldwide",
    serviceType: services.map((s) => s.name),
  };

  return (
    <main id="main" className="flex-1 bg-ivory text-charcoal">
      <JsonLd data={serviceJsonLd} />

      {/* Hero: headline on the left, introduction and the single action on the right. */}
      <section aria-labelledby="services-title" className="px-6 pt-16 md:grid md:grid-cols-[1.1fr_1fr] md:items-end md:gap-24 md:px-[110px] md:pt-24 md:pb-20">
        <h1 id="services-title" className="font-display text-[clamp(2.75rem,6vw,5.25rem)] font-normal leading-[1.02] tracking-[-0.01em]">
          Thoughtful support for products that matter.
        </h1>
        <div className="mt-10 md:mt-0">
          <p className="text-[16px] leading-[1.7] text-charcoal md:text-[19px]">
            From shaping ideas to improving existing products, I help founders and product teams make clearer decisions, build the right things and deliver with purpose.
          </p>
          <div className="mt-9 flex">
            <a href="#services" className="bg-gold px-6 py-4 text-[15px] text-ivory hover:bg-gold-deep">
              Explore the services
            </a>
          </div>
        </div>
      </section>

      {/* Service cards: three across, the rest beneath. */}
      <section id="services" className="scroll-mt-28 px-6 md:px-[110px]">
        <ol className="grid gap-6 md:grid-cols-3 md:gap-8">
          {services.map((service) => (
            <li key={service.slug} className="flex flex-col gap-5 rounded-[6px] border border-[rgba(28,24,19,0.36)] bg-ivory p-8 md:gap-[18px] md:p-9">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true" className="text-gold">
                {serviceIcons[service.slug] ?? fallbackIcon}
              </svg>
              <h2 className="font-display text-[28px] leading-[1.15] md:text-[32px]">{service.name}</h2>
              <p className="text-[16px] leading-[1.7] text-charcoal">{service.summary}</p>
              {showPrices ? (
                <p className="text-sm text-charcoal">
                  {service.price.ngn} · {service.price.usd}
                  {service.price.unit ? ` ${service.price.unit}` : ""}
                </p>
              ) : null}
              <Link
                href={`/contact?service=${encodeURIComponent(service.enquiryValue)}`}
                className="mt-auto self-start border-b border-gold pb-1 text-[15px] text-gold"
              >
                Explore service
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* How I work: five steps along one line. */}
      <section className="mt-24 px-6 md:mt-[120px] md:px-[110px]">
        <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.25rem)] font-normal leading-[1.1]">How I work</h2>
        <ol className="mt-10 grid gap-x-6 gap-y-8 md:mt-12 md:grid-cols-5">
          {howIWork.map((step) => (
            <li key={step.title} className="border-t border-[rgba(28,24,19,0.36)] pt-6">
              <span className="block font-display text-[26px] leading-[1.15] md:text-[28px]">{step.title}</span>
              <span className="mt-3 block text-[15px] leading-[1.65] text-charcoal md:text-[16px]">{step.text}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-24 flex flex-col gap-10 border-y border-[rgba(28,24,19,0.36)] px-6 py-16 md:mt-[120px] md:flex-row md:items-center md:justify-between md:gap-16 md:px-[110px] md:py-16">
        <div className="flex flex-col gap-4">
          <h2 className="max-w-[760px] font-display text-[clamp(2.5rem,5vw,3.25rem)] font-normal leading-[1.1]">Have something worth building?</h2>
          <p className="max-w-[640px] text-[16px] leading-[1.7] text-charcoal md:text-[18px]">
            Let&apos;s talk about your product, the challenges you&apos;re facing and how thoughtful product support can help.
          </p>
        </div>
        <Link href="/contact" className="inline-flex h-14 shrink-0 items-center self-start bg-gold px-8 text-[15px] text-ivory hover:bg-gold-deep md:self-auto">
          Let&apos;s work together
        </Link>
      </section>
    </main>
  );
}
