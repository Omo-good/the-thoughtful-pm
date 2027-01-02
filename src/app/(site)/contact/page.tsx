import type { Metadata } from "next";
import { Suspense } from "react";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/data/site-config";
import { ContactPanel, ContactPanelFromUrl } from "@/components/contact/ContactPanel";
import { getEnquiryOptions, getServices } from "@/lib/back-office";

export const metadata: Metadata = buildMetadata({
  title: "Contact",
  description: "Tell Goodness about your product idea, existing product or Product Management needs. Enquiries are reviewed personally.",
  path: "/contact",
});

const link = "inline-flex items-center gap-3.5 self-start text-[16px] text-gold-deep underline underline-offset-[6px]";

const linkedInPath = "M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z";

export default async function ContactPage() {
  const services = await getServices();
  const enquiryOptions = await getEnquiryOptions();
  return (
    <main id="main" className="flex-1 bg-ivory text-charcoal">
      <section aria-labelledby="contact-title" className="grid gap-10 px-6 pb-8 pt-10 md:mx-[110px] md:grid-cols-[5fr_7fr] md:gap-24 md:px-0 md:pb-[120px] md:pt-[88px]">
        <div className="flex flex-col gap-5 md:gap-7">
          <p className="text-[14px] text-gold">Get in touch</p>
          <h1 id="contact-title" className="font-display text-[44px] font-normal leading-[1.06] tracking-[-0.01em] md:text-[84px] md:leading-[1.04]">
            Let&apos;s talk about your product.
          </h1>
          <p className="max-w-[520px] text-[17px] leading-[1.6] text-charcoal md:text-[20px]">
            Tell me what you&apos;re building and where you&apos;re stuck. I&apos;ll reply with the next useful step.
          </p>
          <div className="mt-2 flex flex-col gap-4 border-t border-[rgba(28,24,19,0.36)] pt-6 md:mt-0 md:gap-[18px] md:pt-7">
            {siteConfig.email ? (
              <a href={`mailto:${siteConfig.email}`} className={link}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#9a6b2f" strokeWidth="1.6" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="1" />
                  <path d="M3.5 6l8.5 7 8.5-7" />
                </svg>
                {siteConfig.email}
              </a>
            ) : null}
            <a href="https://www.linkedin.com/in/goodness-omojengbesi-040a61210/" className={link} rel="noopener noreferrer" target="_blank">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#9a6b2f" aria-hidden="true">
                <path d={linkedInPath} />
              </svg>
              LinkedIn
            </a>
          </div>
        </div>
        <div>
          {/* The fallback is the same form with no preselection, so the page does not shift when ?service= is read. */}
          <Suspense fallback={<ContactPanel initialService="" fallbackEmail={siteConfig.email} services={services} enquiryOptions={enquiryOptions} />}>
            <ContactPanelFromUrl fallbackEmail={siteConfig.email} services={services} enquiryOptions={enquiryOptions} />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
