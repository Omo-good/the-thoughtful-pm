import Link from "next/link";
import type { Project } from "@/data/projects";

/** Homepage "Products I've shaped": three cards in a row, each with its cover image beside the text. */
export function FeaturedWork({ picks }: { picks: Project[] }) {
  if (picks.length === 0) return null;
  return (
    <div className="grid gap-8 md:grid-cols-3">
      {picks.slice(0, 3).map((project) => (
        <FeatureCard key={project.slug} project={project} />
      ))}
    </div>
  );
}

function FeatureCard({ project }: { project: Project }) {
  return (
    <Link href={`/work/${project.slug}`} className="group flex flex-col gap-6 border border-[rgba(28,24,19,0.36)] bg-ivory p-5 text-charcoal sm:flex-row sm:gap-6 sm:p-5">
      {project.cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.cover} alt="" className="aspect-[4/3] w-full shrink-0 object-cover sm:aspect-auto sm:w-[42%]" />
      ) : (
        <div aria-hidden="true" className="aspect-[4/3] w-full shrink-0 bg-[#F8F4EC] sm:aspect-auto sm:w-[42%] sm:min-h-[260px]" />
      )}
      <div className="flex flex-col">
        <p className="mb-2.5 text-[13px] text-[#4A4034]">{project.tag}</p>
        <h3 className="mb-3 font-display text-[28px] font-normal leading-[1.1]">{project.name}</h3>
        <p className="mb-5 text-base leading-[1.65] text-[#4A4034]">{project.tagline}</p>
        <span className="mt-auto self-start text-sm text-gold underline underline-offset-8">Read the case study</span>
      </div>
    </Link>
  );
}
