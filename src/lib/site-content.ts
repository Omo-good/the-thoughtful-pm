import "server-only";
import { query } from "@/lib/db";
import { siteConfig } from "@/data/site-config";

export type Item = { title: string; description: string };

export const principleDefaults: Item[] = [
  { title: "Curiosity", description: "Asking thoughtful questions and challenging assumptions before jumping to solutions." },
  { title: "Clarity", description: "Making complex problems easier to understand and act on." },
  { title: "People", description: "Keeping users, teams and business needs at the centre of product decisions." },
  { title: "Outcomes", description: "Focusing on meaningful progress and solving the right problems." },
];

export const expertiseDefaults: Item[] = [
  { title: "Product Strategy & Direction", description: "Connecting business goals, product opportunities and direction." },
  { title: "Product Discovery & Research", description: "Understanding users, identifying problems and exploring opportunities." },
  { title: "MVP Definition & Planning", description: "Defining product scope, priorities and what to build first." },
  { title: "Product Requirements & Documentation", description: "Translating product decisions into clear, actionable requirements." },
  { title: "Prioritisation & Roadmapping", description: "Making informed trade-offs and establishing product priorities." },
  { title: "Product Delivery & Collaboration", description: "Working across teams and coordinating progress towards product outcomes." },
];

/** The saved value of each key, or its default when nothing has been saved yet. */
export const contentDefaults = {
  about_headline: "I bring clarity to ideas, structure to complexity, and intention to product decisions.",
  about_role: "Founder · Product Manager · The Thoughtful PM",
  about_bio_1:
    "Hi, I'm Goodness, a Product Manager passionate about shaping ideas into products that solve meaningful problems. I believe good product work starts with understanding people, asking the right questions and identifying problems worth solving, then turning those insights into action.",
  about_bio_2:
    "My approach combines product strategy, discovery and execution. I work to understand business goals and user needs, explore opportunities, define product direction, and translate decisions into clear requirements and actionable plans. Whether shaping an idea, defining an MVP or helping a team move a product forward, I focus on bringing clarity to the process and helping teams build with purpose.",
  about_bio_3: "",
  about_principles: JSON.stringify(principleDefaults),
  about_expertise: JSON.stringify(expertiseDefaults),
  footer_tagline: siteConfig.tagline,
  footer_copyright: `${siteConfig.professionalName}. All rights reserved.`,
  instagram_url: siteConfig.instagramUrl,
  privacy_updated: "26 November 2026",
};

export type ContentKey = keyof typeof contentDefaults;
export type SiteContent = Record<ContentKey, string>;

/** Reads every key, using the default where nothing is saved. Falls back to defaults if the table is not there yet. */
export async function getSiteContent(): Promise<SiteContent> {
  const values: SiteContent = { ...contentDefaults };
  try {
    const rows = await query<{ k: string; v: string | null }>("SELECT k, v FROM site_content");
    for (const row of rows) {
      if (row.k in contentDefaults && row.v !== null) values[row.k as ContentKey] = row.v;
    }
  } catch {
    // The site_content table has not been created yet: the defaults above apply.
  }
  return values;
}

/** Reads a JSON list of title and description pairs, keeping the default when the saved value is not valid. */
export function parseItems(raw: string, fallback: Item[]): Item[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((item, i) => ({
        title: String((item as Item)?.title ?? fallback[i]?.title ?? ""),
        description: String((item as Item)?.description ?? ""),
      }));
    }
  } catch {
    // Not valid JSON: fall back to the defaults.
  }
  return fallback;
}

/** Saves the given keys. Each key is written on its own, so a partial save is never applied silently. */
export async function saveSiteContent(values: Partial<SiteContent>): Promise<void> {
  for (const [key, value] of Object.entries(values)) {
    if (!(key in contentDefaults) || value === undefined) continue;
    await query("INSERT INTO site_content (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)", [key, value]);
  }
}

/** LinkedIn is kept in the existing site settings row, so the Site settings page and the footer agree. */
export async function getLinkedInUrl(): Promise<string> {
  try {
    const rows = await query<{ linkedin: string | null }>("SELECT linkedin FROM site_settings WHERE id = 1");
    if (rows[0]?.linkedin) return rows[0].linkedin;
  } catch {
    // Fall back to the configured URL.
  }
  return siteConfig.linkedinUrl;
}
