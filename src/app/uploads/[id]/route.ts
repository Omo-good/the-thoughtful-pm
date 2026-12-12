import { query } from "@/lib/db";

/** Serves an image uploaded through the back office, stored in the uploads table. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-z0-9-]{1,80}$/i.test(id)) return new Response("Not found", { status: 404 });

  const rows = await query<{ mime: string; data: Buffer }>("SELECT mime, data FROM uploads WHERE id = ?", [id]);
  if (rows.length === 0) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(rows[0].data), {
    headers: {
      "Content-Type": rows[0].mime,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
