import Link from "next/link";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { money, dateText } from "@/lib/workspace";
import { Notice } from "../ui";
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

// Filter tabs, as on the Proposals board.
const tabs = [
  { key: "all", label: "All" },
  { key: "draft", label: "Draft" },
  { key: "sent", label: "Sent" },
  { key: "pending", label: "Acceptance pending" },
  { key: "accepted", label: "Accepted" },
  { key: "superseded", label: "Superseded" },
];

const matches: Record<string, (status: string) => boolean> = {
  all: () => true,
  draft: (s) => s === "Draft",
  sent: (s) => s === "Sent",
  pending: (s) => s === "Acceptance Pending Verification",
  accepted: (s) => s === "Accepted",
  superseded: (s) => s === "Superseded",
};

const statusText = (s: string) => (s === "Acceptance Pending Verification" ? "Acceptance pending" : s);
const reference = (id: number) => `PRP-${String(id).padStart(3, "0")}`;
const kicker = "text-[11px] font-semibold tracking-[0.2em] text-[#7a5219]";
const pill = "whitespace-nowrap rounded-full border border-[#7a5219] px-2 py-[3px] text-xs text-[#7a5219]";
const button = "inline-flex h-10 cursor-pointer items-center bg-gold px-5 text-[13px] font-medium text-ivory hover:bg-gold-deep";
const field = "border border-[rgba(28,24,19,0.36)] bg-ivory px-3.5 py-2.5 text-sm font-normal";

export default async function ProposalsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; status?: string }> }) {
  await requireToken();
  const sp = await searchParams;
  const active = tabs.some((t) => t.key === sp.status) ? (sp.status as string) : "all";

  const rows = await query<Row>(
    `SELECT p.id, p.enquiry_id, p.version, p.status, p.service_name, p.currency, p.fee, p.sent_at, e.full_name
     FROM proposals p JOIN enquiries e ON e.id = p.enquiry_id ORDER BY p.created_at DESC, p.id DESC LIMIT 200`,
  );
  // Enquiries past the first conversation: a proposal can be started from one.
  const eligible = await query<Eligible>(
    `SELECT id, full_name, service_required FROM enquiries
     WHERE status IN ('Under Review', 'Contacted', 'Qualified', 'New') ORDER BY created_at DESC LIMIT 100`,
  );
  const shown = rows.filter((r) => matches[active](r.status));
  const feeText = (r: Row) => (Number(r.fee) > 0 ? money(r.fee, r.currency) : "Not set");

  return (
    <div className="flex flex-col gap-[18px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className={kicker}>Offers</div>
          <h1 className="mt-1.5 font-display text-[40px] font-normal leading-[1.1]">Proposals</h1>
        </div>
        <details className="relative">
          <summary className={`${button} list-none`}>New proposal</summary>
          <form action={createProposal} className="absolute right-0 z-10 mt-3 flex w-[300px] flex-col gap-3 bg-ivory p-5 shadow-sm">
            <label className="flex flex-col gap-2 text-[13px] font-medium">
              Start from an enquiry
              <select name="enquiry_id" required className={field} defaultValue="">
                <option value="" disabled>Choose an enquiry</option>
                {eligible.map((e) => (
                  <option key={e.id} value={e.id}>{e.full_name} · {e.service_required}</option>
                ))}
              </select>
            </label>
            <button type="submit" className={`${button} w-fit`} disabled={eligible.length === 0}>Start proposal</button>
          </form>
        </details>
      </div>

      <Notice saved={sp.saved} error={sp.error} />

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={t.key === "all" ? "/admin/proposals" : `/admin/proposals?status=${t.key}`}
            className={`border px-3 py-1.5 text-[13px] ${active === t.key ? "border-gold bg-[rgba(154,107,47,0.14)] text-[#7a5219]" : "border-[rgba(28,24,19,0.36)]"}`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="text-sm text-[#5C5244]">{rows.length === 0 ? "Proposals appear here once you start one from a qualified enquiry." : "No proposals in this view."}</p>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-[10px] border border-[rgba(28,24,19,0.36)] bg-ivory md:block">
            <div className="grid grid-cols-[1.4fr_1.6fr_0.6fr_1fr_1.2fr] gap-3 border-b border-[rgba(28,24,19,0.36)] px-[18px] py-3 text-[11px] tracking-[0.12em] text-charcoal">
              <span>Proposal</span><span>Client and service</span><span>Version</span><span>Fee</span><span>Status</span>
            </div>
            {shown.map((r) => (
              <Link key={r.id} href={`/admin/proposals/${r.id}`} className="grid grid-cols-[1.4fr_1.6fr_0.6fr_1fr_1.2fr] items-center gap-3 border-b border-[rgba(28,24,19,0.36)] px-[18px] py-3.5 text-sm last:border-b-0 hover:bg-[rgba(154,107,47,0.06)]">
                <span>
                  <b className="font-semibold">{reference(r.id)}</b>
                  <span className="block text-xs text-[#5C5244]">{r.sent_at ? `Sent ${dateText(r.sent_at)}` : "Not sent"}</span>
                </span>
                <span>{r.full_name} · {r.service_name}</span>
                <span>v{r.version}</span>
                <span>{feeText(r)}</span>
                <span><span className={pill}>{statusText(r.status)}</span></span>
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {shown.map((r) => (
              <Link key={r.id} href={`/admin/proposals/${r.id}`} className="flex flex-col gap-1.5 border border-[rgba(28,24,19,0.36)] bg-ivory p-4 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <span className="font-medium">{r.full_name}</span>
                  <span className="whitespace-nowrap">{feeText(r)}</span>
                </div>
                <span className="text-xs text-[#5C5244]">{r.service_name} · {reference(r.id)}</span>
                <span className="text-xs">v{r.version} · {statusText(r.status)}{r.sent_at ? ` · sent ${dateText(r.sent_at)}` : ""}</span>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
