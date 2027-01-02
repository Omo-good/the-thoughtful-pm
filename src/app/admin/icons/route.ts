import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { requireToken, uploadImage } from "@/lib/admin";
import { query } from "@/lib/db";

const ICON_TYPES = new Set(["image/png", "image/webp"]);

/** Saves an uploaded service icon. Returns the new icon so the picker can select it. */
export async function POST(request: Request) {
  await requireToken();
  const form = await request.formData();
  const name = String(form.get("name") ?? "").trim().slice(0, 60);
  const file = form.get("file");
  if (!name) return NextResponse.json({ error: "Add a name for the icon." }, { status: 400 });
  if (!(file instanceof File) || !ICON_TYPES.has(file.type)) {
    return NextResponse.json({ error: "Use a PNG or WebP file." }, { status: 400 });
  }
  const url = await uploadImage("icon", file);
  if (!url) return NextResponse.json({ error: "The file is too large. Use one under 8 MB." }, { status: 400 });

  const key = `c-${randomBytes(4).toString("hex")}`;
  try {
    await query("INSERT INTO service_icons (icon_key, name, upload_url) VALUES (?, ?, ?)", [key, name, url]);
  } catch {
    return NextResponse.json({ error: "The icon could not be saved. Check the database setup." }, { status: 500 });
  }
  return NextResponse.json({ key, name, url });
}
