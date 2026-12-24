import Link from "next/link";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { Badge, Empty, PageHead, table, td, th } from "../ui";

type Row = { id: number; name: string; kind: string; email: string | null; status: string; engagements: number };

export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireToken();
  const sp = await searchParams;
  const status = ["Active", "Past", "Archived"].includes(sp.status ?? "") ? sp.status : "";
  const rows = await query<Row>(
    `SELECT c.id, c.name, c.kind, c.email, c.status, (SELECT COUNT(*) FROM engagements e WHERE e.client_id = c.id) AS engagements
     FROM clients c WHERE (? = '' OR c.status = ?) ORDER BY c.created_at DESC, c.id DESC LIMIT 300`,
    [status, status],
  );
  const tone = (s: string) => (s === "Active" ? "green" : "muted") as "green" | "muted";

  return (
    <>
      <PageHead kickerText="Relationships" title="Clients">
        <p className="text-sm text-[#5C5244]">Clients are created when an acceptance is verified. Matched by email, so no duplicates.</p>
      </PageHead>
      <nav className="flex flex-wrap gap-2 text-sm">
        {["", "Active", "Past", "Archived"].map((s) => (
          <Link key={s || "all"} href={s ? `/admin/clients?status=${s}` : "/admin/clients"} className={`border px-3 py-1 ${status === s ? "border-gold bg-white text-gold-deep" : "border-[#DCCDB2] text-[#5C5244]"}`}>
            {s || "All"}
          </Link>
        ))}
      </nav>
      {rows.length === 0 ? (
        <Empty>No clients yet. A client appears here once an accepted proposal is verified.</Empty>
      ) : (
        <div className="overflow-x-auto bg-white">
          <table className={table}>
            <thead>
              <tr>
                <th className={th}>Client</th>
                <th className={th}>Type</th>
                <th className={th}>Email</th>
                <th className={th}>Engagements</th>
                <th className={th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td className={td}><Link href={`/admin/clients/${c.id}`} className="text-gold underline underline-offset-4">{c.name}</Link></td>
                  <td className={td}>{c.kind}</td>
                  <td className={td}>{c.email ?? ""}</td>
                  <td className={td}>{c.engagements}</td>
                  <td className={td}><Badge tone={tone(c.status)}>{c.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
