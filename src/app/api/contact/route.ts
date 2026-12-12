import { NextResponse } from "next/server";
import { siteConfig } from "@/data/site-config";
import { getPool } from "@/lib/db";
import { isSpamHoneypot, validateEnquiry, type EnquiryInput } from "@/lib/validation";

const MAX_BODY_BYTES = 20_000;

/**
 * Server-side enquiry handler (PRD §6.6, §13).
 * - Validates again on the server; client validation is never trusted.
 * - Saves every valid enquiry to the enquiries table, so it shows in the back office.
 * - Sends an email alert through the Formspree endpoint held in FORMSPREE_ENDPOINT. This is required: if the alert fails, the saved copy is removed and the visitor is asked to try again. The endpoint never reaches the browser.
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

  const result = validateEnquiry(input);
  if (!result.ok) {
    return NextResponse.json({ ok: false, message: "Please correct the highlighted fields.", errors: result.errors }, { status: 422 });
  }

  // The email alert is required. Without it configured, the form is not available.
  const endpoint = siteConfig.formspreeEndpoint;
  if (!endpoint) {
    return NextResponse.json(
      {
        ok: false,
        message: siteConfig.email
          ? `The enquiry form is not available right now. Please email ${siteConfig.email} directly.`
          : "The enquiry form is not available right now. Please try again later.",
      },
      { status: 503 },
    );
  }

  const e = result.data;
  const failed = NextResponse.json(
    { ok: false, message: "Your enquiry could not be sent. Your details are still here, so please try again." },
    { status: 502 },
  );

  // Save to the back office, then send the alert. If the alert fails, the saved copy is removed,
  // so the visitor can retry without creating duplicates.
  let enquiryId: number;
  try {
    const [header] = await getPool().query(
      `INSERT INTO enquiries (full_name, email, company, building, website, location, service_required,
         project_stage, budget_range, project_description, preferred_currency)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [e.fullName, e.email, e.company, e.building, e.website, e.location, e.serviceRequired,
        e.projectStage, e.budgetRange, e.projectDescription, e.preferredCurrency],
    ) as unknown as [{ insertId: number }];
    enquiryId = header.insertId;
  } catch (error) {
    console.error("[contact] Could not save enquiry.", error instanceof Error ? error.name : "unknown");
    return failed;
  }

  try {
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        ...e,
        _subject: `New enquiry: ${e.serviceRequired} from ${e.fullName}`,
        _replyto: e.email,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!upstream.ok) throw new Error(`Email alert responded with status ${upstream.status}.`);
  } catch (error) {
    console.error("[contact] Email alert failed.", error instanceof Error ? error.name : "unknown");
    await getPool().query("DELETE FROM enquiries WHERE id = ?", [enquiryId]).catch(() => undefined);
    return failed;
  }

  return NextResponse.json({ ok: true, message: "Thank you for reaching out. Your enquiry has been received." });
}

export function GET() {
  return NextResponse.json({ ok: false, message: "Method not allowed." }, { status: 405 });
}
