"use client";

import { useState } from "react";

const SAVED_KEY = "tpm-saved-articles";
const button = "inline-flex min-h-11 items-center border border-gold px-4 text-sm font-medium text-gold hover:bg-gold hover:text-ivory";

function readSaved(): string[] {
  try {
    const value = JSON.parse(window.localStorage.getItem(SAVED_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

/** Saves the article in this browser only. There are no reader accounts. */
export function SaveButton({ slug, className = button }: { slug: string; className?: string }) {
  const [saved, setSaved] = useState<boolean>(() => typeof window !== "undefined" && readSaved().includes(slug));

  function toggle() {
    const list = readSaved();
    const next = saved ? list.filter((s) => s !== slug) : [...list, slug];
    try {
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {
      // Storage unavailable (private browsing, for example): the button still reflects the choice for this visit.
    }
    setSaved(!saved);
  }

  return (
    <button type="button" aria-pressed={saved} onClick={toggle} className={className}>
      {saved ? "Saved" : "Save"}
    </button>
  );
}

export function CopyLinkButton({ path, className = button }: { path: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked: the reader can still copy the address from the browser bar.
    }
  }

  return (
    <button type="button" onClick={copy} className={className}>
      {copied ? "Link copied" : "Copy link"}
    </button>
  );
}
