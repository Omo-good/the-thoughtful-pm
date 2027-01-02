/**
 * Consulting services (PRD §6.3). Prices are indicative and are only displayed
 * when `siteConfig.pricing.showPrices` is true. Ask the Product Owner before changing amounts.
 */
export interface ServicePrice {
  ngn: string;
  usd: string;
  unit?: string;
}

/** Line icons available for a service. The default is used when a service has none. */
export const serviceIconKeys = ["document", "target", "search", "people", "mentor"] as const;
export type ServiceIconKey = (typeof serviceIconKeys)[number];

export interface Service {
  slug: string;
  name: string;
  shortName: string;
  /** One-line summary shown on the Services page. */
  summary: string;
  targetCustomer: string;
  problem: string;
  deliverables: string[];
  price: ServicePrice;
  duration: string | null;
  ctaLabel: string;
  /** Option value used on the contact form's "Service required" select. */
  enquiryValue: string;
  note?: string;
  /** How the engagement runs, shown in the service modal. Paragraphs are separated by a blank line. Edited in the back office. */
  howItWorks?: string | null;
  /** Icon on the Services card. Chosen in the back office. */
  icon?: ServiceIconKey | null;
  /** Uploaded icon, shown instead of the built-in one. */
  iconUrl?: string | null;
}

export const services: Service[] = [
  {
    slug: "prd-requirements-sprint",
    name: "PRD & Requirements Sprint",
    shortName: "PRD Sprint",
    summary: "Turn a product idea into clear requirements that developers and designers can build from.",
    targetCustomer: "Founders and development teams with product ideas or poorly documented requirements.",
    problem: "Unclear requirements lead to confusion, misalignment and inefficient development.",
    deliverables: [
      "Product overview",
      "Product objectives",
      "Problem statement",
      "Target users",
      "Functional requirements",
      "Non-functional requirements where applicable",
      "User stories",
      "Acceptance criteria",
      "Feature prioritisation",
      "Scope definition",
      "Development-ready documentation",
    ],
    price: { ngn: "₦75,000", usd: "$150" },
    duration: "5–7 working days",
    ctaLabel: "Request This Service",
    enquiryValue: "PRD & Requirements Sprint",
    icon: "document",
    howItWorks: "We start by learning about your product, your users and the problem you are solving.\n\nWe then agree the objectives and priorities, and turn them into requirements, user stories and acceptance criteria that developers and designers can build from.\n\nThe sprint takes 5–7 working days and ends with a development-ready document you can hand over.",
  },
  {
    slug: "product-discovery-mvp",
    name: "Product Discovery & MVP Planning",
    shortName: "Discovery & MVP",
    summary: "Understand the problem you're solving, find the opportunities worth pursuing, and decide what the first release should contain.",
    targetCustomer: "Founders preparing to build a digital product.",
    problem: "Unclear product requirements and difficulty defining MVP scope.",
    deliverables: [
      "Discovery session",
      "Problem definition",
      "Target user definition",
      "Assumptions and risks",
      "User journey mapping",
      "Feature identification",
      "Feature prioritisation",
      "MVP scope",
      "Initial product roadmap",
      "Product recommendations",
    ],
    price: { ngn: "₦100,000", usd: "$250" },
    duration: "7–10 working days",
    ctaLabel: "Plan My MVP",
    enquiryValue: "Product Discovery & MVP Planning",
    icon: "target",
    howItWorks: "We begin by understanding the business, the users and the challenges behind the idea.\n\nNext we define the problem and the opportunities worth pursuing, then agree what the first release should and should not include.\n\nThe work takes 7–10 working days and ends with a focused MVP plan and a prioritised roadmap.",
  },
  {
    slug: "product-audit",
    name: "Product Audit",
    shortName: "Product Audit",
    summary: "Review an existing digital product and identify what to improve first.",
    targetCustomer: "Businesses with existing digital products.",
    problem: "Poor product experience and unclear product direction.",
    deliverables: [
      "Product review",
      "Onboarding assessment",
      "User experience observations",
      "Navigation assessment",
      "Feature gap analysis",
      "Product friction identification",
      "Prioritised recommendations",
      "Improvement roadmap",
    ],
    price: { ngn: "₦50,000", usd: "$100" },
    duration: "3–5 working days",
    ctaLabel: "Request an Audit",
    enquiryValue: "Product Audit",
    icon: "search",
    howItWorks: "We review the product as it is today, looking at how it works for users and where it falls short.\n\nWe then identify the gaps, explain what each one costs, and rank the improvements by value and effort.\n\nThe audit takes 3–5 working days and ends with a clear report of findings and next steps.",
  },
  {
    slug: "fractional-product-management",
    name: "Fractional Product Management",
    shortName: "Fractional PM",
    summary: "Ongoing product direction and execution support, without hiring a full-time Product Manager.",
    targetCustomer: "Startups and growing businesses that need ongoing Product Management support.",
    problem: "Limited Product Management resources and uncertainty about prioritisation.",
    deliverables: [
      "Backlog management",
      "Product prioritisation",
      "Sprint planning support",
      "Requirements management",
      "Developer coordination",
      "Stakeholder communication",
      "Product documentation",
      "Progress reporting",
    ],
    price: { ngn: "₦200,000", usd: "$500", unit: "per month" },
    duration: null,
    ctaLabel: "Discuss an Engagement",
    enquiryValue: "Fractional Product Management",
    icon: "people",
    howItWorks: "We agree the goals, the priorities and how we will work together at the start.\n\nI then lead the product work week to week, supporting decisions, planning, requirements and delivery with your team.\n\nWe review outcomes regularly and decide together what comes next.",
    note: "Engagement hours, availability, scope and responsibilities are agreed before commencement.",
  },
  {
    slug: "product-management-mentorship",
    name: "Product Management Mentorship",
    shortName: "Mentorship",
    summary: "Practical guidance for aspiring and early-career PMs to grow their skills and confidence.",
    targetCustomer: "[to confirm]",
    problem: "[to confirm]",
    deliverables: ["[to confirm]"],
    price: { ngn: "[to confirm]", usd: "[to confirm]" },
    duration: null,
    ctaLabel: "Request This Service",
    enquiryValue: "Product Management Mentorship",
    howItWorks: null,
    icon: "mentor",
  },
];

export function findService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}

export function findServiceByEnquiryValue(value: string | null | undefined): Service | undefined {
  if (!value) return undefined;
  return services.find((s) => s.enquiryValue === value || s.slug === value);
}
