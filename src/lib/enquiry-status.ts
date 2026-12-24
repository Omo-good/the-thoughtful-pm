/** The enquiry status model from the approved PRD. Shared by the admin page and its actions. */
export const ENQUIRY_STATUSES = [
  "New",
  "Under Review",
  "Contacted",
  "Qualified",
  "Proposal Sent",
  "Accepted",
  "Declined",
  "Closed – No Engagement",
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

/** Statuses the owner can set by hand. Proposal Sent and Accepted come from the proposal flow. */
export const MANUAL_STATUSES: EnquiryStatus[] = [
  "New",
  "Under Review",
  "Contacted",
  "Qualified",
  "Declined",
  "Closed – No Engagement",
];

/** Statuses that a reopen can move back to New. */
export const REOPENABLE_STATUSES: EnquiryStatus[] = ["Declined", "Closed – No Engagement"];

export function isEnquiryStatus(value: string): value is EnquiryStatus {
  return (ENQUIRY_STATUSES as readonly string[]).includes(value);
}

export function isManualStatus(value: string): value is EnquiryStatus {
  return (MANUAL_STATUSES as readonly string[]).includes(value);
}
