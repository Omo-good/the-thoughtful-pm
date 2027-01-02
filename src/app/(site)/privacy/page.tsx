import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/data/site-config";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: "How The Thoughtful PM handles information submitted through the contact form, and what cookies or analytics are used.",
  path: "/privacy",
});

const label = "text-[11px] font-medium uppercase tracking-[0.3em] text-gold";
const body = "mt-4 text-[17px] leading-[1.8] text-[#4A4034]";

// Wording from the approved Privacy board. Facts confirmed on the live page are filled in;
// anything still marked [to confirm] needs an answer before the policy goes live.
export default function PrivacyPage() {
  return (
    <main id="main" className="flex-1 bg-ivory text-charcoal">
      <article aria-labelledby="privacy-title" className="px-6 pt-16 md:px-[110px] md:pt-[90px]">
        <h1 id="privacy-title" className="mt-6 font-display text-[clamp(2.75rem,6vw,5.5rem)] font-normal leading-[1.04]">
          Privacy policy
        </h1>
        <p className="mt-8 max-w-[640px] text-lg leading-[1.7] text-[#4A4034]">
          Your privacy matters. This page explains how The Thoughtful PM collects, uses and protects information you share when you visit this website or contact me.
        </p>
        <p className="mt-4 text-sm text-[#5C5244]">Last updated 26 November 2026</p>

        <div className="mt-14 max-w-[760px] border-t border-[rgba(28,24,19,0.18)]">
          <section className="border-b border-[rgba(28,24,19,0.14)] py-10">
            <p className={label}>Information I collect</p>
            <p className={body}>
              I collect information you give me directly, such as your name, email address, company name and the details you share through the contact form or an enquiry.
            </p>
            <p className={body}>[to confirm: any other information collected automatically, such as pages visited]</p>
          </section>

          <section className="border-b border-[rgba(28,24,19,0.14)] py-10">
            <p className={label}>How I use your information</p>
            <p className={body}>
              I use your information to respond to your enquiries, provide the services you request and improve your experience on the website.
            </p>
            <p className={body}>I do not currently send newsletters or marketing emails.</p>
          </section>

          <section className="border-b border-[rgba(28,24,19,0.14)] py-10">
            <p className={label}>Cookies and analytics</p>
            <p className={body}>This website does not currently use analytics or tracking cookies. If that changes, this policy will be updated first.</p>
            <p className={body}>Saved articles are stored in your browser only, so they stay on the device you used to save them. You can clear them from your browser settings.</p>
          </section>

          <section className="border-b border-[rgba(28,24,19,0.14)] py-10">
            <p className={label}>Sharing your information</p>
            <p className={body}>
              Enquiries are stored in the website&apos;s database, which is hosted by Hostinger, and sent to me by email.
            </p>
            <p className={body}>I do not sell your personal information.</p>
          </section>

          <section className="border-b border-[rgba(28,24,19,0.14)] py-10">
            <p className={label}>Data security and retention</p>
            <p className={body}>I take reasonable steps to keep your information secure. [to confirm: security measures in place]</p>
            <p className={body}>[to confirm: how long enquiries are kept]</p>
          </section>

          <section className="border-b border-[rgba(28,24,19,0.14)] py-10">
            <p className={label}>Your rights</p>
            <p className={body}>You can ask to access, update or delete your personal information by contacting me.</p>
            <p className={body}>[to confirm: response time, and any rights that apply based on your location]</p>
          </section>

          <section className="border-b border-[rgba(28,24,19,0.14)] py-10">
            <p className={label}>Third-party links</p>
            <p className={body}>
              This website may link to third-party websites, such as LinkedIn. I am not responsible for the privacy practices or content of those websites.
            </p>
          </section>

          {/* Matches the privacy board: a gold-outlined panel, with space above the footer. */}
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
        </div>
      </article>
    </main>
  );
}
