"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { query } from "@/lib/db";
import { sendEnquiryAlert } from "@/lib/enquiry-alerts";
import { isManualStatus, REOPENABLE_STATUSES, isEnquiryStatus } from "@/lib/enquiry-status";
import { ADMIN_COOKIE, requireToken, signInWithPassword, updateRow, uploadImage } from "@/lib/admin";

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const session = await signInWithPassword(email, password);
  if (!session) redirect("/admin/login?error=1");
  (await cookies()).set(ADMIN_COOKIE, session.access_token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/admin",
    maxAge: session.expires_in,
  });
  redirect("/admin/projects");
}

export async function signOut() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin/login");
}

function revalidatePublic() {
  revalidatePath("/");
  revalidatePath("/work", "layout");
  revalidatePath("/about");
  revalidatePath("/sitemap.xml");
}

export async function setPublished(formData: FormData) {
  await requireToken();
  const slug = String(formData.get("slug") ?? "");
  const published = formData.get("published") === "true";
  await updateRow("projects", "slug", slug, { published });
  revalidatePublic();
  revalidatePath("/admin/projects");
}

// The homepage shows three projects, so a fourth cannot be switched on until one is switched off.
export async function setHomepage(formData: FormData) {
  await requireToken();
  const slug = String(formData.get("slug") ?? "");
  const featured = formData.get("featured") === "true";
  if (featured) {
    const count = await query<{ n: number }>(
      "SELECT COUNT(*) AS n FROM projects WHERE featured = 1 AND published = 1 AND slug <> ?",
      [slug],
    );
    if ((count[0]?.n ?? 0) >= 3) redirect("/admin/projects?error=homepage");
  }
  await updateRow("projects", "slug", slug, { featured });
  revalidatePublic();
  revalidatePath("/admin/projects");
}

// Keeps only http(s) links, so a typed link cannot point anywhere unexpected.
function safeLink(value: FormDataEntryValue | null): string | null {
  const text = String(value ?? "").trim();
  if (!text) return null;
  return /^https?:\/\//i.test(text) ? text : null;
}

function lines(value: FormDataEntryValue | null): string[] {
  return String(value ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function fileOf(value: FormDataEntryValue | null): File | null {
  return value && typeof value !== "string" && value.size > 0 ? value : null;
}

type Shot = { url: string; alt: string };

function parseShots(value: FormDataEntryValue | null): Shot[] {
  try {
    const parsed = JSON.parse(String(value ?? "[]")) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((s): s is Shot => typeof s?.url === "string" && s.url.length > 0)
      .map((s) => ({ url: s.url, alt: typeof s.alt === "string" ? s.alt : "" }));
  } catch {
    return [];
  }
}

export async function saveProject(formData: FormData) {
  await requireToken();
  let slug = String(formData.get("slug") ?? "");

  // A new project is created as a draft first, then saved like any other.
  if (formData.get("mode") === "new") {
    const name = String(formData.get("name") ?? "").trim().slice(0, 120);
    slug = String(formData.get("slug") || name)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80);
    if (!name || !slug) redirect("/admin/projects/new?error=missing");
    const existing = await query("SELECT slug FROM projects WHERE slug = ?", [slug]);
    if (existing.length > 0) redirect("/admin/projects/new?error=taken");
    const last = await query<{ sort_order: number }>("SELECT sort_order FROM projects ORDER BY sort_order DESC LIMIT 1");
    const created = await query(
      "INSERT INTO projects (slug, name, tagline, status, published, featured, sort_order) VALUES (?, ?, '', 'Concept', 0, 0, ?)",
      [slug, name, (last[0]?.sort_order ?? 0) + 1],
    ).then(() => true, () => false);
    if (!created) redirect("/admin/projects/new?error=failed");
  }

  // Images: a new upload replaces the URL; otherwise the typed or current URL is kept.
  let uploadFailed = false;
  let coverUrl = String(formData.get("cover_url") ?? "").trim() || null;
  const coverFile = fileOf(formData.get("cover_file"));
  if (coverFile) {
    const url = await uploadImage(slug, coverFile);
    if (url) coverUrl = url;
    else uploadFailed = true;
  }

  let heroUrl = String(formData.get("hero_url_current") ?? "").trim() || null;
  if (formData.get("clear_hero") === "on") heroUrl = null;
  const heroFile = fileOf(formData.get("hero_file"));
  if (heroFile) {
    const url = await uploadImage(slug, heroFile);
    if (url) heroUrl = url;
    else uploadFailed = true;
  }

  let roleImageUrl = String(formData.get("role_image_url_current") ?? "").trim() || null;
  if (formData.get("clear_role_image") === "on") roleImageUrl = null;
  const roleImageFile = fileOf(formData.get("role_image_file"));
  if (roleImageFile) {
    const url = await uploadImage(slug, roleImageFile);
    if (url) roleImageUrl = url;
    else uploadFailed = true;
  }

  const shots: Shot[] = parseShots(formData.get("screenshots_json"))
    .flatMap((shot, i) =>
      formData.get(`shot_remove_${i}`) === "on"
        ? []
        : [{ url: shot.url, alt: String(formData.get(`shot_alt_${i}`) ?? shot.alt).trim() }],
    );
  for (const value of formData.getAll("screenshot_files")) {
    if (shots.length >= 8) break;
    const file = fileOf(value);
    if (!file) continue;
    const url = await uploadImage(slug, file);
    if (url) shots.push({ url, alt: "" });
    else uploadFailed = true;
  }

  // One decision per line, written as "Title | Why it mattered".
  const decisions = lines(formData.get("decisions"))
    .slice(0, 3)
    .map((line) => {
      const [title, ...why] = line.split("|");
      return { title: title.trim(), why: why.join("|").trim() };
    });

  const body = {
    name: String(formData.get("name") ?? "").trim(),
    tagline: String(formData.get("tagline") ?? "").trim(),
    category: String(formData.get("category") ?? "").trim() || null,
    platform: String(formData.get("platform") ?? "").trim() || null,
    role: String(formData.get("role") ?? "").trim() || null,
    status: String(formData.get("status") ?? "Concept"),
    status_note: String(formData.get("status_note") ?? "").trim() || null,
    featured: formData.get("featured") === "on",
    sort_order: Number.parseInt(String(formData.get("sort_order") ?? "0"), 10) || 0,
    cover_url: coverUrl,
    cover_alt: String(formData.get("cover_alt") ?? "").trim() || null,
    hero_url: heroUrl,
    hero_alt: String(formData.get("hero_alt") ?? "").trim() || null,
    role_image_url: roleImageUrl,
    screenshots: shots,
    seo_description: String(formData.get("seo_description") ?? "").trim() || null,
    problem: String(formData.get("problem") ?? "").trim() || null,
    users: {
      who: String(formData.get("users_who") ?? "").trim(),
      objective: String(formData.get("users_objective") ?? "").trim(),
      measure: String(formData.get("users_measure") ?? "").trim(),
    },
    my_role: String(formData.get("my_role") ?? "").trim() || null,
    decisions,
    challenges: String(formData.get("challenges") ?? "").trim() || null,
    outcome: String(formData.get("outcome") ?? "").trim() || null,
    product_url: safeLink(formData.get("product_url")),
    store_url: safeLink(formData.get("store_url")),
    highlights: lines(formData.get("highlights")),
    strategy: String(formData.get("strategy") ?? "").trim() || null,
    written_sections: formData.getAll("written").map(String).join(",") || null,
    // "Set live" turns the site on; otherwise the Live toggle is saved as it stands.
    published: formData.get("published") === "on" || formData.get("set_live") === "1",
  };

  // Until the 2027-01-03 migration runs, the two new columns do not exist: save everything else.
  const core: Record<string, unknown> = { ...body };
  delete core.strategy;
  delete core.written_sections;
  const saved = await updateRow("projects", "slug", slug, body)
    .catch(() => updateRow("projects", "slug", slug, core))
    .then(() => true, () => false);
  revalidatePublic();
  const problem = !saved ? "&error=save" : uploadFailed ? "&error=upload" : "";
  redirect(`/admin/projects/${encodeURIComponent(slug)}?saved=1${problem}`);
}

export async function saveSettings(formData: FormData) {
  await requireToken();

  let uploadFailed = false;
  let portraitUrl = String(formData.get("portrait_url_current") ?? "").trim() || null;
  if (formData.get("clear_portrait") === "on") portraitUrl = null;
  const portraitFile = fileOf(formData.get("portrait_file"));
  if (portraitFile) {
    const url = await uploadImage("site", portraitFile);
    if (url) portraitUrl = url;
    else uploadFailed = true;
  }

  let homePortraitUrl = String(formData.get("home_portrait_url_current") ?? "").trim() || null;
  if (formData.get("clear_home_portrait") === "on") homePortraitUrl = null;
  const homePortraitFile = fileOf(formData.get("home_portrait_file"));
  if (homePortraitFile) {
    const url = await uploadImage("site", homePortraitFile);
    if (url) homePortraitUrl = url;
    else uploadFailed = true;
  }

  let aboutSecondUrl = String(formData.get("about_second_url_current") ?? "").trim() || null;
  if (formData.get("clear_about_second") === "on") aboutSecondUrl = null;
  const aboutSecondFile = fileOf(formData.get("about_second_file"));
  if (aboutSecondFile) {
    const url = await uploadImage("site", aboutSecondFile);
    if (url) aboutSecondUrl = url;
    else uploadFailed = true;
  }

  const body = {
    about_second_url: aboutSecondUrl,
    about_second_alt: String(formData.get("about_second_alt") ?? "").trim() || null,
    portrait_url: portraitUrl,
    portrait_alt: String(formData.get("portrait_alt") ?? "").trim() || null,
    home_portrait_url: homePortraitUrl,
    home_portrait_alt: String(formData.get("home_portrait_alt") ?? "").trim() || null,
    display_name: String(formData.get("display_name") ?? "").trim(),
    brand_name: String(formData.get("brand_name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim() || null,
    linkedin: String(formData.get("linkedin") ?? "").trim() || null,
    notification_email: String(formData.get("notification_email") ?? "").trim() || null,
    open_to_projects: formData.get("open_to_projects") === "on",
    show_prices: formData.get("show_prices") === "on",
    show_insights: formData.get("show_insights") === "on",
    default_description: String(formData.get("default_description") ?? "").trim() || null,
  };
  const saved = await updateRow("site_settings", "id", 1, body).then(() => true, () => false);
  revalidatePublic();
  const problem = !saved ? "&error=save" : uploadFailed ? "&error=upload" : "";
  redirect(`/admin/settings?saved=1${problem}`);
}

export async function saveService(formData: FormData) {
  await requireToken();
  let slug = String(formData.get("slug") ?? "");

  // A new service is created as a hidden draft first, then saved like any other.
  if (formData.get("mode") === "new") {
    const name = String(formData.get("name") ?? "").trim().slice(0, 120);
    slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80);
    if (!name || !slug) redirect("/admin/services/new?error=missing");
    const existing = await query("SELECT slug FROM services WHERE slug = ?", [slug]);
    if (existing.length > 0) redirect("/admin/services/new?error=taken");
    const last = await query<{ sort_order: number }>("SELECT sort_order FROM services ORDER BY sort_order DESC LIMIT 1");
    const created = await query(
      `INSERT INTO services (slug, name, short_name, target_customer, problem, deliverables_json, price_ngn, price_usd,
         cta_label, enquiry_value, sort_order, visible)
       VALUES (?, ?, ?, '', '', '[]', '', '', 'Request this service', ?, ?, 0)`,
      [slug, name, name, name, (last[0]?.sort_order ?? 0) + 1],
    ).then(() => true, () => false);
    if (!created) redirect("/admin/services/new?error=failed");
  }
  const text = (key: string) => String(formData.get(key) ?? "").trim();
  // Only the fields on the Edit service screen are written. Button label, enquiry value, duration and note are
  // not on that screen, so they keep their stored values.
  const body = {
    name: text("name"),
    price_ngn: text("price_ngn"),
    price_usd: text("price_usd"),
    short_name: text("short_name"),
    target_customer: text("target_customer"),
    problem: text("problem"),
    deliverables: lines(formData.get("deliverables")),
    how_it_works: text("how_it_works") || null,
    icon_key: text("icon_key") || null,
    fee_basis: text("fee_basis") || null,
    payment_arrangement: text("payment_arrangement") || null,
    accepting: text("accepting") !== "paused",
    show_price: formData.get("show_price") === "on",
    show_on_home: formData.get("show_on_home") === "on",
    sort_order: Number.parseInt(text("sort_order") || "0", 10) || 0,
    visible: formData.get("visible") === "on",
  };
  await updateRow("services", "slug", slug, body);
  revalidatePublic();
  redirect(`/admin/services?saved=${encodeURIComponent(slug)}`);
}

// Creates a draft project that is not shown to visitors until it is published.
export async function createProject(formData: FormData) {
  await requireToken();
  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  // The web address is optional: when it is left blank, it is made from the name.
  const slug = String(formData.get("slug") || name)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  if (!name || !slug) redirect("/admin/projects?error=missing");

  const existing = await query("SELECT slug FROM projects WHERE slug = ?", [slug]);
  if (existing.length > 0) redirect("/admin/projects?error=taken");

  const last = await query<{ sort_order: number }>("SELECT sort_order FROM projects ORDER BY sort_order DESC LIMIT 1");
  const created = await query(
    "INSERT INTO projects (slug, name, tagline, status, published, featured, sort_order) VALUES (?, ?, '', 'Concept', 0, 0, ?)",
    [slug, name, (last[0]?.sort_order ?? 0) + 1],
  ).then(() => true, () => false);
  if (!created) redirect("/admin/projects?error=failed");

  revalidatePath("/admin/projects");
  redirect(`/admin/projects/${encodeURIComponent(slug)}?created=1`);
}

// Creates a hidden service. It stays off the Services page until it is made visible and filled in.
export async function createService(formData: FormData) {
  await requireToken();
  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  // The web address is optional: when it is left blank, it is made from the name.
  const slug = String(formData.get("slug") || name)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  if (!name || !slug) redirect("/admin/services?error=missing");

  const existing = await query("SELECT slug FROM services WHERE slug = ?", [slug]);
  if (existing.length > 0) redirect("/admin/services?error=taken");

  const last = await query<{ sort_order: number }>("SELECT sort_order FROM services ORDER BY sort_order DESC LIMIT 1");
  const created = await query(
    `INSERT INTO services (slug, name, short_name, target_customer, problem, deliverables_json, price_ngn, price_usd,
       cta_label, enquiry_value, sort_order, visible)
     VALUES (?, ?, ?, '', '', '[]', '', '', 'Request this service', ?, ?, 0)`,
    [slug, name, name, name, (last[0]?.sort_order ?? 0) + 1],
  ).then(() => true, () => false);
  if (!created) redirect("/admin/services?error=failed");

  revalidatePublic();
  revalidatePath("/admin/services");
  redirect(`/admin/services/${encodeURIComponent(slug)}?created=1`);
}

// Adds a non-service choice to the contact form's dropdown.
export async function createEnquiryOption(formData: FormData) {
  await requireToken();
  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  if (!name) redirect("/admin/enquiry-options?error=missing");

  const existing = await query("SELECT id FROM enquiry_options WHERE name = ?", [name]);
  if (existing.length > 0) redirect("/admin/enquiry-options?error=taken");

  const last = await query<{ sort_order: number }>("SELECT sort_order FROM enquiry_options ORDER BY sort_order DESC LIMIT 1");
  const created = await query(
    "INSERT INTO enquiry_options (name, sort_order, visible) VALUES (?, ?, 1)",
    [name, (last[0]?.sort_order ?? 0) + 1],
  ).then(() => true, () => false);
  if (!created) redirect("/admin/enquiry-options?error=failed");

  revalidatePublic();
  revalidatePath("/admin/enquiry-options");
  redirect("/admin/enquiry-options?saved=1");
}

// Marks an enquiry as handled, or back to new.
export async function setEnquiryHandled(formData: FormData) {
  await requireToken();
  const id = Number.parseInt(String(formData.get("id") ?? ""), 10);
  if (!Number.isInteger(id) || id < 1) return;
  const handled = formData.get("handled") === "true" ? 1 : 0;
  await query("UPDATE enquiries SET handled = ? WHERE id = ?", [handled, id]);
  revalidatePath("/admin/enquiries");
}

export async function resendEnquiryAlert(formData: FormData) {
  await requireToken();
  const id = Number.parseInt(String(formData.get("id") ?? ""), 10);
  if (!Number.isInteger(id) || id < 1) return;
  await sendEnquiryAlert(id);
  revalidatePath("/admin/enquiries");
}

function enquiryId(formData: FormData): number | null {
  const id = Number.parseInt(String(formData.get("id") ?? ""), 10);
  return Number.isInteger(id) && id >= 1 ? id : null;
}

// Changes an enquiry's status by hand, and records the change in its history.
export async function setEnquiryStatus(formData: FormData) {
  await requireToken();
  const id = enquiryId(formData);
  const status = String(formData.get("status") ?? "");
  if (!id || !isManualStatus(status)) return;
  const current = await query<{ status: string }>("SELECT status FROM enquiries WHERE id = ?", [id]);
  if (!current[0] || current[0].status === status) return;
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 500) || null;
  await query("UPDATE enquiries SET status = ?, handled = ? WHERE id = ?", [status, status === "New" ? 0 : 1, id]);
  await query("INSERT INTO enquiry_history (enquiry_id, from_status, to_status, reason) VALUES (?, ?, ?, ?)", [
    id,
    current[0].status,
    status,
    reason,
  ]);
  revalidatePath("/admin/enquiries");
}

// Adds a private note. Notes are never shown to the enquirer.
export async function addEnquiryNote(formData: FormData) {
  await requireToken();
  const id = enquiryId(formData);
  const body = String(formData.get("body") ?? "").trim().slice(0, 2000);
  if (!id || !body) return;
  await query("INSERT INTO enquiry_notes (enquiry_id, body) VALUES (?, ?)", [id, body]);
  revalidatePath("/admin/enquiries");
}

// Moves a declined or closed enquiry back to New. A reason is required, and it is kept in the history.
export async function reopenEnquiry(formData: FormData) {
  await requireToken();
  const id = enquiryId(formData);
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 500);
  if (!id || !reason) return;
  const current = await query<{ status: string }>("SELECT status FROM enquiries WHERE id = ?", [id]);
  const from = current[0]?.status;
  if (!from || !isEnquiryStatus(from) || !REOPENABLE_STATUSES.includes(from)) return;
  await query("UPDATE enquiries SET status = 'New', handled = 0 WHERE id = ?", [id]);
  await query("INSERT INTO enquiry_history (enquiry_id, from_status, to_status, reason) VALUES (?, ?, 'New', ?)", [
    id,
    from,
    `Reopened: ${reason}`,
  ]);
  revalidatePath("/admin/enquiries");
}
