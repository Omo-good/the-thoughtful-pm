import "server-only";
import { query } from "@/lib/db";
import { isMailConfigured, sendAlert } from "@/lib/mail";

type AlertRow = {
  id: number;
  full_name: string;
  email: string;
  company: string | null;
  building: string | null;
  website: string | null;
  location: string | null;
  service_required: string;
  project_stage: string | null;
  budget_range: string | null;
  project_description: string | null;
  preferred_currency: string | null;
};

function errorName(error: unknown): string {
  return (error instanceof Error ? error.name : "unknown").slice(0, 255);
}

/**
 * Sends the email alert for one saved enquiry and records the outcome.
 * The enquiry row is never deleted here: email is a notification, not a requirement for saving.
 * Returns true when the alert was sent.
 */
export async function sendEnquiryAlert(id: number): Promise<boolean> {
  const [row] = await query<AlertRow>(
    `SELECT id, full_name, email, company, building, website, location, service_required,
       project_stage, budget_range, project_description, preferred_currency
     FROM enquiries WHERE id = ?`,
    [id],
  );
  if (!row) return false;

  try {
    if (!isMailConfigured()) throw new Error("MailNotConfigured");
    await sendAlert({
      subject: `New enquiry: ${row.service_required} from ${row.full_name}`,
      replyTo: row.email,
      text: [
        `Name: ${row.full_name}`,
        `Email: ${row.email}`,
        `Company: ${row.company ?? ""}`,
        `Building: ${row.building ?? ""}`,
        `Website: ${row.website ?? ""}`,
        `Location: ${row.location ?? ""}`,
        `Service: ${row.service_required}`,
        `Project stage: ${row.project_stage ?? ""}`,
        `Budget: ${row.budget_range ?? ""}`,
        `Currency: ${row.preferred_currency ?? ""}`,
        "",
        row.project_description ?? "",
        "",
        `Saved in the back office as enquiry #${row.id}.`,
      ].join("\n"),
    });
    await query(
      "UPDATE enquiries SET notify_status = 'sent', notify_attempts = notify_attempts + 1, notify_error = NULL, notified_at = NOW() WHERE id = ?",
      [id],
    );
    return true;
  } catch (error) {
    console.error("[enquiry] Alert not sent.", errorName(error));
    await query(
      "UPDATE enquiries SET notify_status = 'failed', notify_attempts = notify_attempts + 1, notify_error = ? WHERE id = ?",
      [errorName(error), id],
    );
    return false;
  }
}
