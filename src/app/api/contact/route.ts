import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { sendEnquiryAlert } from "@/lib/enquiry-alerts";
import { getEnquiryOptions, getServices } from "@/lib/back-office";
import { isSpamHoneypot, validateEnquiry, type EnquiryInput } from "@/lib/validation";

const MAX_BODY_BYTES = 20_000;

/**
 * Server-side enquiry handler (PRD §6.6, §13).
 * - Validates again on the server; client validation is never trusted.
 * - Saves every valid enquiry to the enquiries table, so it shows in the back office.
 * - Sends an email alert through the SMTP mailbox configured in SMTP_* and ALERT_TO. The alert is a notification: if it fails, the enquiry is kept and marked for resend in the back office. Credentials never reach the browser.
 * - Returns a generic success for honeypot hits, without forwarding them.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, message: "That enquiry is too large to send. Please shorten it and try again." }, { status: 413 });
  }

  let input: EnquiryInput;
  try {
    input = JSON.parse(raw) as EnquiryInput;
  } catch {
    return NextResponse.json({ ok: false, message: "We could not read that enquiry. Please try again." }, { status: 400 });
  }

  if (isSpamHoneypot(input)) {
    return NextResponse.json({ ok: true, message: "Thank you for reaching out." });
  }

  // Services come from the back office, so a service added there is accepted here too.
  const services = await getServices();
  const enquiryOptions = await getEnquiryOptions();
  const result = validateEnquiry(input, [...services.map((s) => s.enquiryValue), ...enquiryOptions]);
  if (!result.ok) {
    return NextResponse.json({ ok: false, message: "Please correct the highlighted fields.", errors: result.errors }, { status: 422 });
  }

  const e = result.data;
  const failed = NextResponse.json(
    { ok: false, message: "Your enquiry could not be sent. Your details are still here, so please try again." },
    { status: 502 },
  );

  // Save first. Once the row is written, the enquiry is kept whatever happens to the email.
  let enquiryId: number;
  try {
    const [header] = await getPool().query(
      `INSERT INTO enquiries (full_name, email, company, building, website, location, service_required,
         project_stage, budget_range, project_description, preferred_currency, notify_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [e.fullName, e.email, e.company, e.building, e.website, e.location, e.serviceRequired,
        e.projectStage, e.budgetRange, e.projectDescription, e.preferredCurrency],
    ) as unknown as [{ insertId: number }];
    enquiryId = header.insertId;
  } catch (error) {
    console.error("[contact] Could not save enquiry.", error instanceof Error ? error.name : "unknown");
    return failed;
  }

  // Notify. A failure is recorded on the enquiry and does not change the visitor's result.
  await sendEnquiryAlert(enquiryId);

  return NextResponse.json({ ok: true, message: "Thank you for reaching out. Your enquiry has been received." });
}

export function GET() {
  return NextResponse.json({ ok: false, message: "Method not allowed." }, { status: 405 });
}
