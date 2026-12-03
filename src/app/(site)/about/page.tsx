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

const kicker = "text-[11px] font-medium uppercase tracking-[0.34em] text-gold";

const expertise = [
  {
    title: "Product Strategy & Direction",
    description: "Connecting business goals, product opportunities and direction.",
  },
  {
    title: "Product Discovery & Research",
    description: "Understanding users, identifying problems and evaluating opportunities.",
  },
  {
    title: "MVP Definition & Planning",
    description: "Defining product scope, release priorities and what to build first.",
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

export default async function AboutPage() {
  const { about: portrait, aboutSecond } = await getPortraits();
  return (
    <main id="main" className="flex-1 bg-ivory text-charcoal">
      <JsonLd data={personJsonLd} />

      {/* Portrait with the gold block offset behind it. Replace the placeholder with the approved portrait (at least 1600 × 2000 px). */}
      <section className="flex flex-col gap-10 px-6 pt-16 md:mx-[110px] md:mt-[90px] md:gap-14 md:px-0 md:pt-0">
        <div className="grid gap-10 md:grid-cols-[5fr_7fr] md:gap-[90px]">
        <AboutPhotos portrait={portrait} second={aboutSecond} />
        <div className="flex flex-col gap-8">
          <span className={kicker}>About</span>
          <h1 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] font-normal leading-[1.08]">
            I bring clarity to ideas, structure to complexity, and intention to product decisions.
          </h1>
          <p className="text-lg leading-[1.75] text-[#4A4034] md:text-xl">
            Hi, I&apos;m Goodness, a Product Manager passionate about shaping ideas into products that solve meaningful problems.
          </p>
          <p className="text-lg leading-[1.75] text-[#4A4034] md:text-xl">
            I believe great product work begins with understanding people, asking the right questions and identifying the problems worth solving. But good thinking must also translate into action.
          </p>
          <p className="text-lg leading-[1.75] text-[#4A4034] md:text-xl">
            My approach brings together product strategy, discovery and execution. I work to understand business goals and user needs, explore opportunities, define product direction and translate decisions into clear requirements and actionable plans.
          </p>
        </div>
        </div>

        {/* Closing paragraph: sits under the text column so it lines up with the introduction above. */}
        <div className="md:grid md:grid-cols-[5fr_7fr] md:gap-[90px]">
          <div aria-hidden="true" className="hidden md:block" />
          <p className="max-w-[62ch] text-lg leading-[1.75] text-[#4A4034] md:text-xl">
            Whether I&apos;m helping shape a product idea, defining an MVP or working with a team to move a product forward, my focus remains the same: bringing clarity to the process and helping teams build with purpose.
          </p>
        </div>
      </section>

      <section className="mt-20 px-6 md:mt-[150px] md:px-[110px]">
        <div className="border-t border-[rgba(28,24,19,0.18)] pt-12 md:pt-16">
          <div className="flex flex-col gap-4">
            <span className={kicker}>Expertise</span>
            <h2 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-normal">Where I add the most value</h2>
          </div>
          <ol className="mt-10 grid gap-x-16 md:grid-cols-2">
            {expertise.map((item, index) => (
              <li key={item.title} className="flex items-baseline gap-6 border-b border-[rgba(28,24,19,0.14)] py-5">
                <span className="w-7 font-display text-base text-gold">{String(index + 1).padStart(2, "0")}</span>
                <span className="flex flex-col gap-2">
                  <span className="text-lg">{item.title}</span>
                  <span className="text-base leading-[1.6] text-[#4A4034]">{item.description}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-6 mt-20 flex flex-col items-start gap-8 bg-gold px-8 py-16 text-ivory md:mx-[110px] md:mt-[150px] md:flex-row md:items-center md:justify-between md:px-[90px] md:py-[110px]">
        <h2 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] font-normal leading-[1.05]">Let&apos;s build something meaningful.</h2>
        <Link href="/contact" className="inline-flex h-14 shrink-0 items-center bg-ivory px-10 text-[15px] font-medium text-charcoal hover:bg-sand md:h-[60px]">
          Work With Me
        </Link>
      </section>
    </main>
  );
}
