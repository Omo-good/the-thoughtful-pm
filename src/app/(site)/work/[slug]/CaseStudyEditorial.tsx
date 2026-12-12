import Link from "next/link";
import type { Project } from "@/data/projects";
import { ScreenStrip } from "./ScreenStrip";

const label = "text-[11px] font-medium uppercase tracking-[0.3em] text-gold";
const body = "text-[19px] leading-[1.85] text-[#2B2116]";
const display = "font-display font-normal leading-[1.1]";

// Case study layout: a full-width hero with the project name set large, a facts strip,
// numbered sections, and a dark band for challenges.
export function CaseStudyEditorial({ project }: { project: Project; next?: Project | null }) {
  const decisions = project.decisions ?? [];
  const userFields = [
    ["Who", project.users?.who],
    ["Objective", project.users?.objective],
    ["Measure", project.users?.measure],
  ].filter((field): field is [string, string] => Boolean(field[1]));
  const heroSrc = project.hero?.src ?? (project.cover || null);
  const facts = [
    project.status ? { label: "Status", value: project.status } : null,
    project.platform ? { label: "Platform", value: project.platform } : null,
    project.role ? { label: "My role", value: project.role } : null,
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact));
  const hasScreens = project.screenshots.length > 0;

  return (
    <main id="main" className="flex-1 overflow-x-clip bg-ivory text-charcoal">
      <div className="px-6 pt-10 md:px-[110px] md:pt-[50px]">
        <Link href="/work" className="text-sm text-gold underline underline-offset-8">
          ← All work
        </Link>
      </div>

      <header className={`relative mt-8 flex flex-col overflow-hidden bg-sand md:h-[880px] md:flex-row md:items-end ${heroSrc ? "" : "h-[560px]"}`}>
        {heroSrc ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={heroSrc} alt={project.hero?.alt ?? ""} className="block aspect-[16/9] w-full object-cover object-top md:absolute md:inset-0 md:aspect-auto md:h-full md:object-cover" />
            <span className="hidden md:absolute md:inset-0 md:block bg-gradient-to-t from-[#1C1813]/85 via-[#1C1813]/30 to-transparent" />
          </>
        ) : (
          <span className="absolute left-6 top-6 text-[11px] uppercase tracking-[0.2em] text-[#4A4034] md:left-6">Hero image · 2400 × 1350 px minimum</span>
        )}
        <div className={`relative z-10 px-6 pb-16 pt-8 md:px-[110px] md:pb-24 md:pt-0 ${heroSrc ? "bg-charcoal text-ivory md:bg-transparent" : "text-charcoal"}`}>
          <p className="inline-block bg-ivory px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal">
            {project.tag}
          </p>
          <h1 className={`mt-6 font-display text-[clamp(4rem,12vw,10.5rem)] font-normal leading-[0.92] tracking-[-0.03em] ${heroSrc ? "text-ivory" : ""}`}>
            {project.name}
          </h1>
        </div>
      </header>

      {facts.length > 0 || project.productUrl || project.storeUrl ? (
        <section className="grid grid-cols-1 border-b border-[rgba(28,24,19,0.14)] bg-white md:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label} className="border-b border-[rgba(28,24,19,0.14)] px-6 py-10 md:border-b-0 md:border-r md:px-10 md:py-11">
              <p className={label}>{fact.label}</p>
              <p className="mt-3 text-[16px] leading-[1.6] text-[#4A4034]">{fact.value}</p>
            </div>
          ))}
          {project.productUrl || project.storeUrl ? (
            <div className="flex flex-wrap items-start gap-3 px-6 py-10 md:px-10 md:py-11">
              {project.productUrl ? (
                <a href={project.productUrl} target="_blank" rel="noopener noreferrer" className="border border-gold px-5 py-3 text-sm font-medium text-gold hover:bg-gold hover:text-ivory">
                  Visit the product ↗
                </a>
              ) : null}
              {project.storeUrl ? (
                <a href={project.storeUrl} target="_blank" rel="noopener noreferrer" className="bg-gold px-5 py-3 text-sm font-medium text-ivory hover:bg-gold-deep">
                  Download the app ↗
                </a>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}

      {project.tagline ? (
        <section className="px-6 pt-24 md:px-[110px] md:pt-36">
          <p className={`${display} max-w-[1100px] text-[clamp(1.9rem,3.6vw,3.25rem)] italic text-[#4A4034]`}>{project.tagline}</p>
        </section>
      ) : null}

      {project.problem ? (
        <section id="problem" className="scroll-mt-24 px-6 pt-24 md:px-[110px] md:pt-36">
          <p className={label}>01 · The problem</p>
          <p className={`${body} mt-8 max-w-[760px]`}>{project.problem}</p>
        </section>
      ) : null}

      {userFields.length > 0 ? (
        <section id="users" className="scroll-mt-24 px-6 pt-24 md:px-[110px] md:pt-36">
          <p className={label}>02 · Users and goals</p>
          <dl className="mt-10 grid gap-7 md:grid-cols-3">
            {userFields.map(([text, value]) => (
              <div key={text} className="flex min-h-[260px] flex-col gap-5 bg-[#EFE6D4] p-8 md:p-10">
                <dt className={label}>{text}</dt>
                <dd className={`${display} text-[28px]`}>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {project.myRole || project.roleImage ? (
        <section id="role" className="scroll-mt-24 px-6 pt-24 md:px-[110px] md:pt-36">
          <div className={`grid gap-16 ${project.roleImage ? "md:grid-cols-2" : ""}`}>
            <div className="flex flex-col gap-8">
              <p className={label}>03 · My role</p>
              {project.myRole ? <p className={body}>{project.myRole}</p> : null}
            </div>
            {project.roleImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={project.roleImage.src} alt={project.roleImage.alt} className="block h-auto w-full" />
            ) : null}
          </div>
        </section>
      ) : null}

      {decisions.length > 0 ? (
        <section id="decisions" className="scroll-mt-24 px-6 pt-24 md:px-[110px] md:pt-36">
          <p className={label}>04 · Key decisions</p>
          <ol className="mt-10 grid gap-7 md:grid-cols-3">
            {decisions.map((decision, i) => (
              <li key={`${i}-${decision.title}`} className="flex flex-col gap-4 border-t-2 border-gold pt-8">
                <span className="font-display text-[40px] italic text-gold">{String(i + 1).padStart(2, "0")}</span>
                <h3 className={`${display} text-[30px] leading-[1.2]`}>{decision.title}</h3>
                {decision.why ? <p className="text-[16px] leading-[1.75] text-[#4A4034]">{decision.why}</p> : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {project.challenges ? (
        <section id="lessons" className="mt-24 scroll-mt-24 bg-[#2B2116] px-6 py-24 text-ivory md:mt-36 md:px-[110px] md:py-36">
          <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#D4A24C]">05 · Challenges and lessons</p>
          <p className={`${display} mt-8 max-w-[1100px] text-[clamp(1.75rem,3.2vw,3rem)] leading-[1.3]`}>{project.challenges}</p>
        </section>
      ) : null}

      {project.outcome ? (
        <section id="outcome" className="scroll-mt-24 px-6 pt-24 md:px-[110px] md:pt-36">
          <p className={label}>06 · Outcome</p>
          <p className="mt-8 font-display text-[clamp(2.25rem,5vw,4.5rem)] italic leading-[1.1] text-gold-deep">{project.outcome}</p>
        </section>
      ) : null}

      {hasScreens ? (
        <section id="screens" className="scroll-mt-24 pt-24 md:pt-36">
          <div className="px-6 md:px-[110px]">
            <p className={label}>Product screens</p>
          </div>
          <div className="mt-10 px-6 md:px-[110px]">
            <ScreenStrip shots={project.screenshots} />
          </div>
        </section>
      ) : null}

      <section className="mx-6 mb-20 mt-24 flex flex-col gap-8 bg-gold px-8 py-16 text-ivory md:mx-[110px] md:mt-36 md:flex-row md:items-center md:justify-between md:px-[90px] md:py-20">
        <h2 className={`${display} text-[clamp(2.25rem,4.5vw,4.5rem)]`}>
          Have a product like this
          <br />
          in mind?
        </h2>
        <Link href="/contact" className="inline-flex h-14 shrink-0 items-center bg-ivory px-10 text-[15px] font-medium text-charcoal hover:bg-sand md:h-16">
          Work With Me
        </Link>
      </section>
    </main>
  );
}
