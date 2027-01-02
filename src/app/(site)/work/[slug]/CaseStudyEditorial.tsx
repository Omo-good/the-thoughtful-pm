import Link from "next/link";
import type { Project } from "@/data/projects";
import { CaseStudySections, type CaseSection } from "./CaseStudySections";

// Case study layout, as on the approved Case study boards (desktop and mobile).
// Sections appear only when their content exists, and the "On this page" list follows them.
const body = "text-[16px] leading-[1.7] text-charcoal md:text-[22px] md:leading-[1.8]";
const frame =
  "cs-picture relative overflow-hidden rounded-[36px] border-[10px] border-charcoal bg-ivory md:rounded-[44px] md:border-[12px]";

const motion = `
.cs-progress{transform-origin:left;transform:scaleX(0)}
.cs-phone::before{content:"";position:absolute;top:14px;left:50%;width:88px;height:24px;margin-left:-44px;border-radius:14px;background:#1c1813;z-index:2}
@keyframes cs-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
@keyframes cs-title-rise{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
@keyframes cs-fade{from{opacity:0}to{opacity:1}}
@keyframes cs-enter{from{opacity:0;transform:translateY(13px)}to{opacity:1;transform:none}}
@keyframes cs-leave{to{opacity:0;transform:translateY(-5px)}}
@keyframes cs-reveal{from{clip-path:inset(14% 0 0 0);opacity:.35}to{clip-path:inset(0 0 0 0);opacity:1}}
@keyframes cs-grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media (prefers-reduced-motion: no-preference){
  @supports (animation-timeline: view()){
    .cs-page section{animation:cs-rise linear both;animation-timeline:view();animation-range:entry 0% entry 30%}
    .cs-picture{animation:cs-reveal linear both;animation-timeline:view();animation-range:entry 0% entry 40%}
    .cs-progress{animation:cs-grow linear both;animation-timeline:scroll(root)}
  }
  .cs-enter{animation:cs-enter .36s ease both}
  .cs-leave{animation:cs-leave .18s ease both}
  .cs-title{animation:cs-title-rise .65s cubic-bezier(.2,.7,.2,1) .15s both}
  .cs-kicker,.cs-deck,.cs-meta{animation:cs-fade .6s ease both}
  .cs-deck{animation-delay:.4s}
  .cs-meta{animation-delay:.8s}
  .cs-picture{transition:scale .3s ease}
  .cs-picture:hover{scale:1.02}
}
@media (prefers-reduced-motion: reduce){
  .cs-page section,.cs-picture,.cs-title,.cs-kicker,.cs-deck,.cs-meta,.cs-enter,.cs-leave{animation:none!important}
}
`;

export function CaseStudyEditorial({ project }: { project: Project; next?: Project | null }) {
  const decisions = project.decisions ?? [];
  const userFields = [
    ["Who", project.users?.who],
    ["Objective", project.users?.objective],
    ["Pilot measure", project.users?.measure],
  ].filter((field): field is [string, string] => Boolean(field[1]));
  const heroSrc = project.hero?.src ?? (project.cover || null);
  const heroAlt = project.hero?.alt ?? "";
  const facts = [
    project.role ? { label: "My role", value: project.role } : null,
    project.platform ? { label: "Platform", value: project.platform } : null,
    project.status ? { label: "Status", value: project.status } : null,
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact));
  const shots = project.screenshots;

  const h2 = "scroll-mt-28 font-display font-normal leading-[1.1] text-[36px] md:text-[52px] mb-4 md:mb-10";
  const sections: CaseSection[] = [];

  if (project.problem) {
    sections.push({
      id: "problem",
      label: "The problem",
      content: (
        <>
          <h2 className={h2}>The problem</h2>
          <p className={`${body} max-w-[720px]`}>{project.problem}</p>
        </>
      ),
    });
  }
  if (userFields.length > 0) {
    sections.push({
      id: "who",
      label: "Who it is for",
      content: (
        <>
          <h2 className={h2}>Who it is for</h2>
          <dl className="grid gap-6 md:grid-cols-3">
            {userFields.map(([text, value]) => (
              <div key={text} className="flex flex-col gap-4 border border-[rgba(28,24,19,0.36)] p-8 md:min-h-[260px] md:p-10">
                <dt className="text-[14px] text-gold">{text}</dt>
                <dd className="m-0 text-[16px] leading-[1.8] text-[#4A4034] md:text-[18px]">{value}</dd>
              </div>
            ))}
          </dl>
        </>
      ),
    });
  }
  if (project.points.length > 0) {
    sections.push({
      id: "strategy",
      label: "Strategy and scope",
      content: (
        <>
          <h2 className={h2}>Strategy and scope</h2>
          <ul className="grid gap-6 md:grid-cols-3">
            {project.points.map((point) => (
              <li key={point} className="flex border border-[rgba(28,24,19,0.36)] p-8 md:min-h-[260px] md:p-10">
                <p className="m-0 self-end font-display text-[20px] leading-[1.25] md:text-[22px]">{point}</p>
              </li>
            ))}
          </ul>
        </>
      ),
    });
  }
  if (decisions.length > 0) {
    sections.push({
      id: "decisions",
      label: "Key decisions",
      content: (
        <>
          <h2 className={h2}>Key decisions</h2>
          <div className="border-t border-[rgba(28,24,19,0.36)]">
            {decisions.map((decision, i) => (
              <div key={`${i}-${decision.title}`} className="grid gap-4 border-b border-[rgba(28,24,19,0.36)] py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:gap-16 md:py-10">
                <h3 className="font-display text-[26px] leading-[1.2] md:text-[32px] md:leading-[1.15]">{decision.title}</h3>
                {decision.why ? <p className="text-[16px] leading-[1.8] text-[#4A4034] md:pt-2 md:text-[17px]">{decision.why}</p> : null}
              </div>
            ))}
          </div>
        </>
      ),
    });
  }
  if (project.myRole) {
    sections.push({
      id: "role",
      label: "My role",
      content: (
        <>
          <h2 className={h2}>My role</h2>
          <p className={`${body} max-w-[720px]`}>{project.myRole}</p>
        </>
      ),
    });
  }
  if (project.challenges) {
    sections.push({
      id: "challenges",
      label: "Challenges",
      content: (
        <>
          <h2 className={h2}>Challenges</h2>
          <p className={`${body} max-w-[720px]`}>{project.challenges}</p>
        </>
      ),
    });
  }
  if (project.outcome) {
    sections.push({
      id: "outcome",
      label: "Outcome",
      content: (
        <>
          <h2 className={h2}>Outcome</h2>
          <p className={body}>{project.outcome}</p>
        </>
      ),
    });
  }
  if (shots.length > 0) {
    sections.push({
      id: "screens",
      label: "Product screens",
      content: (
        <>
          <h2 className={h2}>Product screens</h2>
          <div className="grid gap-4 md:grid-cols-3 md:gap-6">
            {shots.map((shot, i) => (
              <div key={`${shot.src}-${i}`} className="cs-picture relative aspect-[9/16] overflow-hidden bg-[#E8D9BE]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={shot.src} alt={shot.alt || `Product screen ${i + 1} of ${shots.length}`} className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </>
      ),
    });
  }

  return (
    <main id="main" className="cs-page flex-1 overflow-x-clip bg-ivory text-charcoal">
      <style dangerouslySetInnerHTML={{ __html: motion }} />
      <div className="cs-progress fixed left-0 top-[76px] z-10 h-[3px] w-full bg-gold md:top-[96px]" aria-hidden="true" />

      <div className="px-6 pt-10 md:px-[110px] md:pt-16">
        <Link href="/work" className="border-b border-[rgba(28,24,19,0.36)] pb-1 text-[14px] text-charcoal">
          All work
        </Link>
      </div>

      {/* Hero: kicker, name, tagline, buttons and the phone frames. */}
      <section className="px-6 pt-8 md:grid md:grid-cols-2 md:items-center md:gap-20 md:px-[110px] md:pt-10">
        <div>
          <p className="cs-kicker text-[14px] text-gold md:text-[15px]">{project.tag}</p>
          <h1 className="cs-title mt-3 font-display text-[72px] font-normal leading-[0.95] tracking-[-0.01em] md:mt-4 md:text-[128px]">
            {project.name}
          </h1>
          <p className="cs-deck mt-6 max-w-[560px] font-display text-[24px] italic leading-[1.35] text-charcoal md:mt-8 md:text-[34px] md:leading-[1.3]">
            {project.tagline}
          </p>
          <div className="mt-8 flex flex-col gap-3 md:mt-10 md:flex-row md:gap-4">
            {project.productUrl ? (
              <a href={project.productUrl} target="_blank" rel="noopener noreferrer" className="border border-gold px-5 py-3.5 text-center text-[15px] text-gold hover:bg-gold hover:text-ivory md:px-7 md:py-4">
                Visit the product
              </a>
            ) : (
              <span aria-disabled="true" className="border border-[rgba(154,107,47,0.36)] px-5 py-3.5 text-center text-[15px] text-[rgba(154,107,47,0.6)] md:px-7 md:py-4">
                Visit the product
              </span>
            )}
            {project.storeUrl ? (
              <a href={project.storeUrl} target="_blank" rel="noopener noreferrer" className="bg-gold px-5 py-3.5 text-center text-[15px] font-medium text-ivory hover:bg-gold-deep md:px-7 md:py-4">
                Download the app
              </a>
            ) : (
              <span aria-disabled="true" className="bg-[rgba(154,107,47,0.36)] px-5 py-3.5 text-center text-[15px] font-medium text-ivory md:px-7 md:py-4">
                Download the app
              </span>
            )}
          </div>
        </div>

        <div className="relative mt-12 flex justify-center md:mt-0 md:block md:h-[620px]">
          <div className={`${frame} cs-phone aspect-[9/19] w-[240px] md:absolute md:right-0 md:top-0 md:aspect-auto md:h-[520px] md:w-[360px]`}>
            {heroSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={heroSrc} alt={heroAlt} className="h-full w-full object-cover" />
            ) : null}
          </div>
          <div className={`${frame} cs-phone hidden md:absolute md:bottom-0 md:left-0 md:block md:h-[420px] md:w-[260px]`}>
            {shots[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shots[0].src} alt={shots[0].alt} className="h-full w-full object-cover" />
            ) : null}
          </div>
        </div>
      </section>

      {/* Meta row: my role, platform, status. Empty items are dropped. */}
      {facts.length > 0 ? (
        <section className="mt-16 border-y border-[rgba(28,24,19,0.36)] px-6 md:mt-[72px] md:px-[110px]">
          <dl className="cs-meta grid grid-cols-2 gap-x-4 gap-y-5 py-6 text-[14px] md:grid-cols-3 md:gap-0 md:py-0 md:text-[16px]">
            {facts.map((fact, i) => (
              <div
                key={fact.label}
                className={`md:py-7 ${i > 0 ? "md:border-l md:border-[rgba(28,24,19,0.36)] md:pl-8" : ""} ${i === facts.length - 1 && facts.length % 2 === 1 ? "col-span-2 md:col-span-1" : ""}`}
              >
                <dt className="mb-1.5 text-charcoal">{fact.label}</dt>
                <dd className="m-0 leading-[1.6]">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <CaseStudySections sections={sections} />
    </main>
  );
}
