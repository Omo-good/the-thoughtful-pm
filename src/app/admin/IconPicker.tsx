"use client";

import { useState, type ReactNode } from "react";

type Custom = { key: string; name: string; url: string };

const stroke = (active: boolean) => (active ? "#9a6b2f" : "#1c1813");
const builtIn: { key: string; name: string; svg: ReactNode }[] = [
  { key: "document", name: "Document", svg: (<><rect x="8" y="6" width="24" height="28" rx="2" /><path d="M14 14h12M14 20h12M14 26h7" /></>) },
  { key: "target", name: "Target", svg: (<><circle cx="20" cy="20" r="12" /><circle cx="20" cy="20" r="5" /></>) },
  { key: "search", name: "Search", svg: (<><circle cx="18" cy="18" r="9" /><path d="M25 25l8 8" /></>) },
  { key: "people", name: "People", svg: (<><circle cx="15" cy="15" r="5" /><circle cx="27" cy="16" r="4" /><path d="M6 32c1-6 5-9 9-9s8 3 9 9M24 27c3 0 7 2 8 6" /></>) },
  { key: "mentor", name: "Mentor", svg: (<><path d="M6 14l14-6 14 6-14 6z" /><path d="M12 17v7c0 2 4 4 8 4s8-2 8-4v-7" /></>) },
];

const input = "w-full border border-[rgba(28,24,19,0.2)] bg-[#FAF7F0] px-3.5 py-2.5 text-sm font-normal text-charcoal";
const tile = "flex w-[84px] flex-col items-center gap-1.5 rounded-lg border border-[rgba(28,24,19,0.36)] py-2.5 text-[11px] font-normal peer-checked:border-gold";

/** Icon choice for a service: the built-in icons, uploaded icons, and (when canAdd) an Add icon panel. Submits as icon_key. */
export function IconPicker({ initialCustom, defaultKey, canAdd }: { initialCustom: Custom[]; defaultKey: string; canAdd: boolean }) {
  const [customs, setCustoms] = useState<Custom[]>(initialCustom);
  const [selected, setSelected] = useState(defaultKey);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function addIcon() {
    setError(null);
    if (!name.trim()) return setError("Add a name for the icon.");
    if (!file) return setError("Choose a PNG or WebP file.");
    setBusy(true);
    const body = new FormData();
    body.append("name", name.trim());
    body.append("file", file);
    const res = await fetch("/admin/icons", { method: "POST", body }).catch(() => null);
    const data = res ? await res.json().catch(() => null) : null;
    setBusy(false);
    if (!res || !res.ok || !data?.key) return setError(data?.error ?? "The icon could not be added.");
    setCustoms((list) => [...list, { key: data.key, name: data.name, url: data.url }]);
    setSelected(data.key);
    setAdding(false);
    setName("");
    setFile(null);
  }

  return (
    <div className="flex flex-col gap-2 text-[13px] font-medium">
      Icon
      <div className="flex flex-wrap gap-2.5">
        {builtIn.map((icon) => {
          const active = icon.key === selected;
          return (
            <label key={icon.key} className="cursor-pointer">
              <input type="radio" name="icon_key" value={icon.key} checked={active} onChange={() => setSelected(icon.key)} className="peer sr-only" />
              <span className={tile}>
                <svg width="28" height="28" viewBox="0 0 40 40" fill="none" stroke={stroke(active)} strokeWidth="1.4">{icon.svg}</svg>
                {icon.name}
              </span>
            </label>
          );
        })}
        {customs.map((c) => {
          const active = c.key === selected;
          return (
            <label key={c.key} className="cursor-pointer">
              <input type="radio" name="icon_key" value={c.key} checked={active} onChange={() => setSelected(c.key)} className="peer sr-only" />
              <span className={tile}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.url} alt="" width={28} height={28} className="h-7 w-7 object-contain" />
                {c.name}
              </span>
            </label>
          );
        })}
        {canAdd ? (
          <button
            type="button"
            onClick={() => setAdding((open) => !open)}
            className="flex w-[84px] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-gold py-2.5 text-[11px] font-normal text-[#7a5219]"
          >
            <span className="text-[22px] leading-none">+</span>
            Add icon
          </button>
        ) : null}
      </div>

      {canAdd && adding ? (
        <div className="flex flex-col gap-3 border border-[rgba(28,24,19,0.36)] bg-ivory p-4">
          <label className="flex flex-col gap-2 text-[13px] font-medium">
            Icon name
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className={input} />
          </label>
          <label className="flex flex-col gap-2 text-[13px] font-medium">
            Icon file
            <input
              type="file"
              accept="image/png,image/webp"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="text-sm font-normal"
            />
          </label>
          {error ? <p className="text-xs text-[#9A3B2B]">{error}</p> : null}
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setAdding(false)} className="h-10 border border-gold bg-ivory px-4 text-[13px] font-medium text-[#7a5219]">
              Cancel
            </button>
            <button type="button" onClick={addIcon} disabled={busy} className="h-10 bg-gold px-4 text-[13px] font-medium text-ivory hover:bg-gold-deep disabled:opacity-70">
              {busy ? "Adding…" : "Add icon"}
            </button>
          </div>
        </div>
      ) : null}
      <span className="text-xs font-normal leading-relaxed text-charcoal">
        Choose one. Shown on the service card and at the top of its details. Services without one show the default.
      </span>
    </div>
  );
}
