import Link from "next/link";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { ENGAGEMENT_STATUSES, money, dateText } from "@/lib/workspace";
import { Badge, Empty, PageHead, table, td, th } from "../ui";

type Row = { id: number; title: string; client: string; currency: string; fee: string; status: string; created_at: Date | null };

export default async function EngagementsPage() {
  await requireToken();
  const rows = await query<Row>(
    `SELECT e.id, e.title, c.name AS client, e.currency, e.fee, e.status, e.created_at
     FROM engagements e JOIN clients c ON c.id = e.client_id ORDER BY e.created_at DESC, e.id DESC LIMIT 300`,
  );
  const byStatus = ENGAGEMENT_STATUSES.map((s) => ({ s, n: rows.filter((r) => r.status === s).length })).filter((x) => x.n > 0);

  return (
    <>
      <PageHead kickerText="Work" title="Engagements">
        <p className="text-sm text-[#5C5244]">{rows.length === 0 ? "No engagements yet." : byStatus.map((x) => `${x.n} ${x.s.toLowerCase()}`).join(" · ")}</p>
      </PageHead>
      {rows.length === 0 ? (
        <Empty>An engagement is created when an accepted proposal is verified.</Empty>
      ) : (
        <div className="overflow-x-auto bg-white">
          <table className={table}>
            <thead><tr><th className={th}>Engagement</th><th className={th}>Client</th><th className={th}>Fee</th><th className={th}>Status</th><th className={th}>Created</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className={td}><Link href={`/admin/engagements/${r.id}`} className="text-gold underline underline-offset-4">{r.title}</Link></td>
                  <td className={td}>{r.client}</td>
                  <td className={td}>{money(r.fee, r.currency)}</td>
                  <td className={td}><Badge>{r.status}</Badge></td>
                  <td className={td}>{dateText(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
