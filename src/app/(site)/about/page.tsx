import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/metadata";
import { JsonLd } from "@/components/ui/JsonLd";
import { siteConfig, absoluteUrl } from "@/data/site-config";
import { getPortraits } from "@/lib/back-office";
import { AboutPhotos } from "./AboutPhotos";

export const metadata: Metadata = buildMetadata({
  title: "About",
  description:
    "About Goodness, The Thoughtful PM: a Product Manager and independent consultant on product strategy, discovery, requirements and delivery.",
  path: "/about",
});

const principles = [
  { title: "Curiosity", description: "Asking thoughtful questions and challenging assumptions before jumping to solutions." },
  { title: "Clarity", description: "Making complex problems easier to understand and act on." },
  { title: "People", description: "Keeping users, teams and business needs at the centre of product decisions." },
  { title: "Outcomes", description: "Focusing on meaningful progress and solving the right problems." },
];

const expertise = [
  {
    title: "Product Strategy & Direction",
    description: "Connecting business goals, product opportunities and direction.",
  },
  {
    title: "Product Discovery & Research",
    description: "Understanding users, identifying problems and exploring opportunities.",
  },
  {
    title: "MVP Definition & Planning",
    description: "Defining product scope, priorities and what to build first.",
  },
  {
    title: "Product Requirements & Documentation",
    description: "Translating product decisions into clear, actionable requirements.",
  },
  {
    title: "Prioritisation & Roadmapping",
    description: "Making informed trade-offs and establishing product priorities.",
  },
  {
    title: "Product Delivery & Collaboration",
    description: "Working across teams and coordinating progress towards product outcomes.",
  },
];

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteConfig.professionalName,
  jobTitle: siteConfig.professionalTitle,
  url: absoluteUrl("/about"),
};

/** A list row: a rule above each item, and the list closes with a rule below. */
const listClass = "mt-8 grid border-b border-[rgba(28,24,19,0.36)] md:mt-0 md:gap-x-10";

export default async function AboutPage() {
  const { about: portrait, aboutSecond } = await getPortraits();
  return (
    <main id="main" className="flex-1 bg-ivory text-charcoal">
      <JsonLd data={personJsonLd} />

      {/* Intro: text on the left, portrait on the right (desktop); text then portrait (mobile). */}
      <section className="grid gap-12 px-6 pb-9 pt-12 md:mx-[110px] md:grid-cols-[minmax(0,1fr)_520px] md:items-center md:gap-24 md:px-0 md:pb-[88px] md:pt-24">
        <div className="flex flex-col">
          <h1 className="font-display text-[44px] font-normal leading-[1.08] md:text-[84px] md:leading-[1.04]">
            I bring clarity to ideas, structure to complexity, and intention to product decisions.
          </h1>
          <p className="mt-6 text-base leading-[1.7] text-charcoal md:mt-9 md:text-[18px] md:leading-[1.75]">
            Hi, I&apos;m Goodness, a Product Manager passionate about shaping ideas into products that solve meaningful problems. I believe good product work starts with understanding people, asking the right questions and identifying problems worth solving, then turning those insights into action.
          </p>
          <p className="mt-4 text-base leading-[1.7] text-charcoal md:mt-5 md:text-[18px] md:leading-[1.75]">
            My approach combines product strategy, discovery and execution. I work to understand business goals and user needs, explore opportunities, define product direction, and translate decisions into clear requirements and actionable plans. Whether shaping an idea, defining an MVP or helping a team move a product forward, I focus on bringing clarity to the process and helping teams build with purpose.
          </p>
          <p className="mt-4 text-[14px] text-charcoal md:mt-6 md:text-[15px]">Founder · Product Manager · The Thoughtful PM</p>
        </div>
        <AboutPhotos portrait={portrait} second={aboutSecond} />
      </section>

      {/* How I think: heading beside the list on desktop, above it on mobile. */}
      <section className="border-t border-[rgba(28,24,19,0.36)] px-6 py-8 md:mx-[110px] md:grid md:grid-cols-[380px_minmax(0,1fr)] md:gap-14 md:px-0 md:py-16">
        <h2 className="font-display text-[32px] font-normal leading-[1.15] md:text-[44px] md:leading-[1.1]">
          How I think about product management
        </h2>
        <ul className={`${listClass} md:grid-cols-2`}>
          {principles.map((item) => (
            <li key={item.title} className="border-t border-[rgba(28,24,19,0.36)] py-5 md:py-7">
              <span className="block font-display text-[22px] leading-[1.2] md:mb-2.5 md:text-[28px]">{item.title}</span>
              <span className="block text-[15px] leading-[1.65] text-charcoal md:text-[16px] md:leading-[1.7]">{item.description}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Where I add value: same layout; three columns on desktop. */}
      <section className="px-6 pt-10 md:mx-[110px] md:grid md:grid-cols-[380px_minmax(0,1fr)] md:gap-14 md:border-t md:border-[rgba(28,24,19,0.36)] md:px-0 md:pt-16">
        <h2 className="font-display text-[32px] font-normal leading-[1.15] md:text-[44px] md:leading-[1.1]">
          Where I add value
        </h2>
        <ul className={`${listClass} md:grid-cols-3`}>
          {expertise.map((item) => (
            <li key={item.title} className="border-t border-[rgba(28,24,19,0.36)] py-5 md:py-7">
              <span className="block font-display text-[22px] leading-[1.2] md:mb-2.5 md:text-[28px]">{item.title}</span>
              <span className="block text-[15px] leading-[1.65] text-charcoal md:text-[16px] md:leading-[1.7]">{item.description}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Call to action: the same boxed panel as the homepage. */}
      <section className="mx-6 mt-20 flex flex-col items-start gap-8 border border-[rgba(28,24,19,0.36)] p-8 md:mx-[110px] md:mt-32 md:flex-row md:items-center md:justify-between md:gap-16 md:p-[60px]">
        <div className="flex flex-col gap-5">
          <h2 className="font-display text-[32px] font-normal leading-[1.15] md:text-[52px] md:leading-[1.1]">Have an idea worth building?</h2>
          <p className="max-w-[560px] text-base leading-[1.6] text-[#4A4034] md:text-lg">Tell me what you&apos;re working on and we can explore whether I can help.</p>
        </div>
        <Link href="/contact" className="inline-flex h-14 shrink-0 items-center justify-center bg-gold px-10 text-[15px] font-medium text-ivory hover:bg-gold-deep md:h-16">
          Work With Me
        </Link>
      </section>
    </main>
  );
}
