"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { SERVICE_OPTIONS, validateEnquiry, type EnquiryErrors } from "@/lib/validation";

export interface ServiceChoice {
  value: string;
  label: string;
}

type TextField =
  | "fullName"
  | "email"
  | "company"
  | "building"
  | "website"
  | "location"
  | "serviceRequired"
  | "projectStage"
  | "budgetRange"
  | "projectDescription"
  | "preferredCurrency";

type FieldName = TextField | "privacyConsent";

type Values = Record<TextField, string> & { privacyConsent: boolean };

const emptyValues: Values = {
  fullName: "",
  email: "",
  company: "",
  building: "",
  website: "",
  location: "",
  serviceRequired: "",
  projectStage: "",
  budgetRange: "",
  projectDescription: "",
  preferredCurrency: "",
  privacyConsent: false,
};

type Status = "idle" | "submitting" | "success" | "error" | "unavailable";

interface ContactFormProps {
  initialService?: string;
  fallbackEmail: string | null;
  showBudget?: boolean;
  /** Services from the back office. Falls back to the built-in list when not given. */
  serviceChoices?: ServiceChoice[];
}

/* Matches the Contact boards: gold-outlined ivory fields, 6px corners, 48px high. */
const inputClass =
  "block h-12 w-full rounded-md border border-gold bg-ivory px-4 text-[15px] text-charcoal placeholder:text-muted focus:outline-2 focus:outline-offset-2 focus:outline-gold-deep";
const textAreaClass = `${inputClass} h-[112px] py-3`;

export function ContactForm({ initialService, fallbackEmail, serviceChoices }: ContactFormProps) {
  const choices: ServiceChoice[] = serviceChoices ?? SERVICE_OPTIONS.map((option) => ({ value: option, label: option }));
  const serviceValues = choices.map((choice) => choice.value);
  const [values, setValues] = useState<Values>({
    ...emptyValues,
    serviceRequired: serviceValues.includes(initialService ?? "") ? (initialService as string) : "",
  });
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string>("");
  const submittingRef = useRef(false);
  const honeypotRef = useRef<HTMLInputElement>(null);

  function update<K extends keyof Values>(field: K, value: Values[K]) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function errorId(field: FieldName) {
    return `error-${field}`;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return; // Prevent accidental double submissions.

    const localCheck = validateEnquiry({ ...values, privacyConsent: values.privacyConsent, website_confirm: honeypotRef.current?.value ?? "" }, serviceValues);
    if (!localCheck.ok) {
      setErrors(localCheck.errors);
      setStatus("idle");
      setMessage("Please correct the highlighted fields.");
      document.getElementById(Object.keys(localCheck.errors)[0] ?? "")?.focus();
      return;
    }

    setErrors({});
    submittingRef.current = true;
    setStatus("submitting");
    setMessage("Sending your enquiry…");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          privacyConsent: values.privacyConsent,
          website_confirm: honeypotRef.current?.value ?? "",
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as { ok?: boolean; message?: string; errors?: EnquiryErrors };

      if (response.status === 503) {
        setStatus("unavailable");
        setMessage(payload.message ?? "The enquiry form is not available right now.");
        return;
      }
      if (!response.ok || !payload.ok) {
        if (payload.errors) setErrors(payload.errors);
        setStatus("error");
        setMessage(payload.message ?? "Your enquiry could not be sent. Your details are still here, so please try again.");
        return;
      }
      setStatus("success");
      setMessage("Thank you for reaching out. Your enquiry has been received. I'll review the details and get back to you as soon as possible.");
      setValues({ ...emptyValues });
    } catch {
      setStatus("error");
      setMessage("Your enquiry could not be sent because of a connection problem. Your details are still here, so please try again.");
    } finally {
      submittingRef.current = false;
    }
  }

  const describedBy = (field: FieldName) => (errors[field] ? errorId(field) : undefined);

  if (status === "success") {
    return (
      <div role="status" className="border border-[rgba(28,24,19,0.36)] bg-ivory p-8 md:p-[60px]">
        <h2 className="font-display text-[32px] font-normal leading-[1.1] text-charcoal md:text-[40px]">Enquiry received</h2>
        <p className="mt-4 text-[15px] leading-[1.6] text-charcoal">{message}</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid gap-5 rounded-xl border border-[rgba(28,24,19,0.36)] bg-ivory p-7 md:gap-[22px] md:p-[56px_60px]"
      aria-describedby="form-status"
    >
      <p id="form-status" role="status" aria-live="polite" className={status === "error" || status === "unavailable" ? "text-[15px] font-medium text-gold-deep" : "sr-only"}>
        {message}
      </p>

      {status === "unavailable" && fallbackEmail ? (
        <p className="border border-[rgba(28,24,19,0.36)] p-4 text-[15px] text-charcoal">
          You can also email me directly at{" "}
          <a className="font-medium text-gold-deep underline" href={`mailto:${fallbackEmail}`}>
            {fallbackEmail}
          </a>
          .
        </p>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2 md:gap-[22px]">
        <Field label="Full name" id="fullName" required error={errors.fullName} describedBy={describedBy("fullName")}>
          <input id="fullName" name="fullName" type="text" autoComplete="name" required value={values.fullName} onChange={(e) => update("fullName", e.target.value)} className={inputClass} aria-invalid={Boolean(errors.fullName)} aria-describedby={describedBy("fullName")} />
        </Field>
        <Field label="Email address" id="email" required error={errors.email} describedBy={describedBy("email")}>
          <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required value={values.email} onChange={(e) => update("email", e.target.value)} className={inputClass} aria-invalid={Boolean(errors.email)} aria-describedby={describedBy("email")} />
        </Field>
      </div>

      <Field label="Company or startup name" id="company" optional error={errors.company} describedBy={describedBy("company")}>
        <input id="company" name="company" type="text" autoComplete="organization" value={values.company} onChange={(e) => update("company", e.target.value)} className={inputClass} />
      </Field>

      <Field label="What are you building?" id="building" error={errors.building} describedBy={describedBy("building")}>
        <input id="building" name="building" type="text" value={values.building} onChange={(e) => update("building", e.target.value)} className={inputClass} aria-invalid={Boolean(errors.building)} aria-describedby={describedBy("building")} />
      </Field>

      <Field label="What kind of help do you need?" id="serviceRequired" required error={errors.serviceRequired} describedBy={describedBy("serviceRequired")}>
        <ServiceSelect id="serviceRequired" choices={choices} value={values.serviceRequired} onChange={(value) => update("serviceRequired", value)} describedBy={describedBy("serviceRequired")} />
      </Field>

      <Field label="Anything else you'd like me to know?" id="projectDescription" optional error={errors.projectDescription} describedBy={describedBy("projectDescription")}>
        <textarea id="projectDescription" name="projectDescription" rows={4} value={values.projectDescription} onChange={(e) => update("projectDescription", e.target.value)} className={textAreaClass} aria-invalid={Boolean(errors.projectDescription)} aria-describedby={describedBy("projectDescription")} />
      </Field>

      {/* Honeypot: hidden from people and assistive technology. Bots tend to fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Leave this field empty
          <input ref={honeypotRef} type="text" name="website_confirm" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input
            id="privacyConsent"
            name="privacyConsent"
            type="checkbox"
            required
            checked={values.privacyConsent}
            onChange={(e) => update("privacyConsent", e.target.checked)}
            className="mt-[3px] h-5 w-5 shrink-0 cursor-pointer appearance-none rounded border border-[rgba(28,24,19,0.4)] bg-ivory checked:border-gold checked:bg-gold"
            aria-invalid={Boolean(errors.privacyConsent)}
            aria-describedby={describedBy("privacyConsent")}
          />
          <label htmlFor="privacyConsent" className="text-[14px] leading-[1.5] text-charcoal md:text-[15px]">
            I have read the{" "}
            <a href="/privacy" className="text-gold-deep underline">
              Privacy Policy
            </a>{" "}
            and agree that my details may be used to respond to this enquiry. <span className="text-gold-deep">*</span>
          </label>
        </div>
        {errors.privacyConsent ? (
          <p id={errorId("privacyConsent")} className="mt-2 text-sm font-medium text-gold-deep">
            {errors.privacyConsent}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between md:gap-6">
        <p className="max-w-[300px] text-[12px] leading-[1.5] text-charcoal md:text-[13px]">Your details are used only to reply to your enquiry. See the privacy policy.</p>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex h-[54px] w-full shrink-0 items-center justify-center rounded-md bg-gold px-10 text-[15px] font-medium text-ivory transition-colors hover:bg-gold-deep disabled:cursor-wait disabled:opacity-70 md:h-14 md:w-auto"
        >
          {status === "submitting" ? "Sending…" : "Send enquiry"}
        </button>
      </div>
    </form>
  );
}

/* Custom dropdown from the Contact boards. Opens in the flow below the trigger, like the board. */
function ServiceSelect({
  id,
  choices,
  value,
  onChange,
  describedBy,
}: {
  id: string;
  choices: ServiceChoice[];
  value: string;
  onChange: (value: string) => void;
  describedBy?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = choices.find((choice) => choice.value === value);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open]);

  function choose(index: number) {
    const choice = choices[index];
    if (!choice) return;
    onChange(choice.value);
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setActive((current) => (event.key === "ArrowDown" ? Math.min(current + 1, choices.length - 1) : Math.max(current - 1, 0)));
    } else if (event.key === "Enter" || event.key === " ") {
      if (open) {
        event.preventDefault();
        choose(active);
      }
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-describedby={describedBy}
        onClick={() => {
          setActive(Math.max(0, choices.findIndex((choice) => choice.value === value)));
          setOpen((current) => !current);
        }}
        onKeyDown={onKeyDown}
        className={`flex h-[46px] w-full items-center justify-between rounded-md border border-gold bg-ivory px-4 text-left text-[14px] md:h-12 md:text-[15px] ${
          selected ? "font-normal text-charcoal" : "font-normal text-[rgba(28,24,19,0.72)]"
        } focus:outline-2 focus:outline-offset-2 focus:outline-gold-deep`}
      >
        {selected ? selected.label : "Select a service"}
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={`text-gold transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="M2 4l4 4 4-4" />
        </svg>
      </button>
      {open ? (
        <ul id={listId} role="listbox" aria-labelledby={id} className="mt-[-1px] block rounded-b-md border border-t-0 border-gold bg-ivory py-1.5">
          {choices.map((choice, index) => (
            <li
              key={choice.value}
              role="option"
              aria-selected={choice.value === value}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(index)}
              className={`cursor-pointer px-4 py-[10px] text-[14px] text-charcoal md:py-[11px] md:text-[15px] ${index === active ? "bg-[rgba(154,107,47,0.14)]" : ""}`}
            >
              {choice.label}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Field({
  label,
  id,
  required,
  optional,
  error,
  describedBy,
  children,
}: {
  label: string;
  id: string;
  required?: boolean;
  optional?: boolean;
  error?: string;
  describedBy?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[14px] font-medium text-charcoal">
        {label}
        {required ? <span className="text-gold-deep"> *</span> : null}
        {optional ? <span className="font-normal"> (optional)</span> : null}
      </label>
      {children}
      {error ? (
        <p id={describedBy} className="text-sm font-medium text-gold-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}
