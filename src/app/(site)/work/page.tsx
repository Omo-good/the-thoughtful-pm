import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/metadata";
import { getProjects } from "@/lib/back-office";
import type { Project } from "@/data/projects";

export const metadata: Metadata = buildMetadata({
  title: "Work",
  description: "Product case studies by Goodness, including GbejaQR, Data2Cash and Everwoven.",
  path: "/work",
});

// Each project is a full-height card pinned below the header; the next card slides up over it.
// The stack is CSS sticky, so it needs no JavaScript and does not take over the scroll.
const STICKY_TOP = ["top-[96px] md:top-[120px]", "top-[112px] md:top-[120px]", "top-[128px] md:top-[120px]"];

interface WorkPageProps {
  searchParams: Promise<{ q?: string }>;
}

function filterProjects(projects: Project[], q: string) {
  const term = q.trim().toLowerCase();
  if (!term) return projects;
  return projects.filter((p) => `${p.name} ${p.tag} ${p.tagline} ${p.role}`.toLowerCase().includes(term));
}

export default async function WorkPage({ searchParams }: WorkPageProps) {
  const { q = "" } = await searchParams;
  const projects = await getProjects();
  const filtered = filterProjects(projects, q);

  return (
    <main id="main" className="flex-1 bg-ivory text-charcoal">
      <section className="grid gap-5 px-6 pb-12 pt-16 md:grid-cols-[minmax(0,1fr)_380px] md:gap-12 md:px-[110px] md:pb-14 md:pt-[88px]">
        <h1 className="font-display text-[52px] font-normal leading-none md:text-[88px]">Selected work</h1>

        <details className="group md:hidden">
          <summary aria-label="Search projects" className="flex cursor-pointer list-none justify-end [&::-webkit-details-marker]:hidden">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </summary>
          <form action="/work" role="search" className="mt-4 flex w-full">
            <label className="sr-only" htmlFor="work-search-mobile">
              Search projects
            </label>
            <input
              id="work-search-mobile"
              name="q"
              defaultValue={q}
              placeholder="Search projects"
              className="h-11 w-full border border-[rgba(28,24,19,0.36)] bg-ivory px-4 text-[15px] text-charcoal placeholder:text-[#4A4034]"
            />
          </form>
        </details>

        <form action="/work" role="search" className="hidden md:col-start-2 md:row-start-1 md:flex md:w-[380px] md:justify-self-end">
          <label className="sr-only" htmlFor="work-search">
            Search projects
          </label>
          <div className="flex h-11 w-full items-center gap-3 border border-[rgba(28,24,19,0.36)] bg-ivory px-4">
            <input
              id="work-search"
              name="q"
              defaultValue={q}
              placeholder="Search projects"
              className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-charcoal placeholder:text-[#4A4034] focus:outline-none"
            />
            <button type="submit" aria-label="Search" className="flex text-charcoal">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
            </button>
          </div>
        </form>

        <div className="md:col-start-1 md:row-start-2">
          <p className="text-[16px] leading-[1.6] md:text-[19px] md:max-w-[560px]">
            Products shaped through thoughtful discovery, strategic decisions and purposeful execution.
          </p>
        </div>
        <p className="text-[16px] leading-[1.6] md:col-start-2 md:row-start-2 md:mt-[92px]">
          Every product starts with a problem worth understanding. Here&apos;s a selection of the products I&apos;ve helped bring to life.
        </p>
      </section>

      <section className="flex flex-col px-6 pb-10 md:px-[110px]">
        {filtered.map((project, i) => {
          const reverse = i % 2 === 1;
          return (
            <article
              key={project.slug}
              className={`sticky ${STICKY_TOP[i % STICKY_TOP.length]} mb-4 flex h-[560px] flex-col gap-6 border border-[rgba(28,24,19,0.36)] bg-ivory p-6 shadow-[0_-12px_32px_rgba(28,24,19,0.08)] md:mb-0 md:h-[600px] md:grid md:items-center md:gap-[72px] md:px-16 md:py-[60px] ${
                reverse ? "md:grid-cols-[1fr_1.2fr]" : "md:grid-cols-[1.2fr_1fr]"
              }`}
            >
              <div
                className={`relative w-full overflow-hidden bg-ivory md:h-[472px] ${reverse ? "md:order-last" : ""}`}
              >
                {project.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={project.cover} alt="" className="aspect-[16/10] w-full object-cover md:h-[472px] md:aspect-auto" />
                ) : (
                  <div aria-hidden="true" className="aspect-[16/10] w-full bg-[#E8D9BE] md:h-[472px] md:aspect-auto" />
                )}
              </div>
              <div>
                <p className="text-[13px] md:text-[14px]">
                  {project.tag}, {project.role}
                </p>
                <h2 className="mt-3 font-display text-[40px] font-normal leading-[1.05] md:mt-0 md:text-[64px] md:leading-[1.05]">{project.name}</h2>
                <p className="mt-3 text-[16px] leading-[1.6] md:mt-4 md:text-[18px] md:leading-[1.6]">{project.tagline}</p>
                <Link href={`/work/${project.slug}`} className="mt-6 inline-block border-b border-gold pb-1 text-[15px] md:mt-7">
                  Read the case study
                </Link>
              </div>
            </article>
          );
        })}
        {filtered.length === 0 ? <p className="px-6 text-lg text-[#4A4034] md:px-[110px]">No case studies match that search yet.</p> : null}
      </section>
    </main>
  );
}
