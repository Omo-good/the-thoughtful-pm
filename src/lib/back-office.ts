import "server-only";
import { projects as localProjects, type Project } from "@/data/projects";
import { services as localServices, serviceIconKeys, type Service, type ServiceIconKey } from "@/data/services";
import { siteConfig } from "@/data/site-config";
import { query } from "@/lib/db";
import { listCustomIcons } from "@/lib/service-icons";

/**
 * Reads the back office from MySQL (Hostinger).
 * When no published rows exist, or the database cannot be reached, the local case studies are used.
 */

type Shot = { url: string; alt?: string };
type Decision = { title: string; why: string };

type ProjectRow = {
  slug: string;
  name: string;
  tagline: string;
  category: string | null;
  platform: string | null;
  role: string | null;
  status_note: string | null;
  highlights_json: string[] | null;
  cover_url: string | null;
  seo_description: string | null;
  problem: string | null;
  users_json: { who?: string; objective?: string; measure?: string } | null;
  my_role: string | null;
  decisions_json: Decision[] | null;
  challenges: string | null;
  outcome: string | null;
  product_url: string | null;
  store_url: string | null;
  hero_url: string | null;
  hero_alt: string | null;
  role_image_url: string | null;
  screenshots_json: Shot[] | null;
  featured: number | boolean | null;
};

function toProject(row: ProjectRow): Project {
  return {
    slug: row.slug,
    name: row.name,
    tag: row.category ?? "",
    tagline: row.tagline,
    role: row.role ?? "",
    platform: row.platform,
    status: row.status_note ?? "",
    points: row.highlights_json ?? [],
    cover: row.cover_url ?? "",
    hero: row.hero_url ? { src: row.hero_url, alt: row.hero_alt ?? "" } : null,
    roleImage: row.role_image_url ? { src: row.role_image_url, alt: "" } : null,
    screenshots: (row.screenshots_json ?? [])
      .filter((shot) => shot.url)
      .map((shot) => ({ src: shot.url, alt: shot.alt ?? "" })),
    seoDescription: row.seo_description ?? row.tagline,
    problem: row.problem,
    users: row.users_json?.who || row.users_json?.objective || row.users_json?.measure
      ? { who: row.users_json?.who ?? "", objective: row.users_json?.objective ?? "", measure: row.users_json?.measure ?? "" }
      : null,
    myRole: row.my_role,
    decisions: row.decisions_json ?? [],
    challenges: row.challenges,
    outcome: row.outcome,
    productUrl: row.product_url,
    storeUrl: row.store_url,
    featured: Boolean(row.featured),
  };
}

/** Published case studies in display order. Falls back to the local set when none are published. */
export async function getProjects(): Promise<Project[]> {
  try {
    const rows = await query<ProjectRow>(
      `SELECT slug, name, tagline, category, platform, role, status_note, highlights_json, cover_url,
              seo_description, problem, users_json, my_role, decisions_json, challenges, outcome,
              product_url, store_url, hero_url, hero_alt, screenshots_json, role_image_url, featured
       FROM projects WHERE published = 1 ORDER BY sort_order ASC, name ASC`,
    );
    if (rows.length > 0) return rows.map(toProject);
  } catch {
    // Database unavailable: use the local set below.
  }
  return localProjects;
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const all = await getProjects();
  return all.find((p) => p.slug === slug) ?? null;
}

type ServiceRow = {
  slug: string; name: string; short_name: string; target_customer: string; problem: string;
  deliverables_json: string[] | null; price_ngn: string; price_usd: string; price_unit: string | null;
  duration: string | null; cta_label: string; enquiry_value: string; note: string | null; how_it_works?: string | null; icon_key?: string | null;
};

function iconFor(row: ServiceRow): { icon?: ServiceIconKey | null } {
  // Column missing (undefined): keep the local icon. Column present: the back-office value; blank uses the default.
  if (row.icon_key === undefined) {
    const local = localServices.find((s) => s.slug === row.slug)?.icon;
    return local ? { icon: local } : {};
  }
  return { icon: (serviceIconKeys as readonly string[]).includes(row.icon_key ?? "") ? (row.icon_key as ServiceIconKey) : null };
}

function howItWorksFor(row: ServiceRow): { howItWorks?: string } {
  if (row.how_it_works === undefined) {
    const local = localServices.find((s) => s.slug === row.slug)?.howItWorks;
    return local ? { howItWorks: local } : {};
  }
  return row.how_it_works ? { howItWorks: row.how_it_works } : {};
}

function toService(row: ServiceRow, customIcons: Map<string, string> = new Map()): Service {
  // The services table has no summary column yet, so the summary comes from the local service data.
  const summary = localServices.find((s) => s.slug === row.slug)?.summary ?? row.problem;
  return {
    slug: row.slug,
    name: row.name,
    shortName: row.short_name,
    summary,
    targetCustomer: row.target_customer,
    problem: row.problem,
    deliverables: row.deliverables_json ?? [],
    price: { ngn: row.price_ngn, usd: row.price_usd, ...(row.price_unit ? { unit: row.price_unit } : {}) },
    duration: row.duration,
    ctaLabel: row.cta_label,
    enquiryValue: row.enquiry_value,
    ...(row.note ? { note: row.note } : {}),
    // Column missing (undefined): keep the local text. Column present: the back-office value; blank means no section.
    ...howItWorksFor(row),
    ...iconFor(row),
    iconUrl: customIcons.get(row.icon_key ?? "") ?? null,
  };
}

/** Visible services in display order. Falls back to the local list if the back office has none. */
export async function getServices(): Promise<Service[]> {
  const columns = `slug, name, short_name, target_customer, problem, deliverables_json, price_ngn, price_usd,
              price_unit, duration, cta_label, enquiry_value, note`;
  const from = "FROM services WHERE visible = 1 ORDER BY sort_order ASC";
  try {
    let rows: ServiceRow[];
    try {
      rows = await query<ServiceRow>(`SELECT ${columns}, how_it_works, icon_key ${from}`);
    } catch {
      // The newer columns are not in the database yet: read the rest and use the local text and icons.
      rows = await query<ServiceRow>(`SELECT ${columns} ${from}`);
    }
    if (rows.length > 0) {
      const customIcons = new Map((await listCustomIcons()).map((i) => [i.key, i.url] as const));
      return rows.map((row) => toService(row, customIcons));
    }
  } catch {
    // Database unavailable: use the local list below.
  }
  return localServices;
}

const fallbackEnquiryOptions = ["Partnership / Collaboration", "Speaking / Other"];

/** Non-service choices for the contact form, from the back office. */
export async function getEnquiryOptions(): Promise<string[]> {
  try {
    const rows = await query<{ name: string }>("SELECT name FROM enquiry_options WHERE visible = 1 ORDER BY sort_order ASC, id ASC");
    return rows.map((r) => r.name);
  } catch {
    // Database unavailable: use the built-in options.
    return fallbackEnquiryOptions;
  }
}

/** Whether public prices are shown. Falls back to the site config value. */
export async function getShowPrices(): Promise<boolean> {
  try {
    const rows = await query<{ show_prices: number }>("SELECT show_prices FROM site_settings WHERE id = 1");
    if (rows.length > 0) return Boolean(rows[0].show_prices);
  } catch {
    // Fall through to the config value.
  }
  return siteConfig.pricing.showPrices;
}

/** Homepage switches from the back office. Missing values default to on. */
export async function getHomeFlags(): Promise<{ showInsights: boolean; openToProjects: boolean }> {
  try {
    const rows = await query<{ show_insights: number; open_to_projects: number }>(
      "SELECT show_insights, open_to_projects FROM site_settings WHERE id = 1",
    );
    if (rows.length > 0) {
      return { showInsights: Boolean(rows[0].show_insights), openToProjects: Boolean(rows[0].open_to_projects) };
    }
  } catch {
    // Fall through to the defaults.
  }
  return { showInsights: true, openToProjects: true };
}

/** The owner's portraits: one for the About page, one for the homepage. Null when not uploaded. */
export async function getPortraits(): Promise<{
  about: { src: string; alt: string } | null;
  aboutSecond: { src: string; alt: string } | null;
  home: { src: string; alt: string } | null;
}> {
  let row: {
    portrait_url: string | null; portrait_alt: string | null;
    about_second_url: string | null; about_second_alt: string | null;
    home_portrait_url: string | null; home_portrait_alt: string | null;
  } | undefined;
  try {
    const rows = await query<typeof row & object>(
      `SELECT portrait_url, portrait_alt, about_second_url, about_second_alt, home_portrait_url, home_portrait_alt
       FROM site_settings WHERE id = 1`,
    );
    row = rows[0];
  } catch {
    row = undefined;
  }
  return {
    about: row?.portrait_url ? { src: row.portrait_url, alt: row.portrait_alt ?? "" } : null,
    aboutSecond: row?.about_second_url ? { src: row.about_second_url, alt: row.about_second_alt ?? "" } : null,
    home: row?.home_portrait_url ? { src: row.home_portrait_url, alt: row.home_portrait_alt ?? "" } : null,
  };
}
