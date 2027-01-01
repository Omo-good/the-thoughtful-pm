/**
 * Adds an id to every level-two heading in an article body and returns the list for
 * the "On this page" navigation. Ids come from the heading text, so they are stable
 * and the links work without client-side code.
 */
export interface TocItem {
  id: string;
  text: string;
}

export function addHeadingIds(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const used = new Set<string>();
  const withIds = html.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/g, (_match, attrs: string | undefined, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").trim();
    const base = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "section";
    let id = base;
    let n = 2;
    while (used.has(id)) id = `${base}-${n++}`;
    used.add(id);
    toc.push({ id, text });
    const rest = (attrs ?? "").replace(/\sid="[^"]*"/, "");
    return `<h2${rest} id="${id}">${inner}</h2>`;
  });
  return { html: withIds, toc };
}
