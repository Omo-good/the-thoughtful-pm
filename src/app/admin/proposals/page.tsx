import Link from "next/link";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { money, dateText } from "@/lib/workspace";
import { Badge, Empty, Notice, PageHead, button, card, field, label, table, td, th } from "../ui";
import { createProposal } from "../workspace-actions";

type Row = {
  id: number;
  enquiry_id: number;
  version: number;
  status: string;
  service_name: string;
  currency: string;
  fee: string;
  sent_at: Date | null;
  full_name: string;
};
type Eligible = { id: number; full_name: string; service_required: string };

const tone = (s: string) => (s === "Accepted" ? "green" : s === "Declined" || s === "Acceptance Pending Verification" ? "terra" : s === "Superseded" ? "muted" : "gold");

export default async function ProposalsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireToken();
  const sp = await searchParams;
  const rows = await query<Row>(
    `SELECT p.id, p.enquiry_id, p.version, p.status, p.service_name, p.currency, p.fee, p.sent_at, e.full_name
     FROM proposals p JOIN enquiries e ON e.id = p.enquiry_id ORDER BY p.created_at DESC, p.id DESC LIMIT 200`,
  );
  // Enquiries that are past the first conversation and can have a proposal started.
  const eligible = await query<Eligible>(
    `SELECT id, full_name, service_required FROM enquiries
     WHERE status IN ('Under Review', 'Contacted', 'Qualified', 'New') ORDER BY created_at DESC LIMIT 100`,
  );

  return (
    <>
      <PageHead kickerText="Pipeline" title="Proposals">
        <p className="text-sm text-[#5C5244]">{rows.length === 0 ? "No proposals yet." : `${rows.length} proposal versions, newest first.`}</p>
      </PageHead>
      <Notice saved={sp.saved} error={sp.error} />

      <form action={createProposal} className={`${card} md:flex-row md:items-end`}>
        <label className="flex flex-1 flex-col gap-1">
          <span className={label}>Start a proposal from an enquiry</span>
          <select name="enquiry_id" required className={field} defaultValue="">
            <option value="" disabled>
              Choose an enquiry
            </option>
            {eligible.map((e) => (
              <option key={e.id} value={e.id}>
                {e.full_name} · {e.service_required}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className={button} disabled={eligible.length === 0}>
          New proposal
        </button>
      </form>

      {rows.length === 0 ? (
        <Empty href="/admin/enquiries" action="Go to enquiries">
          Proposals appear here once you start one from a qualified enquiry.
        </Empty>
      ) : (
        <div className="overflow-x-auto bg-white">
          <table className={table}>
            <thead>
              <tr>
                <th className={th}>Client enquiry</th>
                <th className={th}>Version</th>
                <th className={th}>Service</th>
                <th className={th}>Fee</th>
                <th className={th}>Status</th>
                <th className={th}>Sent</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className={td}>
                    <Link href={`/admin/proposals/${r.id}`} className="text-gold underline underline-offset-4">
                      {r.full_name}
                    </Link>
                  </td>
                  <td className={td}>v{r.version}</td>
                  <td className={td}>{r.service_name}</td>
                  <td className={td}>{Number(r.fee) > 0 ? money(r.fee, r.currency) : "Not set"}</td>
                  <td className={td}>
                    <Badge tone={tone(r.status)}>{r.status}</Badge>
                  </td>
                  <td className={td}>{dateText(r.sent_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
