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
    n: "01",
    title: "PRD & Requirements Sprint",
    mobile: "Turn product ideas and business requirements into structured documentation that gives design and development teams the clarity they need to build with confidence.",
    desktop: "Turn product ideas and business requirements into structured documentation that gives design and development teams the clarity they need to build with confidence.",
  },
  {
    n: "02",
    title: "MVP Planning",
    mobile: "Define your first release with clarity. Identify your target users, prioritise essential features and establish a focused product scope before investing in development.",
    desktop: "Define your first release with clarity. Identify your target users, prioritise essential features and establish a focused product scope before investing in development.",
  },
  {
    n: "03",
    title: "Product Discovery",
    mobile: "Uncover the problems worth solving, understand user needs and evaluate opportunities before committing resources to building a solution.",
    desktop: "Uncover the problems worth solving, understand user needs and evaluate opportunities before committing resources to building a solution.",
  },
];

const kicker = "text-[11px] font-medium uppercase tracking-[0.34em] text-gold";
const link = "text-sm text-gold underline underline-offset-8";

function WorkTile({ project, className, textClass, nameClass }: { project: Project; className: string; textClass: string; nameClass: string }) {
  return (
    <Link href={`/work/${project.slug}`} className={`relative flex flex-col justify-end overflow-hidden p-8 md:p-10 ${className} ${project.cover ? "text-ivory" : textClass}`}>
      {project.cover ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={project.cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute inset-0 bg-gradient-to-t from-[#1C1813]/85 via-[#1C1813]/30 to-transparent" />
        </>
      ) : null}
      <span className="relative z-10 mb-3.5 text-[11px] uppercase tracking-[0.3em] opacity-80">{project.tag}</span>
      <span className={`relative z-10 font-display leading-none ${nameClass}`}>{project.name}</span>
      <span className="relative z-10 mt-3.5 max-w-[520px] text-[15px] leading-[1.6] opacity-90">{project.tagline}</span>
      <span className="relative z-10 mt-5 text-[13px] underline underline-offset-[6px]">Read the case study →</span>
    </Link>
  );
}

export default async function HomePage() {
  const { home: portrait } = await getPortraits();
  const projects = await getProjects();
  // Selected work: projects marked Featured in the back office, in display order; the first published projects if none are marked.
  const featuredProjects = projects.filter((p) => p.featured);
  const picks = (featuredProjects.length > 0 ? featuredProjects : projects).slice(0, 3);
  const [bigPick, ...smallPicks] = picks;
  const { showInsights, openToProjects } = await getHomeFlags();
  const latestInsights = showInsights ? (await getInsightList()).slice(0, 3) : [];
  return (
    <main id="main" className="flex-1 bg-ivory text-charcoal">
      {/* Hero */}
      <section className="flex flex-col gap-8 px-6 pt-16 md:gap-10 md:px-[110px] md:pt-[110px]">
        <span className={kicker}>
          <span className="md:hidden">Product Strategy · Discovery · Requirements</span>
          <span className="hidden md:inline">Product Management</span>
        </span>
        <h1 className="font-display text-[clamp(2.75rem,8vw,8.25rem)] font-normal leading-[0.98] tracking-[-0.02em]">
          Great products don&apos;t happen by accident.{" "}
          <em className="text-gold">They&apos;re built with intention.</em>
        </h1>
        <div className="grid gap-10 md:mt-5 md:grid-cols-[5fr_4fr] md:items-end md:gap-20">
          <p className="text-lg leading-[1.75] text-[#4A4034] md:text-xl">
            I work with founders and growing businesses to clarify product opportunities, determine what to build, and translate ideas into actionable product plans and development-ready requirements.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row md:justify-end md:gap-6">
            <Link href="/contact" className="inline-flex h-14 items-center justify-center bg-gold px-10 text-[15px] font-medium text-ivory hover:bg-gold-deep md:h-[60px]">
              Work With Me
            </Link>
            <Link href="/work" className="inline-flex h-14 items-center justify-center px-10 text-[15px] shadow-[inset_0_0_0_1px_rgba(212,162,76,0.6)] hover:bg-sand md:h-[60px]">
              Explore My Work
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
          <span className={kicker}>About</span>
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
      <section className="mx-6 mt-20 border-t border-sand md:mx-[110px] md:mt-40">
        <div className="flex items-baseline justify-between pb-8 pt-10 md:pb-10 md:pt-12">
          <div className="flex flex-col gap-3">
            <span className={`${kicker} md:hidden`}>Services</span>
            <h2 className="font-display text-[clamp(2rem,4.5vw,3.75rem)] font-normal">
              <span className="md:hidden">What I can help with</span>
              <span className="hidden md:inline">Services</span>
            </h2>
          </div>
          <Link href="/services" className={`${link} hidden sm:inline`}>All services</Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {services.map((s) => (
            <div key={s.n} className="flex flex-col gap-3 bg-panel p-8 md:min-h-[300px] md:gap-[18px] md:p-12">
              <span className={kicker}>{s.n}</span>
              <span className="font-display text-[26px] leading-[1.15] md:text-[32px]">{s.title}</span>
              <span className="text-base leading-[1.7] text-[#4A4034] md:text-base">
                <span className="md:hidden">{s.mobile}</span>
                <span className="hidden md:inline">{s.desktop}</span>
              </span>
            </div>
          ))}
        </div>
        <Link href="/services" className={`${link} mt-8 inline-block sm:hidden`}>All services</Link>
      </section>

      {/* Selected work */}
      <section className="mx-6 mt-20 md:mx-[110px] md:mt-40">
        <div className="flex flex-col gap-4 pb-8 sm:flex-row sm:items-end sm:justify-between md:pb-9">
          <div className="flex flex-col gap-4">
            <span className={kicker}>Selected work</span>
            <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] font-normal leading-[1.05]">Products I&apos;ve shaped</h2>
          </div>
          <Link href="/work" className={link}>All work</Link>
        </div>
        {bigPick ? (
          <div className="grid gap-7 md:grid-cols-[7fr_5fr] md:gap-7">
            <WorkTile
              project={bigPick}
              className="min-h-[360px] bg-[linear-gradient(160deg,#E8D9BE_0%,#B8935A_100%)] md:h-[700px]"
              textClass="text-charcoal"
              nameClass="text-5xl md:text-[64px]"
            />
            {smallPicks.length > 0 ? (
              <div className="grid gap-7">
                {smallPicks.slice(0, 2).map((project, i) => (
                  <WorkTile
                    key={project.slug}
                    project={project}
                    className={`min-h-[300px] md:h-[336px] ${i === 0 ? "bg-[#2B2116]" : "bg-[linear-gradient(160deg,#EFE6D4,#DCC9A6)]"}`}
                    textClass={i === 0 ? "text-ivory" : "text-charcoal"}
                    nameClass="text-[40px]"
                  />
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </section>

      {/* Latest insights: hidden when switched off in the back office, or when nothing is published */}
      {latestInsights.length > 0 ? (
        <section className="mx-6 mt-20 md:mx-[110px] md:mt-40">
          <div className="flex flex-col gap-4 pb-8 sm:flex-row sm:items-end sm:justify-between md:pb-9">
            <div className="flex flex-col gap-4">
              <span className={kicker}>Insights</span>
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
      <section className="mx-6 mt-20 flex flex-col items-start gap-10 bg-gold px-8 py-16 text-ivory md:mx-[110px] md:mt-40 md:flex-col md:items-start md:gap-5 md:px-[100px] md:py-28">
        {openToProjects ? <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-ivory/80">Open to new projects</span> : null}
        <h2 className="font-display text-[clamp(2.75rem,6vw,4.75rem)] font-normal leading-[1.05]">Have an idea worth building?</h2>
        <p className="hidden max-w-[560px] text-lg leading-[1.6] md:block">Tell me what you&apos;re working on and we can explore whether I can help.</p>
        <Link href="/contact" className="inline-flex h-14 shrink-0 items-center bg-ivory px-10 text-[15px] font-medium text-charcoal hover:bg-sand md:h-16 md:px-11">
          Work With Me
        </Link>
      </section>
    </main>
  );
}
