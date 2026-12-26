import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/data/site-config";
import { getHomeFlags, getPortraits, getProjects } from "@/lib/back-office";
import { getInsightList } from "@/lib/insights-source";
import { ArticleCard } from "@/components/insights/ArticleCard";

// Back-office switches and new articles appear within five minutes, without a redeploy.
export const revalidate = 300;
import type { Project } from "@/data/projects";

export const metadata: Metadata = buildMetadata({
  title: "The Thoughtful PM | Goodness — Product Manager & Consultant",
  description: siteConfig.description,
  path: "/",
});

// Copy from the approved homepage boards. Mobile and desktop wording differ, as on the boards.
const services = [
  {
    title: "PRD & Requirements Sprint",
    text: "Turn product ideas and business requirements into structured documentation that gives design and development teams the clarity they need to build with confidence.",
  },
  {
    title: "MVP Planning",
    text: "Define your first release with clarity. Identify your target users, prioritise essential features and establish a focused product scope before investing in development.",
  },
  {
    title: "Product Discovery",
    text: "Uncover the problems worth solving, understand user needs and evaluate opportunities before committing resources to building a solution.",
  },
];

const link = "text-sm text-gold underline underline-offset-8";

function WorkTile({ project }: { project: Project }) {
  return (
    <Link href={`/work/${project.slug}`} className="group flex flex-col gap-5">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-sand">
        {project.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={project.cover} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
        ) : null}
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-[11px] uppercase tracking-[0.3em] text-gold">{project.tag}</span>
        <span className="font-display text-[32px] leading-[1.1] text-charcoal">{project.name}</span>
        <span className="max-w-[520px] text-[15px] leading-[1.6] text-[#4A4034]">{project.tagline}</span>
        <span className="mt-1 text-sm text-gold underline underline-offset-[6px]">Read the case study</span>
      </div>
    </Link>
  );
}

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
      {/* Hero */}
      <section className="flex flex-col gap-8 px-6 pt-16 md:gap-10 md:px-[110px] md:pt-[110px]">
        <h1 className="font-display text-[clamp(2.75rem,8vw,8.25rem)] font-normal leading-[0.98] tracking-[-0.02em]">
          Great products don&apos;t happen by accident.{" "}
          <em className="text-gold">They&apos;re built with intention.</em>
        </h1>
        <div className="grid gap-10 md:mt-5 md:grid-cols-[5fr_4fr] md:items-end md:gap-20">
          <p className="text-lg leading-[1.75] text-[#4A4034] md:text-xl">
            I work with founders and growing businesses to clarify product opportunities, determine what to build, and translate ideas into actionable product plans and development-ready requirements.
          </p>
          <div className="flex flex-col items-start gap-5 md:items-end md:gap-6">
            <Link href="/contact" className="inline-flex h-14 w-full items-center justify-center bg-gold px-10 text-[15px] font-medium text-ivory hover:bg-gold-deep sm:w-auto md:h-[60px]">
              Work With Me
            </Link>
            <Link href="/work" className="text-sm text-gold underline underline-offset-8">
              Explore my work
            </Link>
          </div>
        </div>
      </section>

      {portrait ? (
        <section aria-label="Portrait" className="relative mx-6 mt-16 h-[420px] overflow-hidden md:mx-[110px] md:mt-[140px] md:h-[720px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={portrait.src} alt={portrait.alt} className="h-full w-full object-cover object-[50%_18%]" />
        </section>
      ) : (
        // Placeholder until a portrait is uploaded in Site settings (at least 1600 × 2000 px).
        <section
          aria-label="Portrait"
          className="mx-6 mt-16 flex h-[420px] items-end justify-between bg-[linear-gradient(120deg,#E8D9BE_0%,#DCC9A6_60%,#F8F4EC_100%)] p-8 md:mx-[110px] md:mt-[140px] md:h-[720px] md:p-12"
        >
          <span className="font-display text-xl italic text-[#4A4034] md:text-[26px]">
            Portrait · 1600 × 2000 px minimum
            <span className="mt-1 block font-sans text-xs not-italic md:text-xs">Add your photo, or a studio image at 2400 × 1350 px</span>
          </span>
          <span className="hidden text-[11px] font-medium uppercase tracking-[0.34em] text-charcoal md:block">Discovery · Strategy · Delivery</span>
        </section>
      )}

      {/* About */}
      <section className="mx-6 mt-20 grid gap-8 md:mx-[110px] md:mt-40 md:grid-cols-[4fr_8fr] md:gap-[100px]">
        <div className="flex flex-col gap-5 md:gap-[22px]">
          <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.75rem)] font-normal leading-[1.08]">Products are built by people, for people.</h2>
        </div>
        <div className="flex flex-col gap-7 md:gap-9">
          <p className="font-display text-2xl leading-[1.45] md:text-[30px] md:text-charcoal">
            I believe good Product Management starts with understanding people and the problems they face. It means asking the right questions, challenging assumptions, making informed decisions and working with teams to turn meaningful problems into products that deliver value.
          </p>
          <p className="font-display text-2xl leading-[1.45] md:text-[30px] md:text-charcoal">
            At The Thoughtful PM, I bring structure, curiosity and strategic thinking to every stage of product development.
          </p>
          <Link href="/about" className={`${link} self-start tracking-[0.06em] md:tracking-normal`}>More about me</Link>
        </div>
      </section>

      {/* Services */}
      <section className="mx-6 mt-20 md:mx-[110px] md:mt-40">
        <div className="flex items-baseline justify-between gap-6 pb-8 md:pb-10">
          <h2 className="font-display text-[clamp(2rem,4.5vw,3.75rem)] font-normal">What I can help with</h2>
          <Link href="/services" className={`${link} hidden sm:inline`}>All services</Link>
        </div>
        <ul className="flex flex-col">
          {services.map((s) => (
            <li key={s.title} className="grid gap-3 border-t border-[#DCCDB2] py-8 md:grid-cols-[5fr_7fr] md:gap-16 md:py-10">
              <span className="font-display text-[26px] leading-[1.15] md:text-[30px]">{s.title}</span>
              <span className="text-base leading-[1.7] text-[#4A4034]">{s.text}</span>
            </li>
          ))}
        </ul>
        <Link href="/services" className={`${link} inline-block sm:hidden`}>All services</Link>
      </section>

      {/* Selected work */}
      <section className="mx-6 mt-20 md:mx-[110px] md:mt-40">
        <div className="flex flex-col gap-4 pb-8 sm:flex-row sm:items-end sm:justify-between md:pb-10">
          <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] font-normal leading-[1.05]">Products I&apos;ve shaped</h2>
          <Link href="/work" className={link}>All work</Link>
        </div>
        {picks.length > 0 ? (
          <div className="grid gap-16 md:grid-cols-2 md:gap-x-12 md:gap-y-20">
            {picks.map((project) => (
              <WorkTile key={project.slug} project={project} />
            ))}
          </div>
        ) : null}
      </section>

      {/* Latest insights: hidden when switched off in the back office, or when nothing is published */}
      {latestInsights.length > 0 ? (
        <section className="mx-6 mt-20 md:mx-[110px] md:mt-40">
          <div className="flex flex-col gap-4 pb-8 sm:flex-row sm:items-end sm:justify-between md:pb-9">
            <div className="flex flex-col gap-4">
              <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] font-normal leading-[1.05]">Latest writing</h2>
            </div>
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
      <section className="mx-6 mt-20 flex flex-col items-start gap-8 border-t border-[#DCCDB2] pt-16 md:mx-[110px] md:mt-40 md:flex-row md:items-end md:justify-between md:gap-16 md:pt-20">
        <div className="flex flex-col gap-5">
          <h2 className="font-display text-[clamp(2.5rem,5.5vw,4.5rem)] font-normal leading-[1.05]">Have an idea worth building?</h2>
          <p className="hidden max-w-[560px] text-lg leading-[1.6] text-[#4A4034] md:block">Tell me what you&apos;re working on and we can explore whether I can help.</p>
        </div>
        <Link href="/contact" className="inline-flex h-14 w-full shrink-0 items-center justify-center bg-gold px-10 text-[15px] font-medium text-ivory hover:bg-gold-deep sm:w-auto md:h-16">
          Work With Me
        </Link>
      </section>
    </main>
  );
}
