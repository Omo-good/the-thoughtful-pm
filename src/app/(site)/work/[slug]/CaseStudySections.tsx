"use client";

import { useRef, useState, type ReactNode } from "react";

export type CaseSection = { id: string; label: string; content: ReactNode };

// One section shows at a time. Choosing a section, or Next, fades the current one out and the next one in.
// On mobile the list becomes a dropdown.
export function CaseStudySections({ sections }: { sections: CaseSection[] }) {
  const [currentId, setCurrentId] = useState(sections[0]?.id ?? "");
  const [leaving, setLeaving] = useState(false);
  const timer = useRef<number | null>(null);

  if (sections.length === 0) return null;

  const index = Math.max(0, sections.findIndex((s) => s.id === currentId));
  const current = sections[index];
  const next = sections[(index + 1) % sections.length];

  function show(id: string) {
    if (id === current.id || leaving) return;
    setLeaving(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setCurrentId(id);
      setLeaving(false);
      timer.current = null;
    }, 170);
  }

  return (
    <div className="px-6 md:grid md:grid-cols-[200px_1fr] md:items-start md:gap-20 md:px-[110px]">
      <div className="md:col-start-1 md:row-start-1">
        <div className="mt-12 md:hidden">
          <label htmlFor="case-study-section" className="mb-2 block text-[13px] text-charcoal">
            Explore this project
          </label>
          <select
            id="case-study-section"
            value={current.id}
            onChange={(e) => show(e.target.value)}
            className="w-full border border-[rgba(28,24,19,0.36)] bg-ivory px-3 py-3.5 text-[15px] text-charcoal"
          >
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <nav aria-label="Case study sections" className="mt-[120px] hidden text-[14px] md:sticky md:top-[120px] md:block">
          <p className="mb-4 text-[14px] text-charcoal">Explore this project</p>
          {sections.map((s) => {
            const active = s.id === current.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => show(s.id)}
                className={`relative block w-full py-1.5 text-left leading-[1.35] transition-[color,transform] duration-200 hover:translate-x-[3px] ${
                  active ? "text-gold" : "text-charcoal hover:text-gold"
                }`}
              >
                {active ? <span aria-hidden="true" className="absolute -left-[13px] top-1/2 h-[17px] w-[3px] -translate-y-1/2 bg-gold" /> : null}
                {s.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="min-w-0 md:col-start-2 md:row-start-1">
        <div key={current.id} className={`scroll-mt-28 pt-12 md:pt-[120px] ${leaving ? "cs-leave" : "cs-enter"}`} aria-live="polite">
          {current.content}
        </div>

        <div className="mt-16 flex justify-end border-t border-[rgba(28,24,19,0.36)] pt-6 md:mt-24">
          <button
            type="button"
            onClick={() => show(next.id)}
            className="border-b border-gold pb-1 text-[15px] text-charcoal hover:text-gold"
          >
            Next section
          </button>
        </div>
      </div>
    </div>
  );
}
