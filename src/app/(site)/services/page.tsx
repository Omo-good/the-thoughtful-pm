import type { Metadata } from "next";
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

      <section aria-labelledby="services-title" className="px-6 pt-16 md:px-[110px] md:pt-[90px]">
        <h1 id="services-title" className="mt-6 font-display text-[clamp(2.75rem,7vw,6.5rem)] font-normal leading-[1.04] tracking-[-0.01em]">
          Thoughtful support for products that matter.
        </h1>
        <p className="mt-10 max-w-[640px] text-lg leading-[1.7] text-[#4A4034] md:text-[19px]">
          From shaping ideas to improving existing products, I help founders and product teams make clearer decisions, build the right things and deliver with purpose.
        </p>
      </section>

      <section className="mt-16 px-6 md:mt-[110px] md:px-[110px]">
        <ol className="border-t border-[rgba(28,24,19,0.18)]">
          {services.map((service) => (
            <li
              key={service.slug}
              className="grid gap-6 border-b border-[rgba(28,24,19,0.18)] py-10 md:grid-cols-[4fr_8fr] md:gap-20 md:py-16"
            >
              <div className="flex flex-col gap-4">
                <h2 className="font-display text-[30px] leading-[1.12] md:text-[48px] md:leading-[1.08]">{service.name}</h2>
              </div>
              <div className="flex flex-col gap-6 md:gap-7">
                <p className="max-w-[620px] text-base leading-[1.7] text-[#4A4034] md:text-[19px]">{service.summary}</p>
                {showPrices ? (
                  <p className="text-sm text-charcoal">
                    {service.price.ngn} · {service.price.usd}
                    {service.price.unit ? ` ${service.price.unit}` : ""}
                  </p>
                ) : null}
                <Link
                  href={`/contact?service=${encodeURIComponent(service.enquiryValue)}`}
                  className="self-start text-sm text-gold underline underline-offset-8"
                >
                  Explore service
                </Link>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-6 mt-24 md:mx-[110px] md:mt-[150px]">
        <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] font-normal leading-[1.05]">How I work</h2>
        <ol className="mt-10 grid gap-x-12 gap-y-10 border-t border-[rgba(28,24,19,0.18)] pt-10 md:grid-cols-5">
          {howIWork.map((step) => (
            <li key={step.title} className="flex flex-col gap-3">
              <span className="font-display text-2xl">{step.title}</span>
              <span className="text-base leading-[1.6] text-[#4A4034]">{step.text}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-6 mt-24 flex flex-col gap-8 border-t border-[#DCCDB2] pt-16 md:mx-[110px] md:mt-[150px] md:flex-row md:items-center md:justify-between md:gap-15 md:px-[90px] md:py-[110px]">
        <div className="flex flex-col gap-5">
          <h2 className="max-w-[760px] font-display text-[clamp(2.5rem,5vw,4rem)] font-normal leading-[1.05]">Have something worth building?</h2>
          <p className="max-w-[560px] text-lg leading-[1.6] text-[#4A4034]">Let&apos;s talk about your product, the challenges you&apos;re facing and how thoughtful product support can help.</p>
        </div>
        <Link
          href="/contact"
          className="inline-flex h-14 shrink-0 items-center bg-gold px-10 text-[15px] font-medium text-ivory hover:bg-gold-deep md:h-[60px]"
        >
          Let&apos;s work together
        </Link>
      </section>
    </main>
  );
}
