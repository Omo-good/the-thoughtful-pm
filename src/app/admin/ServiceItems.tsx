"use client";

import { useState } from "react";

/** The "What is included" list: each item has Remove, and Add item adds a row. Saved as one line per item. */
export function ServiceItems({ initial }: { initial: string[] }) {
  const [items, setItems] = useState<string[]>(initial.length ? initial : [""]);

  return (
    <div className="flex flex-col gap-2 text-[13px] font-medium">
      What is included
      <input type="hidden" name="deliverables" value={items.join("\n")} />
      <div className="flex flex-col">
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-3 border-b border-[rgba(28,24,19,0.36)] py-2.5 last:border-b-0">
            <input
              value={item}
              onChange={(e) => setItems(items.map((v, i) => (i === index ? e.target.value : v)))}
              placeholder="Included item"
              className="min-w-0 flex-1 bg-transparent text-sm font-normal text-charcoal outline-none"
            />
            <button
              type="button"
              onClick={() => setItems(items.filter((_, i) => i !== index))}
              className="text-xs font-normal text-[#7a5219] underline underline-offset-4"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setItems([...items, ""])}
        className="w-fit border border-gold px-4 py-2 text-[13px] font-medium text-[#7a5219]"
      >
        Add item
      </button>
    </div>
  );
}
