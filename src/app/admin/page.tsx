import Link from "next/link";
import { requireToken } from "@/lib/admin";
import { query } from "@/lib/db";
import { money, isOverdue } from "@/lib/workspace";
import { inRange, resolveRange } from "@/lib/insights";

// A table that has not been created on the database yet reads as empty, so the dashboard still loads.
const safeQuery = <T,>(sql: string, params: unknown[] = []): Promise<T[]> =>
  query<T>(sql, params).catch((error: { code?: string }) => {
    if (error?.code === "ER_NO_SUCH_TABLE") return [] as T[];
    throw error;
  });

type Count = { status: string; n: number };
type Open = { id: number; currency: string; amount: string; status: string; due_date: Date | null; paid: string | number };
type Money = { currency: string; total: string | number };

/** Count for one status from a GROUP BY result. */
function countOf(rows: Count[], status: string): number {
  return rows.filter((r) => r.status === status).reduce((s, r) => s + Number(r.n), 0);
}

/** Money is always listed per currency. NGN and USD are never added together. */
function byCurrency(rows: { currency: string; total: number }[]): string {
  const order = ["NGN", "USD"];
  return [...rows]
    .sort((a, b) => order.indexOf(a.currency) - order.indexOf(b.currency))
    .map((r) => money(r.total, r.currency))
    .join(" · ");
}

const cardClass = "flex flex-col gap-2 rounded-[10px] border border-[rgba(28,24,19,0.36)] bg-ivory p-4 md:p-[18px]";
const rowClass = "flex items-center justify-between gap-3 py-2 text-sm text-charcoal first:pt-0 [&:not(:last-child)]:border-b [&:not(:last-child)]:border-[rgba(28,24,19,0.36)]";
const buttonClass = "inline-flex items-center rounded-lg border border-gold bg-ivory px-3.5 py-2 text-[13px] font-medium text-gold-deep hover:bg-[#F4ECDD]";

function Row({ label, value }: { label: string; value: string | number }) {
  return (
    <div className={rowClass}>
      <span>{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

function Tile({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5 rounded-[10px] border border-[rgba(28,24,19,0.36)] bg-ivory p-2.5 md:p-3">
      <span className="text-[12px] text-charcoal">{label}</span>
      <span className="font-display text-[20px] leading-none md:text-[24px]">{value}</span>
    </div>
  );
}

export default async function AdminDashboard() {
  await requireToken();
  const month = resolveRange({ period: "month" });

  const [enq, notify, prop, eng, inv, clients, openInv, pendingPay, revMonth, projects, services, propAcceptedMonth, enqMonth, receiptsMonth, paidInvMonth, settings] = await Promise.all([
    safeQuery<Count>("SELECT status, COUNT(*) AS n FROM enquiries GROUP BY status"),
    safeQuery<{ n: number }>("SELECT COUNT(*) AS n FROM enquiries WHERE notify_status <> 'sent'"),
    safeQuery<Count & { sent: string | number }>("SELECT status, COUNT(*) AS n, SUM(sent_at IS NOT NULL) AS sent FROM proposals GROUP BY status"),
    safeQuery<Count>("SELECT status, COUNT(*) AS n FROM engagements GROUP BY status"),
    safeQuery<Count>("SELECT status, COUNT(*) AS n FROM invoices GROUP BY status"),
    safeQuery<{ n: number }>("SELECT COUNT(*) AS n FROM clients"),
    safeQuery<Open>(
      `SELECT i.id, i.currency, i.amount, i.status, i.due_date,
              COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.invoice_id = i.id AND p.status = 'Verified'), 0) AS paid
       FROM invoices i WHERE i.status IN ('Issued', 'Partially Paid')`,
    ),
    safeQuery<{ n: number }>("SELECT COUNT(*) AS n FROM payments WHERE status = 'Pending Verification'"),
    safeQuery<Money>(`SELECT p.currency, COALESCE(SUM(p.amount), 0) AS total FROM payments p WHERE p.status = 'Verified'${inRange(month, "p.paid_on", "date").sql} GROUP BY p.currency`, inRange(month, "p.paid_on", "date").params),
    safeQuery<{ published: number; cover_url: string | null; featured: number }>("SELECT published, cover_url, featured FROM projects"),
    safeQuery<{ visible: number }>("SELECT visible FROM services"),
    safeQuery<{ n: number }>(`SELECT COUNT(*) AS n FROM proposals WHERE accepted_at IS NOT NULL${inRange(month, "accepted_at", "datetime").sql}`, inRange(month, "accepted_at", "datetime").params),
    safeQuery<{ n: number }>(`SELECT COUNT(*) AS n FROM enquiries WHERE 1 = 1${inRange(month, "created_at", "datetime").sql}`, inRange(month, "created_at", "datetime").params),
    safeQuery<{ n: number }>(`SELECT COUNT(*) AS n FROM receipts WHERE 1 = 1${inRange(month, "issued_at", "datetime").sql}`, inRange(month, "issued_at", "datetime").params),
    safeQuery<{ n: number }>(`SELECT COUNT(DISTINCT i.id) AS n FROM invoices i JOIN payments p ON p.invoice_id = i.id WHERE i.status = 'Paid' AND p.status = 'Verified'${inRange(month, "p.paid_on", "date").sql}`, inRange(month, "p.paid_on", "date").params),
    safeQuery<{ display_name: string }>("SELECT display_name FROM site_settings WHERE id = 1"),
  ]);

  const firstName = settings[0]?.display_name?.split(" ")[0] || "there";
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Africa/Lagos" }).format(new Date()));
  const greeting = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";

  // Open invoices: outstanding balance per currency, and the overdue count.
  const outstanding: Record<string, number> = {};
  let overdueCount = 0;
  const overdueTotal: Record<string, number> = {};
  for (const i of openInv) {
    const balance = Number(i.amount) - Number(i.paid);
    outstanding[i.currency] = (outstanding[i.currency] ?? 0) + balance;
    if (isOverdue(i.status, i.due_date)) {
      overdueCount += 1;
      overdueTotal[i.currency] = (overdueTotal[i.currency] ?? 0) + balance;
    }
  }
  const toList = (o: Record<string, number>) => Object.entries(o).map(([currency, total]) => ({ currency, total }));
  const outstandingText = byCurrency(toList(outstanding)) || "—";
  const receivedText = byCurrency(revMonth.map((r) => ({ currency: r.currency, total: Number(r.total) }))) || "—";

  const newEnquiries = countOf(enq, "New");
  const qualified = countOf(enq, "Qualified");
  const sentProposals = prop.find((r) => r.status === "Sent");
  const activeEng = countOf(eng, "Active");
  const completedEng = countOf(eng, "Completed");
  const liveProjects = projects.filter((p) => p.published).length;
  const draftProjects = projects.length - liveProjects;
  const noCover = projects.filter((p) => !p.cover_url).length;
  const homepage = projects.filter((p) => p.featured).length;
  const visibleServices = services.filter((s) => s.visible).length;

  return (
    <>
      <header className="hidden flex-col gap-4 md:flex md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-[11px] font-semibold text-gold-deep">Back office</span>
          <h1 className="mt-1.5 font-display text-[40px] font-normal leading-[1.1]">Good {greeting}, {firstName}</h1>
        </div>
        <Link href="/admin/enquiries" className={buttonClass}>
          Open enquiries
        </Link>
      </header>

      <div className="flex flex-col gap-3 md:hidden">
        <span className="text-[11px] font-semibold text-gold-deep">Back office</span>
        <h1 className="font-display text-[32px] font-normal leading-[1.1]">Good {greeting}, {firstName}</h1>
      </div>

      <section className={cardClass}>
        <h2 className="font-display text-[22px] font-normal">Pipeline</h2>
        <div className="grid grid-cols-3 gap-2 md:flex md:gap-2">
          <Tile label="Enquiry" value={newEnquiries} />
          <Tile label="Qualified" value={qualified} />
          <Tile label="Proposal" value={Number(sentProposals?.n ?? 0)} />
          <Tile label="Accepted" value={countOf(prop, "Accepted")} />
          <Tile label="Client" value={clients[0]?.n ?? 0} />
          <Tile label="Engagement" value={eng.reduce((s, r) => s + Number(r.n), 0)} />
          <Tile label="Invoice" value={inv.reduce((s, r) => s + Number(r.n), 0)} />
          <Tile label="Paid" value={countOf(inv, "Paid")} />
          <Tile label="Active" value={activeEng} />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        <section className={cardClass}>
          <h2 className="font-display text-[22px] font-normal">Take in enquiries</h2>
          <Row label="New enquiries" value={newEnquiries} />
          <Row label="Alerts not sent" value={notify[0]?.n ?? 0} />
          <div className="mt-1 flex flex-wrap gap-2">
            <Link href="/admin/enquiries" className={buttonClass}>Open enquiries</Link>
          </div>
        </section>

        <section className={cardClass}>
          <h2 className="font-display text-[22px] font-normal">Send proposals</h2>
          <Row label="Drafts" value={countOf(prop, "Draft")} />
          <Row label="Sent" value={countOf(prop, "Sent")} />
          <Row label="Awaiting acceptance" value={countOf(prop, "Acceptance Pending Verification")} />
          <Row label="Accepted" value={countOf(prop, "Accepted")} />
          <div className="mt-1 flex flex-wrap gap-2">
            <Link href="/admin/proposals" className={buttonClass}>Open proposals</Link>
          </div>
        </section>

        <section className={cardClass}>
          <h2 className="font-display text-[22px] font-normal">Deliver engagements</h2>
          <Row label="Clients" value={clients[0]?.n ?? 0} />
          <Row label="Active" value={activeEng} />
          <Row label="Completed" value={completedEng} />
          <div className="mt-1 flex flex-wrap gap-2">
            <Link href="/admin/engagements" className={buttonClass}>Open engagements</Link>
            <Link href="/admin/clients" className={buttonClass}>Clients</Link>
          </div>
        </section>

        <section className={cardClass}>
          <h2 className="font-display text-[22px] font-normal">Get paid</h2>
          <Row label="Outstanding" value={outstandingText} />
          <Row label="Overdue" value={overdueCount} />
          <Row label="Payments to verify" value={pendingPay[0]?.n ?? 0} />
          <Row label="Received this month" value={receivedText} />
          <div className="mt-1 flex flex-wrap gap-2">
            <Link href="/admin/payments" className={buttonClass}>Verify payments</Link>
            <Link href="/admin/invoices" className={buttonClass}>Invoices</Link>
          </div>
        </section>

        <section className={cardClass}>
          <h2 className="font-display text-[22px] font-normal">Keep the website current</h2>
          <Row label="Services" value={`${services.length} listed, ${visibleServices} visible`} />
          <Row label="Projects" value={`${liveProjects} live, ${draftProjects} draft, ${noCover} missing a cover`} />
          <Row label="Homepage projects" value={`${homepage} of 3 selected`} />
          <Row label="Privacy policy" value="Last updated 26 November 2026" />
          <div className="mt-1 flex flex-wrap gap-2">
            <Link href="/admin/projects" className={buttonClass}>Projects</Link>
            <Link href="/admin/services" className={buttonClass}>Services</Link>
            <Link href="/admin/insights" className={buttonClass}>Insights</Link>
          </div>
        </section>

        <section className={cardClass}>
          <h2 className="font-display text-[22px] font-normal">Review the month</h2>
          <Row label="Enquiries" value={enqMonth[0]?.n ?? 0} />
          <Row label="Proposals accepted" value={propAcceptedMonth[0]?.n ?? 0} />
          <Row label="Invoices paid" value={paidInvMonth[0]?.n ?? 0} />
          <Row label="Receipts issued" value={receiptsMonth[0]?.n ?? 0} />
          <div className="mt-1 flex flex-wrap gap-2">
            <Link href="/admin/reports" className={buttonClass}>Open reports</Link>
          </div>
        </section>
      </div>
    </>
  );
}
