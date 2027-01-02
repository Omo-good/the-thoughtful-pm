import { notFound } from "next/navigation";
import { asBools, requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { ProjectEditor, type Project } from "../ProjectEditor";

export default async function EditProject({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireToken();
  const { slug } = await params;
  const { saved, error } = await searchParams;
  const rows = await query<Project>(
    `SELECT *, users_json AS users, decisions_json AS decisions, highlights_json AS highlights,
            screenshots_json AS screenshots
     FROM projects WHERE slug = ?`,
    [slug],
  );
  const p = asBools(rows[0], ["featured", "published"]) as Project | undefined;
  if (!p) notFound();
  return <ProjectEditor p={p} saved={saved} error={error} />;
}
