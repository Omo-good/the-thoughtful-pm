"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { expertiseDefaults, principleDefaults, saveSiteContent, type Item } from "@/lib/site-content";

function text(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

function refreshPublicPages(paths: string[]) {
  for (const path of paths) revalidatePath(path);
  revalidatePath("/", "layout");
}

/** Saves the About page text. Titles stay as set in the defaults; the descriptions and area titles are editable. */
export async function saveAbout(formData: FormData) {
  await requireToken();
  const principles: Item[] = principleDefaults.map((item, i) => ({
    title: item.title,
    description: text(formData, `principle_${i}`),
  }));
  const expertise: Item[] = expertiseDefaults.map((item, i) => ({
    title: text(formData, `area_title_${i}`) || item.title,
    description: text(formData, `area_description_${i}`),
  }));
  try {
    await saveSiteContent({
      about_headline: text(formData, "headline"),
      about_role: text(formData, "role"),
      about_bio_1: text(formData, "bio_1"),
      about_bio_2: text(formData, "bio_2"),
      about_bio_3: text(formData, "bio_3"),
      about_principles: JSON.stringify(principles),
      about_expertise: JSON.stringify(expertise),
    });
  } catch {
    redirect("/admin/about?error=save");
  }
  refreshPublicPages(["/about"]);
  redirect("/admin/about?saved=1");
}

/** Saves the Pages text: privacy date, footer, Instagram and LinkedIn. */
export async function savePages(formData: FormData) {
  await requireToken();
  try {
    await saveSiteContent({
      privacy_updated: text(formData, "privacy_updated"),
      footer_tagline: text(formData, "footer_tagline"),
      footer_copyright: text(formData, "footer_copyright"),
      instagram_url: text(formData, "instagram_url"),
    });
    await query("UPDATE site_settings SET linkedin = ? WHERE id = 1", [text(formData, "linkedin_url") || null]);
  } catch {
    redirect("/admin/pages?error=save");
  }
  refreshPublicPages(["/about", "/privacy"]);
  redirect("/admin/pages?saved=1");
}
