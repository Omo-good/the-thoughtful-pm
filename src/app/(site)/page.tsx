import type { Metadata } from "next";
import Link from "next/link";
import { FileText, Layers, Search } from "lucide-react";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/data/site-config";
import { getHomeFlags, getPortraits, getProjects } from "@/lib/back-office";
import { getInsightList } from "@/lib/insights-source";
import { ArticleCard } from "@/components/insights/ArticleCard";
import { FeaturedWork } from "@/components/homepage/FeaturedWork";

// Back-office switches and new articles appear within five minutes, without a redeploy.
export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "The Thoughtful PM | Goodness — Product Manager & Consultant",
  description: siteConfig.description,
  path: "/",
});

// Copy and layout from the approved Home board.
const services = [
  {
    title: "PRD & Requirements Sprint",
    text: "Turn product ideas and business requirements into structured documentation that gives design and development teams the clarity they need to build with confidence.",
    icon: FileText,
  },
  {
    title: "MVP Planning",
    text: "Define your first release with clarity. Identify your target users, prioritise essential features and establish a focused product scope before investing in development.",
    icon: Layers,
  },
  {
    title: "Product Discovery",
    text: "Uncover the problems worth solving, understand user needs and evaluate opportunities before committing resources to building a solution.",
    icon: Search,
  },
];

const link = "text-sm text-gold underline underline-offset-8";

export default async function HomePage() {
  const { home: portrait } = await getPortraits();
  const projects = await getProjects();
  // Selected work: projects marked Featured in the back office, in display order; the first published projects if none are marked.
  const featuredProjects = projects.filter((p) => p.featured);
  const picks = (featuredProjects.length > 0 ? featuredProjects : projects).slice(0, 3);
  const { showInsights } = await getHomeFlags();
  const latestInsights = showInsights ? (await getInsightList()).slice(0, 3) : [];
  return (
    <main id="main" className="flex-1 bg-ivory text-charcoal">
      {/* Hero: headline and intro on the left, the photo on the right */}
      <section className="grid gap-12 px-6 pt-16 md:grid-cols-[1.2fr_1fr] md:gap-16 md:px-[110px] md:pt-[90px]">
        <div className="flex flex-col gap-8">
          <h1 className="font-display text-[clamp(2.75rem,6vw,5.5rem)] font-normal leading-[1.02] tracking-[-0.01em]">
            Great products don&apos;t happen by accident.{" "}
            <em className="text-gold">They&apos;re built with intention.</em>
          </h1>
          <p className="max-w-[560px] text-lg leading-[1.75] text-[#4A4034] md:text-xl">
            I work with founders and growing businesses to clarify product opportunities, determine what to build, and translate ideas into actionable product plans and development-ready requirements.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/contact" className="inline-flex h-14 items-center justify-center bg-gold px-10 text-[15px] font-medium text-ivory hover:bg-gold-deep md:h-[60px]">
              Work With Me
            </Link>
            <Link href="/work" className="inline-flex h-14 items-center justify-center border border-[rgba(28,24,19,0.36)] px-8 text-[15px] text-charcoal hover:border-gold md:h-[60px]">
              Explore my work
            </Link>
          </div>
        </div>
        {portrait ? (
          <div className="relative min-h-[420px] overflow-hidden md:min-h-[560px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={portrait.src} alt={portrait.alt} className="h-full w-full object-cover object-[50%_18%]" />
          </div>
        ) : (
          // Shown until a portrait is uploaded in Site settings (at least 1600 × 2000 px).
          <div className="flex min-h-[420px] items-end justify-end md:min-h-[560px]">
            <p className="text-xs text-[#4A4034]">[Your photo: upload in the back office]</p>
          </div>
        )}
      </section>

      {/* Intro */}
      <section className="mx-6 mt-20 grid gap-8 border-t border-[rgba(28,24,19,0.18)] pt-16 md:mx-[110px] md:mt-32 md:grid-cols-[4fr_6fr_2fr] md:gap-16 md:pt-20">
        <h2 className="font-display text-[34px] font-normal leading-[1.12] md:text-[44px] md:leading-[1.1]">Products are built by people, for people.</h2>
        <div className="flex flex-col gap-4 md:gap-5">
          <p className="text-base leading-[1.7] text-charcoal md:text-[18px] md:leading-[1.75]">
            I believe good Product Management starts with understanding people and the problems they face. It means asking the right questions, challenging assumptions, making informed decisions and working with teams to turn meaningful problems into products that deliver value.
          </p>
          <p className="text-base leading-[1.7] text-charcoal md:text-[18px] md:leading-[1.75]">
            At The Thoughtful PM, I bring structure, curiosity and strategic thinking to every stage of product development.
          </p>
        </div>
        <div className="md:justify-self-end">
          <Link href="/about" className={link}>More about me</Link>
        </div>
      </section>

      {/* Services */}
      <section className="mx-6 mt-20 md:mx-[110px] md:mt-32">
        <div className="flex items-baseline justify-between gap-6 pb-8 md:pb-10">
          <h2 className="font-display text-[clamp(2rem,4.5vw,3.5rem)] font-normal">What I can help with</h2>
          <Link href="/services" className={`${link} hidden md:inline-block`}>All services</Link>
        </div>
        <ul className="grid gap-6 md:grid-cols-3">
          {services.map((s) => (
            <li key={s.title} className="flex flex-col gap-5 border border-[rgba(28,24,19,0.36)] bg-ivory p-8">
              <s.icon aria-hidden="true" className="h-7 w-7 text-gold" strokeWidth={1.5} />
              <span className="font-display text-[26px] leading-[1.15]">{s.title}</span>
              <span className="text-[15px] leading-[1.7] text-[#4A4034]">{s.text}</span>
              <Link href="/services" className={`${link} mt-auto self-start`}>Explore service</Link>
            </li>
          ))}
        </ul>
        <Link href="/services" className={`${link} mt-8 inline-block md:hidden`}>All services</Link>
      </section>

      {/* Selected work */}
      <section className="mx-6 mt-20 md:mx-[110px] md:mt-32">
        <div className="flex flex-col gap-4 pb-8 sm:flex-row sm:items-end sm:justify-between md:pb-10">
          <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] font-normal leading-[1.05]">Products I&apos;ve shaped</h2>
          <Link href="/work" className={`${link} hidden sm:inline-block`}>All work</Link>
        </div>
        <FeaturedWork picks={picks} />
        <Link href="/work" className={`${link} mt-8 inline-block sm:hidden`}>All work</Link>
      </section>

      {/* Latest insights: hidden when switched off in the back office, or when nothing is published */}
      {latestInsights.length > 0 ? (
        <section className="mx-6 mt-20 md:mx-[110px] md:mt-32">
          <div className="flex flex-col gap-4 pb-8 sm:flex-row sm:items-end sm:justify-between md:pb-10">
            <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] font-normal leading-[1.05]">Latest writing</h2>
            <Link href="/insights" className={link}>All insights</Link>
          </div>
          <div className="grid gap-7 md:grid-cols-3">
            {latestInsights.map((article) => (
              <ArticleCard key={article.slug} article={article} as="h3" />
            ))}
          </div>
        </section>
      ) : null}

      {/* Call to action */}
      <section className="mx-6 mt-20 flex flex-col items-start gap-8 border border-[rgba(28,24,19,0.36)] p-8 md:mx-[110px] md:mt-32 md:flex-row md:items-center md:justify-between md:gap-16 md:p-[60px]">
        <div className="flex min-w-0 flex-col gap-5 md:flex-1">
          <h2 className="font-display text-[32px] font-normal leading-[1.15] md:text-[52px] md:leading-[1.1]">Have an idea worth building?</h2>
          <p className="max-w-[640px] text-base leading-[1.6] text-[#4A4034] md:text-lg">Tell me what you&apos;re working on, and we&apos;ll see where I can help.</p>
        </div>
        <Link href="/contact" className="inline-flex h-14 shrink-0 items-center justify-center bg-gold px-10 text-[15px] font-medium text-ivory hover:bg-gold-deep md:h-16">
          Work With Me
        </Link>
      </section>
    </main>
  );
}
