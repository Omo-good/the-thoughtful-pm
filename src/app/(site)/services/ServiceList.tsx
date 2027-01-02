"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Service, ServiceIconKey } from "@/data/services";

// Icons from the approved Services boards, matched by service slug.
const serviceIcons: Record<ServiceIconKey, ReactNode> = {
  document: (
    <path d="M12 6h16v28H12zM16 14h8M16 20h8M16 26h5" />
  ),
  target: (
    <>
      <circle cx="20" cy="20" r="12" />
      <circle cx="20" cy="20" r="5" />
    </>
  ),
  search: (
    <>
      <circle cx="18" cy="18" r="9" />
      <path d="M25 25l8 8" />
    </>
  ),
  people: (
    <>
      <circle cx="15" cy="15" r="5" />
      <circle cx="27" cy="16" r="4" />
      <path d="M6 32c1-6 5-9 9-9s8 3 9 9M24 27c3 0 7 2 8 6" />
    </>
  ),
  mentor: (
    <>
      <path d="M6 14l14-6 14 6-14 6z" />
      <path d="M12 17v7c0 2 4 4 8 4s8-2 8-4v-7" />
    </>
  ),
};


type Props = {
  services: Service[];
  showPrices: boolean;
};

/** Service cards. "Explore service" opens a modal with the service's details. */
export function ServiceList({ services, showPrices }: Props) {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const active = services.find((s) => s.slug === openSlug) ?? null;

  const close = () => {
    setOpenSlug(null);
    triggerRef.current?.focus();
  };

  return (
    <>
      <ol className="grid gap-6 md:grid-cols-3 md:gap-8">
        {services.map((service) => (
          <li
            key={service.slug}
            className="group relative flex cursor-pointer flex-col gap-5 rounded-[6px] border border-[rgba(28,24,19,0.36)] bg-ivory p-8 transition-colors duration-200 hover:border-gold hover:bg-[#efe6d4] active:border-gold active:bg-[#efe6d4] motion-reduce:transition-none md:gap-[18px] md:p-9"
          >
            {service.iconUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={service.iconUrl} alt="" width={40} height={40} className="h-10 w-10 object-contain" />
            ) : (
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true" className="text-gold">
                {serviceIcons[service.icon ?? "document"]}
              </svg>
            )}
            <h2 className="font-display text-[28px] leading-[1.15] md:text-[32px]">
              {/* The button's ::after covers the whole card, so a tap anywhere opens the modal. */}
              <button
                type="button"
                onClick={(event) => {
                  triggerRef.current = event.currentTarget;
                  setOpenSlug(service.slug);
                }}
                className="text-left underline-offset-8 decoration-gold after:absolute after:inset-0 after:content-[''] group-hover:underline group-active:underline focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-gold"
              >
                {service.name}
              </button>
            </h2>
            <p className="text-[16px] leading-[1.7] text-charcoal">{service.summary}</p>
            {showPrices ? (
              <p className="text-sm text-charcoal">
                {service.price.ngn} · {service.price.usd}
                {service.price.unit ? ` ${service.price.unit}` : ""}
              </p>
            ) : null}
          </li>
        ))}
      </ol>

      {active ? <ServiceModal service={active} onClose={close} /> : null}
    </>
  );
}

function ServiceModal({ service, onClose }: { service: Service; onClose: () => void }) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-[rgba(28,24,19,0.45)]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
        className="absolute inset-x-3 bottom-3 top-12 overflow-y-auto rounded-[12px] border border-[rgba(28,24,19,0.36)] bg-ivory px-6 pb-7 pt-10 shadow-[0_24px_60px_rgba(28,24,19,0.36)] md:inset-auto md:left-1/2 md:top-1/2 md:max-h-[calc(100vh-64px)] md:w-[760px] md:max-w-[calc(100vw-48px)] md:-translate-x-1/2 md:-translate-y-1/2 md:px-16 md:py-14"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 text-[24px] leading-none text-charcoal md:right-7 md:top-6"
        >
          ×
        </button>

        <h2 id={titleId} className="font-display text-[34px] leading-[1.12] md:text-[52px] md:leading-[1.08]">
          {service.name}
        </h2>
        <p className="mt-4 text-[16px] leading-[1.7] text-charcoal md:text-[18px]">{service.summary}</p>
        <p className="mt-3 text-[16px] leading-[1.7] text-charcoal">{service.problem}</p>

        <Section label="Who it is for">
          <p className="text-[16px] leading-[1.7] text-charcoal">{service.targetCustomer}</p>
        </Section>

        <Section label="What's included">
          <ul className="grid gap-2 md:gap-2.5">
            {service.deliverables.map((item) => (
              <li key={item} className="relative pl-[22px] text-[15px] leading-[1.6] text-charcoal md:pl-[26px] md:text-[16px]">
                <span aria-hidden="true" className="absolute left-0 top-[8px] size-[9px] border border-gold md:top-[9px] md:size-[10px]" />
                {item}
              </li>
            ))}
          </ul>
        </Section>

        {service.howItWorks ? (
          <Section label="How it works">
            {service.howItWorks.split(/\n\s*\n/).map((paragraph) => (
              <p key={paragraph} className="mb-4 text-[16px] leading-[1.7] text-charcoal last:mb-0">
                {paragraph.trim()}
              </p>
            ))}
          </Section>
        ) : null}

        <div className="border-t border-[rgba(28,24,19,0.36)] pt-7">
          <Link
            href={`/contact?service=${encodeURIComponent(service.enquiryValue)}`}
            className="block bg-gold px-5 py-4 text-center text-[15px] text-ivory hover:bg-gold-deep md:inline-block md:px-[26px]"
          >
            Let&apos;s discuss this service
          </Link>
        </div>
      </div>
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-7 border-t border-[rgba(28,24,19,0.36)] pt-6">
      <p className="mb-3 text-[13px] text-gold md:text-[14px]">{label}</p>
      {children}
    </div>
  );
}
