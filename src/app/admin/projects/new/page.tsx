import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { ProjectEditor, type Project } from "../ProjectEditor";

export default async function NewProject({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireToken();
  const { error } = await searchParams;
  const last = await query<{ sort_order: number }>("SELECT sort_order FROM projects ORDER BY sort_order DESC LIMIT 1");
  const blank: Project = {
    slug: "", name: "", tagline: "", category: null, platform: null, role: null, status: "Concept",
    status_note: null, featured: false, sort_order: (last[0]?.sort_order ?? 0) + 1, cover_url: null,
    cover_alt: null, seo_description: null, problem: null, users: null, my_role: null, decisions: null,
    challenges: null, outcome: null, highlights: null, published: false, product_url: null, store_url: null,
    hero_url: null, hero_alt: null, screenshots: null, role_image_url: null, strategy: null, written_sections: null,
  };
  return <ProjectEditor p={blank} error={error} isNew />;
}
