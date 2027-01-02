import type { ReactElement } from "react";
import { siteConfig } from "@/data/site-config";

// Fallback so the LinkedIn icon always works, even before the environment variable is set.
const LINKEDIN_FALLBACK = "https://www.linkedin.com/in/goodness-omojengbesi-040a61210/";
const INSTAGRAM_FALLBACK = "https://www.instagram.com/gudness_td";

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="h-6 w-6 fill-current">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="h-6 w-6 fill-none stroke-current" strokeWidth={2}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" className="fill-current" />
    </svg>
  );
}

/** Renders only configured links. Returns null when nothing is configured (PRD §6.7). */
export function SocialLinks({ className = "", linkedin, instagram }: { className?: string; linkedin?: string | null; instagram?: string | null }) {
  const links = [
    { label: "LinkedIn", href: linkedin ?? siteConfig.linkedinUrl ?? LINKEDIN_FALLBACK, icon: <LinkedInIcon /> },
    { label: "Instagram", href: instagram ?? siteConfig.instagramUrl ?? INSTAGRAM_FALLBACK, icon: <InstagramIcon /> },
  ].filter((link): link is { label: string; href: string; icon: ReactElement } => link !== null);
  if (links.length === 0) return null;
  return (
    <ul className={`flex flex-wrap gap-5 ${className}`}>
      {links.map((link) => (
        <li key={link.label}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${link.label} (opens in a new tab)`}
            className="inline-flex text-teal hover:text-gold"
          >
            {link.icon}
          </a>
        </li>
      ))}
    </ul>
  );
}
