"use client";

import { useSearchParams } from "next/navigation";
import type { Service } from "@/data/services";
import { ContactForm } from "./ContactForm";

interface ContactPanelProps {
  initialService: string;
  fallbackEmail: string | null;
  services: Service[];
  /** Non-service choices from the back office, such as partnership or speaking enquiries. */
  enquiryOptions?: string[];
}

/** Renders the form with a preselected service. Used directly as the static fallback too (no service). */
export function ContactPanel({ initialService, fallbackEmail, services, enquiryOptions = [] }: ContactPanelProps) {
  const selected = initialService
    ? services.find((s) => s.enquiryValue === initialService || s.slug === initialService)
    : undefined;
  return (
    <div>
      {selected ? (
        <p className="mb-6 rounded-md text-sm" aria-live="polite">
          <span className="block border border-gold/40 bg-paper p-4">
            You&apos;re enquiring about <span className="font-medium">{selected.name}</span>.
          </span>
        </p>
      ) : null}
      <ContactForm
        initialService={selected?.enquiryValue ?? ""}
        fallbackEmail={fallbackEmail}
        serviceChoices={[
          ...services.map((s) => ({ value: s.enquiryValue, label: s.name })),
          ...enquiryOptions.map((name) => ({ value: name, label: name })),
        ]}
      />
    </div>
  );
}

/** Reads ?service= on the client so the page itself can stay statically prerendered. */
export function ContactPanelFromUrl({ fallbackEmail, services, enquiryOptions }: { fallbackEmail: string | null; services: Service[]; enquiryOptions?: string[] }) {
  const params = useSearchParams();
  return <ContactPanel initialService={params.get("service") ?? ""} fallbackEmail={fallbackEmail} services={services} enquiryOptions={enquiryOptions} />;
}
