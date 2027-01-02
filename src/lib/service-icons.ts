import "server-only";
import { query } from "@/lib/db";

export type CustomIcon = { key: string; name: string; url: string };

/** Icons uploaded in the back office. Empty until the service_icons migration has run. */
export async function listCustomIcons(): Promise<CustomIcon[]> {
  try {
    const rows = await query<{ icon_key: string; name: string; upload_url: string }>(
      "SELECT icon_key, name, upload_url FROM service_icons ORDER BY created_at ASC, icon_key ASC",
    );
    return rows.map((r) => ({ key: r.icon_key, name: r.name, url: r.upload_url }));
  } catch {
    return [];
  }
}
