import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { query } from "@/lib/db";

/**
 * Admin session helpers. The owner signs in with the password stored in admin_users, and a
 * signed session token is kept in an HTTP-only cookie. That token is the only thing that
 * grants admin access.
 */

export const ADMIN_COOKIE = "tp_admin";
const SESSION_SECONDS = 60 * 60 * 12;

/** Passwords are stored as scrypt hashes: "scrypt$<salt>$<hash>". */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  return `scrypt$${salt}$${scryptSync(password, salt, 64).toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, salt, expected.length);
  return timingSafeEqual(actual, expected);
}

function sessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET ?? "";
  if (secret.length < 32) throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters");
  return secret;
}

/** Session token: base64url(payload) + "." + HMAC-SHA256 signature. */
export function createSession(email: string): string {
  const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + SESSION_SECONDS * 1000 })).toString("base64url");
  const sig = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySession(token: string): { email: string } | null {
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { email: string; exp: number };
  return data.exp > Date.now() ? { email: data.email } : null;
}
export async function currentToken(): Promise<string | null> {
  return (await cookies()).get(ADMIN_COOKIE)?.value ?? null;
}

/** Use at the top of every admin page or action: sends signed-out visitors to the login. */
export async function requireToken(): Promise<string> {
  const token = await currentToken();
  if (!token || !verifySession(token)) redirect("/admin/login");
  return token;
}

export async function signInWithPassword(email: string, password: string) {
  const rows = await query<{ password_hash: string }>("SELECT password_hash FROM admin_users WHERE email = ?", [email]);
  if (rows.length === 0 || !verifyPassword(password, rows[0].password_hash)) return null;
  return { access_token: createSession(email), expires_in: SESSION_SECONDS };
}

/** Converts TINYINT flags to booleans so pages can use them directly. */
export function asBools<T extends Record<string, unknown>>(row: T | undefined, keys: string[]): T | undefined {
  if (!row) return row;
  const out = { ...row } as Record<string, unknown>;
  for (const k of keys) out[k] = Boolean(out[k]);
  return out as T;
}

/** Columns that hold JSON, keyed by the field name the forms use. */
const JSON_COLUMNS: Record<string, string> = {
  screenshots: "screenshots_json",
  users: "users_json",
  decisions: "decisions_json",
  highlights: "highlights_json",
  deliverables: "deliverables_json",
};

const UPDATABLE: Record<string, string[]> = {
  projects: [
    "name", "tagline", "category", "platform", "role", "status", "status_note", "featured", "sort_order",
    "cover_url", "cover_alt", "hero_url", "hero_alt", "role_image_url", "seo_description", "problem",
    "users", "my_role", "decisions", "challenges", "outcome", "product_url", "store_url", "highlights",
    "screenshots", "published", "strategy", "written_sections",
  ],
  services: [
    "name", "short_name", "target_customer", "problem", "deliverables", "price_ngn", "price_usd", "price_unit",
    "duration", "cta_label", "enquiry_value", "note", "sort_order", "visible", "accepting", "fee_basis",
    "payment_arrangement", "show_price", "show_on_home", "icon_key", "how_it_works",
  ],
  site_settings: [
    "display_name", "brand_name", "email", "linkedin", "notification_email", "open_to_projects", "show_insights",
    "show_prices", "default_description", "portrait_url", "portrait_alt", "home_portrait_url", "home_portrait_alt",
    "about_second_url", "about_second_alt",
  ],
};

/**
 * Updates one row. Only whitelisted fields are written; updated_at is set by the database.
 * Table and key names come from code, never from user input.
 */
export async function updateRow(table: keyof typeof UPDATABLE, keyColumn: string, key: string | number, body: Record<string, unknown>) {
  const sets: string[] = [];
  const params: unknown[] = [];
  for (const field of UPDATABLE[table]) {
    if (!(field in body)) continue;
    const value = body[field];
    const column = JSON_COLUMNS[field] ?? field;
    sets.push(`\`${column}\` = ?`);
    params.push(value !== null && typeof value === "object" ? JSON.stringify(value) : value);
  }
  if (sets.length === 0) return true;
  sets.push("`updated_at` = NOW()");
  await query(`UPDATE \`${table}\` SET ${sets.join(", ")} WHERE \`${keyColumn}\` = ?`, [...params, key]);
  return true;
}

const UPLOAD_MAX_BYTES = 8 * 1024 * 1024;
const UPLOAD_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

/** Stores an uploaded image in the uploads table. Returns its site URL, or null if it was refused. */
export async function uploadImage(slug: string, file: File): Promise<string | null> {
  if (!UPLOAD_TYPES.has(file.type) || file.size === 0 || file.size > UPLOAD_MAX_BYTES) return null;
  const id = `${slug.replace(/[^a-z0-9-]/gi, "").slice(0, 40) || "image"}-${randomBytes(9).toString("base64url")}`;
  const data = Buffer.from(await file.arrayBuffer());
  await query("INSERT INTO uploads (id, mime, data) VALUES (?, ?, ?)", [id, file.type, data]);
  return `/uploads/${id}`;
}
