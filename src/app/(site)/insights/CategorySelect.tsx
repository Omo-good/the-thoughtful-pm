"use client";

import { useRouter } from "next/navigation";

type Option = { label: string; href: string };

/** Mobile category picker: choosing a category loads that filter. */
export function CategorySelect({ options, value }: { options: Option[]; value: string }) {
  const router = useRouter();
  return (
    <label className="block">
      <span className="mb-2 block text-[14px] text-charcoal">Category</span>
      <select
        value={value}
        onChange={(event) => router.push(event.target.value)}
        className="w-full border border-[rgba(28,24,19,0.36)] bg-ivory px-3 py-3 text-[16px] text-charcoal"
      >
        {options.map((option) => (
          <option key={option.href} value={option.href}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
