import Link from "next/link";
import type { Project } from "@/data/projects";

/** Homepage "Products I've shaped": one large card, with two smaller cards stacked beside it. */
export function FeaturedWork({ picks }: { picks: Project[] }) {
  const [first, ...rest] = picks;
  if (!first) return null;
  return (
    <div className="grid gap-6 md:grid-cols-[1.2fr_1fr] md:gap-6">
      <FeatureCard project={first} tone={first.cover ? "image" : "gold"} className="min-h-[460px] md:min-h-[620px]" />
      {rest.length > 0 ? (
        <div className="flex flex-col gap-6">
          {rest.slice(0, 2).map((project, i) => (
            <FeatureCard key={project.slug} project={project} tone={i === 0 ? "dark" : "light"} className="min-h-[300px] flex-1" />
          ))}
        </div>
      ) : null}
    </div>
  );
}

type Tone = "image" | "gold" | "dark" | "light";

const toneClass: Record<Tone, string> = {
  image: "bg-[#2B2119] text-ivory",
  gold: "bg-[linear-gradient(160deg,#E8D9BE_0%,#A67C3D_100%)] text-ivory",
  dark: "bg-[#2B2119] text-ivory",
  light: "bg-sand text-charcoal",
};

function hasImageTone(tone: Tone, project: Project) {
  return Boolean(project.cover) || tone === "dark" || tone === "image";
}

function FeatureCard({ project, tone, className }: { project: Project; tone: Tone; className: string }) {
  const muted = hasImageTone(tone, project) ? "text-ivory/80" : "text-[#4A4034]";
  const label = hasImageTone(tone, project) ? "text-[#D9C9A8]" : "text-[#6B5E50]";
  const hasImage = Boolean(project.cover);
  return (
    <Link href={`/work/${project.slug}`} className={`group relative flex overflow-hidden ${hasImage ? "bg-[#2B2119] text-ivory" : toneClass[tone]} ${className}`}>
      {hasImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.cover} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
      ) : null}
      {hasImage ? <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(43,33,25,0.6),rgba(43,33,25,0))]" /> : null}
      <div className="relative mt-auto flex flex-col gap-3 p-8 md:p-10">
        <span className={`text-[11px] uppercase tracking-[0.3em] ${label}`}>{project.tag}</span>
        <span className="font-display text-[clamp(2.25rem,3.4vw,3.25rem)] leading-[1.05]">{project.name}</span>
        <span className={`max-w-[460px] text-[15px] leading-[1.6] ${muted}`}>{project.tagline}</span>
        <span className="mt-2 text-sm underline underline-offset-8">Read the case study →</span>
      </div>
    </Link>
  );
}
