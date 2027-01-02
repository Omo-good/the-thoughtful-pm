import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/data/site-config";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: "How The Thoughtful PM handles information submitted through the contact form, and what cookies or analytics are used.",
  path: "/privacy",
});

const icon = "h-6 w-6 text-gold md:h-7 md:w-7";

/* Icons and section order from the approved Privacy board. */
const sections: { title: string; icon: React.ReactNode; paragraphs: string[] }[] = [
  {
    title: "Information I collect",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={icon}>
        <ellipse cx="12" cy="5" rx="8" ry="3" />
        <path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
        <path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
      </svg>
    ),
    paragraphs: [
      "I collect information you give me directly, such as your name, email address, company name and the details you share through the contact form or an enquiry.",
      "Like most websites, my hosting provider may keep basic technical records, such as the pages requested and the time of each visit.",
    ],
  },
  {
    title: "How I use your information",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={icon}>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
      </svg>
    ),
    paragraphs: [
      "I use your information to respond to your enquiries, provide the services you request and improve your experience on the website.",
      "I do not currently send newsletters or marketing emails.",
    ],
  },
  {
    title: "Cookies and analytics",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={icon}>
        <path d="M21 12a9 9 0 1 1-9-9 4 4 0 0 0 4 4 4 4 0 0 0 5 5z" />
        <circle cx="8.5" cy="10" r="0.8" fill="currentColor" />
        <circle cx="12" cy="15" r="0.8" fill="currentColor" />
        <circle cx="16" cy="11.5" r="0.8" fill="currentColor" />
      </svg>
    ),
    paragraphs: [
      "This website does not currently use analytics or tracking cookies. If that changes, this policy will be updated first.",
      "Saved articles are stored in your browser only, so they stay on the device you used to save them. You can clear them from your browser settings.",
    ],
  },
  {
    title: "Sharing your information",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={icon}>
        <circle cx="18" cy="5" r="2.5" />
        <circle cx="6" cy="12" r="2.5" />
        <circle cx="18" cy="19" r="2.5" />
        <path d="M8.3 10.8l7.4-4.4M8.3 13.2l7.4 4.4" />
      </svg>
    ),
    paragraphs: [
      "Enquiries are stored in the website's database, which is hosted by Hostinger, and sent to me by email.",
      "I do not sell your personal information.",
    ],
  },
  {
    title: "Data security and retention",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={icon}>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
    ),
    paragraphs: [
      "I take reasonable steps to keep your information secure and only share it as described in this policy.",
      "I keep enquiry details only for as long as needed to reply to you and to manage any work that follows, and I delete them when they are no longer needed.",
    ],
  },
  {
    title: "Your rights",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={icon}>
        <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
        <path d="M8.5 12l2.5 2.5 4.5-5" />
      </svg>
    ),
    paragraphs: [
      "You can ask to access, update or delete your personal information by contacting me.",
      "I will respond to requests as soon as I reasonably can. If privacy laws in your region give you additional rights, such as the right to object to how your information is used, you can ask me about them.",
    ],
  },
  {
    title: "Third-party links",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={icon}>
        <path d="M14 4h6v6M20 4l-9 9" />
        <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
      </svg>
    ),
    paragraphs: [
      "This website may link to third-party websites, such as LinkedIn. I am not responsible for the privacy practices or content of those websites.",
    ],
  },
];

// Wording from the approved Privacy board. The general wording should be checked before the policy goes live.
export default async function PrivacyPage() {
  const content = await getSiteContent();
  return (
    <main id="main" className="flex-1 bg-ivory text-charcoal">
      <article aria-labelledby="privacy-title" className="px-6 pt-10 md:px-[110px] md:pt-[90px]">
        <section className="pb-7 md:pb-10">
          <h1 id="privacy-title" className="mt-4 font-display text-[48px] font-normal leading-[1.04] md:text-[80px] md:leading-[1.02]">
            Privacy policy
          </h1>
          <p className="mt-5 max-w-[620px] text-[16px] leading-[1.6] text-charcoal md:text-[19px]">
            Your privacy matters. This page explains how The Thoughtful PM collects, uses and protects information you share when you visit this website or contact me.
          </p>
          <p className="mt-3.5 text-[13px] text-[rgba(28,24,19,0.72)] md:text-[14px]">Last updated {content.privacy_updated}</p>
        </section>

        <hr className="mb-2 border-0 border-t border-[rgba(28,24,19,0.36)]" />

        {sections.map((section) => (
          <section
            key={section.title}
            className="grid gap-3 border-b border-[rgba(28,24,19,0.36)] py-7 md:grid-cols-[72px_1fr] md:gap-8 md:py-9"
          >
            <div className="md:pt-1">{section.icon}</div>
            <div className="grid gap-3">
              <h2 className="font-display text-[24px] font-normal leading-[1.15] md:text-[30px]">{section.title}</h2>
              <div className="grid gap-2.5 text-[15px] leading-[1.65] text-charcoal md:text-[17px] md:leading-[1.7]">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          </section>
        ))}

          <section className="mb-20 mt-8 grid gap-3 rounded-xl border border-gold p-6 md:mb-[120px] md:mt-14 md:grid-cols-[auto_1fr] md:items-center md:gap-10 md:px-12 md:py-10">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#9a6b2f" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="md:h-10 md:w-10">
              <rect x="3" y="5" width="18" height="14" rx="1" />
              <path d="M3.5 6l8.5 7 8.5-7" />
            </svg>
            <div className="grid gap-2.5 md:gap-2.5">
              <p className="font-display text-[22px] font-normal leading-tight text-charcoal md:text-[28px]">Questions about this policy?</p>
              <p className="text-[15px] leading-[1.6] text-charcoal md:text-[17px]">
                <span className="md:hidden">Contact me at </span>
                <span className="hidden md:inline">If you have any questions about this Privacy Policy or how your information is handled, contact me at </span>
                {siteConfig.email ? (
                  <a href={`mailto:${siteConfig.email}`} className="text-gold-deep underline underline-offset-4">
                    {siteConfig.email}
                  </a>
                ) : (
                  "the contact form"
                )}
                .
              </p>
            </div>
          </section>
        
      </article>
    </main>
  );
}
