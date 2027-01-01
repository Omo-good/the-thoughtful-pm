/**
 * Portfolio case studies (PRD §6.4). Copy is deliberately short.
 * Only verified facts from the approved PRD are used.
 * `cover` is brand artwork, not product evidence. Replace it with real screenshots
 * when they are supplied, and add them to `screenshots`.
 */

export interface ProjectScreenshot {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface Project {
  slug: string;
  name: string;
  tag: string;
  tagline: string;
  role: string;
  platform: string | null;
  status: string;
  points: string[];
  cover: string;
  hero?: { src: string; alt: string } | null;
  roleImage?: { src: string; alt: string } | null;
  screenshots: ProjectScreenshot[];
  seoDescription: string;
  problem?: string | null;
  users?: { who: string; objective: string; measure: string } | null;
  myRole?: string | null;
  decisions?: { title: string; why: string }[];
  challenges?: string | null;
  outcome?: string | null;
  productUrl?: string | null;
  storeUrl?: string | null;
  featured?: boolean;
}

export const projects: Project[] = [
  {
    slug: "everwoven",
    name: "Everwoven",
    tag: "Relationships",
    tagline: "A courtship and marriage ecosystem for intentional relationships. Not a matchmaking platform.",
    role: "Product Lead",
    platform: "Landing page, app, admin",
    status: "Functional product. Core features in active use.",
    points: ["Three connected product surfaces", "Product direction and requirements", "Prioritised workflows and features"],
    cover: "",
    screenshots: [],
    seoDescription: "Everwoven case study: product leadership for a courtship and marriage ecosystem.",
    problem: "Courtship and marriage support often means matchmaking, not a space for intentional relationships. Everwoven is built around the relationship itself.",
    users: {
      who: "Christian singles and couples in Nigeria, launching in English",
      objective: "Support intentional courtship and marriage on a Christian-first platform",
      measure: "A successful pilot with friends who are in relationships, before a wider launch",
    },
    myRole: "Product lead on the PRD (draft v0.2): platform choice, brand direction, the partner chat design and the pilot plan.",
    challenges: "Building it without spending money while keeping it premium. Free tools were used, and the brand was settled early.",
    outcome: "Built and awaiting a pilot with friends. Not yet launched.",
    featured: true,
    decisions: [
      {
        title: "Build a PWA first, not a native app",
        why: "It avoids app store spending for now, runs on a free managed backend, and launches in Nigeria first.",
      },
      {
        title: "Put calls and voice notes inside a private partner chat",
        why: "There is no separate Voice tab in Our Space; the call button and voice notes live in the chat.",
      },
      {
        title: "Give it a premium, sophisticated identity",
        why: "People will pay to use it, so the E-heart monogram, teal, terracotta, coral and ivory palette, and Fraunces with Inter were chosen to feel premium.",
      },
    ],
  },
  {
    slug: "prayfirst",
    name: "PrayFirst",
    tag: "Faith",
    tagline: "A personal prayer and Bible reading app for daily scripture, prayer and testimony.",
    role: "Product Owner",
    platform: "Android",
    status: "Built and installed on a device. No adoption figures claimed.",
    points: ["One-year reading plan", "Prayer, reflection and testimony tracking", "Offline Bible content"],
    cover: "",
    screenshots: [],
    seoDescription: "PrayFirst case study: product ownership of an Android prayer and Bible reading app.",
    problem: "Opening distracting apps first pulls attention away from prayer and scripture. PrayFirst puts a prayer screen in front of them.",
    users: {
      who: "The owner, as the first user, and people who want a daily prayer habit",
      objective: "Finish all 66 books of the Bible in 365 days, with a prayer screen before chosen apps open",
      measure: "Days read against the plan, shown as a simple Day N of 365 counter",
    },
    myRole: "Product owner: drafted the PRD and set the MVP scope, including the decision to ship all modules together as version 1.",
    challenges: "Fitting a curated reading journey into a 365-day plan that covers all 66 books, with long passages like Psalm 119 read alone.",
    outcome: "Built and installed on the owner's phone. No adoption figures claimed.",
    decisions: [
      {
        title: "Show the prayer screen once per app, per day",
        why: "It appears before chosen apps open without repeating on every open.",
      },
      {
        title: "Ship all MVP modules together as version 1",
        why: "The prayer journal, testimonies and journey timeline were decided as one release.",
      },
      {
        title: "Use a curated 20-book reading order, then the rest of the Bible",
        why: "The curated order guides the first stage, and two books are read at a time, about two chapters each day.",
      },
    ],
  },
  {
    slug: "giftwyz",
    name: "Giftwyz",
    tag: "Gifting",
    tagline: "A platform to discover, select and send gifts, with a marketplace and AI gift assistant.",
    role: "Product Manager",
    platform: null,
    status: "Product definition and planning. Planned features are not shipped.",
    points: ["Wishlists and events", "Vendor marketplace and dashboards", "AI gift assistant and chat translation"],
    cover: "",
    screenshots: [],
    seoDescription: "Giftwyz case study: product management of a gifting platform and marketplace.",
    problem: "Gifting is hard to coordinate: events get missed, choosing a gift takes effort, and delivery is hard to arrange.",
    users: {
      who: "Giftwyzers, the people who give gifts to friends and family through wishlists and events",
      objective: "Make giving gifts simple, from event tracking through to delivery",
      measure: "Closed beta tester feedback, then an open beta planned for October to November 2026",
    },
    myRole: "Product manager: wrote the vendor portal, bill payments and gift card PRDs, and prepared the roadmap and revenue plan.",
    challenges: "Delivering gifts of every size, from small items to large cakes, on a new platform with no set shipping volume.",
    outcome: "Preparing for beta launch. Not yet public.",
    decisions: [
      {
        title: "Charge users a 1.5% service fee, with no vendor commission yet",
        why: "Revenue comes from the service fee, and commission stays off the website.",
      },
      {
        title: "Deliver through Shipbubble, with buyers choosing from the couriers",
        why: "Vendors must not deliver orders themselves, so delivery is handled through the platform.",
      },
      {
        title: "Launch delivery in Lagos first",
        why: "Delivery outside Lagos and abroad comes later, once the first market is working.",
      },
    ],
  },
  {
    slug: "gbejaqr",
    name: "GbejaQR",
    tag: "Cybersecurity / Digital Safety",
    tagline: "Scan with confidence. Stay protected from malicious QR codes.",
    role: "Product Manager",
    platform: "Web",
    status: "Now accepting beta sign-ups.",
    points: ["Pre-scan risk awareness", "Security-first positioning", "Beta-led validation"],
    cover: "",
    screenshots: [],
    seoDescription: "GbejaQR case study: product management of a QR code scanner that flags risky destinations before users open them.",
    problem: "Malicious actors can use QR codes to send users to phishing or fraudulent pages. Users usually cannot see where a code leads before opening it, which creates a security and trust gap.",
    users: {
      who: "Smartphone users who scan QR codes",
      objective: "A safer scanning experience that flags risky destinations before the user proceeds",
      measure: "Beta sign-ups, active beta users, QR scans and user feedback",
    },
    myRole: "Defined the product vision and scope, wrote the requirements, worked with developers, prioritised features and supported the beta.",
    productUrl: "https://gbejaqr.com",
    outcome: "[to confirm] Results, metrics and lessons learned. The product is accepting beta sign-ups.",
    decisions: [
      {
        title: "Security-first positioning",
        why: "Safety and trust are the core value, rather than presenting it as another QR scanner.",
      },
      {
        title: "Pre-scan awareness",
        why: "Users understand the risks before they open a destination.",
      },
      {
        title: "Beta-led validation",
        why: "Early sign-ups attract early adopters, gather feedback and validate the experience.",
      },
    ],
    featured: true,
  },
  {
    slug: "data2cash",
    name: "Data2Cash",
    tag: "Fintech / Telecommunications",
    tagline: "Buy data and turn part of it into wallet cash.",
    role: "Product Manager",
    platform: "Web and mobile app",
    status: "Launched. Over 5,000 active users within four months.",
    points: ["Rebate-based data purchasing", "Free-first onboarding", "Referral and sales rep model"],
    cover: "",
    screenshots: [],
    seoDescription: "Data2Cash case study: product management of a data purchase feature that converts part of data purchases into wallet cash.",
    problem: "Mobile data is a recurring cost for many Nigerians, especially students and heavy data users, and it returns nothing financially. The feature was meant to make those purchases more rewarding.",
    users: {
      who: "Cost-conscious, data-heavy young people, mainly students, plus sales representatives and team leads",
      objective: "Grow the feature, encourage repeat use and acquire customers through referrals",
      measure: "Active users, purchase transactions, repeat usage, cashback activity, referral acquisition and sales rep performance",
    },
    myRole: "Covered product development, user acquisition and growth, including value-proposition messaging, go-to-market direction, audience definition, institutional outreach, a remote sales rep model and building trust with first-time users.",
    productUrl: "https://samicsub.com/user/data2cash/d2c-info",
    outcome: "Launched, with over 5,000 active users within four months.",
    decisions: [
      {
        title: "Rebate-based data purchasing",
        why: "Users choose rebate units and convert part of their data into wallet cash.",
      },
      {
        title: "Free-first onboarding",
        why: "New users can try the feature without funding their wallet.",
      },
      {
        title: "Referral and sales rep model",
        why: "Reps earn from referred users' activity, and team leads earn from recruiting reps.",
      },
    ],
    featured: true,
  },
  {
    slug: "imoniv",
    name: "Imoniv",
    tag: "IT and cybersecurity",
    tagline: "Technology and cybersecurity solutions for a more secure digital future.",
    role: "Product Manager",
    platform: "Corporate website",
    status: "Corporate website launched and live.",
    points: ["Service-led website structure", "Credibility and trust", "Enquiry-focused experience"],
    cover: "",
    screenshots: [],
    seoDescription: "Imoniv case study: product management of a corporate website for an IT and cybersecurity company.",
    problem: "Businesses rely on technology, but finding reliable IT and cybersecurity providers is hard. Imoniv needed a stronger digital presence that explained its services and built credibility.",
    users: {
      who: "Businesses, SMEs, corporate organisations and decision-makers looking for IT and cybersecurity solutions",
      objective: "Build a credible online presence, communicate service offerings and generate qualified business enquiries",
      measure: "[to confirm] Enquiry numbers and other measured results",
    },
    myRole: "Defined the website requirements, structured the user experience, turned business needs into product requirements, prioritised features and worked with design and development teams.",
    productUrl: "https://www.imoniv.com/",
    outcome: "Corporate website launched and live. [to confirm] Enquiry numbers and other measured results.",
    decisions: [
      {
        title: "A business-focused structure that explains services",
        why: "Prospects find and understand the services first.",
      },
      {
        title: "Trust and credibility",
        why: "Professional presentation and clear messaging build confidence.",
      },
      {
        title: "A conversion-oriented experience",
        why: "Service discovery and enquiries are straightforward.",
      },
    ],
  },
];

export function findProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
