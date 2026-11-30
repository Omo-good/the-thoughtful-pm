import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { buildMetadata } from "@/lib/metadata";
import { searchInsights } from "@/lib/content";
import { getFeaturedInsightMeta, getInsightCategories, getInsightList } from "@/lib/insights-source";
import { insightCategoryName } from "@/data/content-categories";
import { breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/utils";

// Sanity articles appear within five minutes of publishing, without a redeploy.
export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "Insights",
  description: "Product Management lessons, startup realities and reflections on building products, by Goodness.",
  path: "/insights",
});

function Loading({ label }: { label: string }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8" aria-busy="true">
      <p className="text-muted">{label}</p>
    </section>
  );
}

const PAGE_SIZE = 9;
const crumbs = [{ label: "Home", href: "/" }, { label: "Insights" }];

type SearchParams = Promise<{ q?: string; category?: string; page?: string }>;

function buildHref(params: { q?: string; category?: string; page?: number }) {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.category) search.set("category", params.category);
  if (params.page && params.page > 1) search.set("page", String(params.page));
  const query = search.toString();
  return query ? `/insights?${query}` : "/insights";
}

async function InsightsResults({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 120);
  const categories = await getInsightCategories();
  const requestedCategory = categories.some((c) => c.slug === params.category) ? params.category : undefined;
  const requestedLabel = categories.find((c) => c.slug === requestedCategory)?.label;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const all = await getInsightList();
  const featured = await getFeaturedInsightMeta();
  const isFiltered = Boolean(q || requestedCategory);
  // The featured article is shown above the grid only when no search or filter is active.
  const pool = !isFiltered && featured ? all.filter((a) => a.slug !== featured.slug) : all;
  const results = searchInsights(pool, { q, category: requestedCategory });
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = results.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
      <section aria-labelledby="insights-title" className="px-6 pb-24 pt-16 md:px-[110px] md:pt-[90px]">
        <h1 id="insights-title" className="font-display text-[clamp(3.5rem,8vw,7rem)] font-normal leading-[1.0] tracking-[-0.02em]">
          Insights
        </h1>
        <p className="mt-8 max-w-[640px] text-lg leading-[1.7] text-[#4A4034]">
          Lessons from real product experiences, on strategy, discovery, requirements and leading product work.
        </p>

        {all.length === 0 ? (
          <div className="mt-14">
            <EmptyState title="No articles have been published yet.">
              <p>Check back soon, or start a conversation about your product in the meantime.</p>
              <Link href="/contact" className="mt-4 inline-block font-medium text-teal hover:underline">
                Start a Conversation →
              </Link>
            </EmptyState>
          </div>
        ) : (
          <>
            {!isFiltered && featured ? (
              featured.featuredImage ? (
                <article aria-labelledby="featured-article" className="relative mt-14 h-[520px] w-full overflow-hidden bg-sand md:h-[700px]">
                  <Image src={featured.featuredImage} alt="" fill sizes="(min-width: 768px) 1220px, 100vw" className="object-cover" style={{ objectPosition: featured.featuredImageFocus }} priority />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[rgba(28,24,19,0.84)] to-transparent" />
                  <div className="absolute inset-x-6 bottom-8 text-ivory md:inset-x-16 md:bottom-14">
                    <p className="inline-block bg-ivory px-3 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal">
                      Featured · {insightCategoryName(featured)}
                    </p>
                    <h2 id="featured-article" className="mt-6 max-w-[900px] font-display text-[clamp(2.25rem,5vw,4.75rem)] font-normal leading-[1.04] text-ivory">
                      <Link href={`/insights/${featured.slug}`} className="text-ivory hover:underline">
                        {featured.title}
                      </Link>
                    </h2>
                    {featured.excerpt ? <p className="mt-5 max-w-[640px] text-lg leading-[1.6] text-ivory/90">{featured.excerpt}</p> : null}
                    <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ivory/90">
                      <Link href={`/insights/${featured.slug}`} className="font-medium text-ivory underline underline-offset-8">
                        Read article →
                      </Link>
                      <span>
                        <time dateTime={featured.publishedAt}>{formatDate(featured.publishedAt)}</time> · {featured.readingTime} min read
                      </span>
                    </p>
                  </div>
                </article>
              ) : (
                <article aria-labelledby="featured-article" className="mt-14 grid gap-6 border-t border-[rgba(28,24,19,0.18)] pt-10 md:grid-cols-5">
                  <div className="flex flex-col gap-4 md:col-span-3">
                    <p className="eyebrow">Featured · {insightCategoryName(featured)}</p>
                    <h2 id="featured-article" className="text-4xl">
                      <Link href={`/insights/${featured.slug}`} className="hover:text-teal">
                        {featured.title}
                      </Link>
                    </h2>
                    {featured.excerpt ? <p className="text-lg text-charcoal/90">{featured.excerpt}</p> : null}
                  </div>
                  <p className="text-sm text-muted md:col-span-2 md:self-end md:text-right">
                    <time dateTime={featured.publishedAt}>{formatDate(featured.publishedAt)}</time> · {featured.readingTime} min read
                  </p>
                </article>
              )
            ) : null}

            <div className="mt-14 flex flex-col gap-8 border-t border-[rgba(28,24,19,0.14)] pt-14 md:flex-row md:items-end md:justify-between">
              <h2 className="font-display text-[clamp(2.5rem,4vw,3.5rem)] font-normal leading-[1.05]">Recent articles</h2>
              <nav aria-label="Filter by category" className="flex flex-wrap gap-3 text-sm">
                <Link
                  href={buildHref({ q })}
                  aria-current={!requestedCategory ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-full border px-5 ${
                    !requestedCategory ? "border-charcoal bg-charcoal text-ivory" : "border-[rgba(28,24,19,0.22)] hover:border-gold"
                  }`}
                >
                  All
                </Link>
                {categories.map((category) => {
                  const active = requestedCategory === category.slug;
                  return (
                    <Link
                      key={category.slug}
                      href={buildHref({ q, category: category.slug })}
                      aria-current={active ? "page" : undefined}
                      className={`inline-flex min-h-11 items-center rounded-full border px-5 ${
                        active ? "border-charcoal bg-charcoal text-ivory" : "border-[rgba(28,24,19,0.22)] hover:border-gold"
                      }`}
                    >
                      {category.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <form method="get" action="/insights" role="search" className="mt-8 flex flex-col gap-4 md:flex-row md:items-end">
              {requestedCategory ? <input type="hidden" name="category" value={requestedCategory} /> : null}
              <div className="flex-1">
                <label htmlFor="q" className="block font-medium">
                  Search articles
                </label>
                <input id="q" name="q" type="search" defaultValue={q} className="mt-2 w-full min-h-11 border border-[rgba(28,24,19,0.22)] bg-white px-4 py-2.5" />
              </div>
              <button type="submit" className="min-h-11 bg-gold px-6 py-2.5 font-medium text-ivory hover:bg-gold-deep">
                Apply
              </button>
            </form>

            <p className="mt-6 text-sm text-muted" aria-live="polite">
              {results.length} {results.length === 1 ? "article" : "articles"} found
              {requestedLabel ? ` in ${requestedLabel}` : ""}
              {q ? ` matching “${q}”` : ""}.
            </p>

            {visible.length === 0 ? (
              <div className="mt-8">
                <EmptyState title="No articles match your search.">
                  <p>
                    Try a different word or{" "}
                    <Link href="/insights" className="text-teal underline">
                      clear the filters
                    </Link>
                    .
                  </p>
                </EmptyState>
              </div>
            ) : (
              <ul className="mt-10 grid gap-x-7 gap-y-14 md:grid-cols-3">
                {visible.map((article) => (
                  <li key={article.slug} className="flex">
                    <article className="flex w-full flex-col gap-5">
                      <Link href={`/insights/${article.slug}`} tabIndex={-1} aria-hidden="true" className="relative block h-60 overflow-hidden bg-sand">
                        {article.featuredImage ? (
                          <Image src={article.featuredImage} alt="" fill sizes="(min-width: 768px) 400px, 100vw" className="object-cover" style={{ objectPosition: article.featuredImageFocus }} />
                        ) : null}
                      </Link>
                      <div className="flex items-center justify-between gap-4 text-[11px] font-medium uppercase tracking-[0.3em] text-gold">
                        <span>{insightCategoryName(article)}</span>
                        <span className="text-muted normal-case tracking-normal font-light">
                          <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time> · {article.readingTime} min read
                        </span>
                      </div>
                      <h2 className="font-display text-[1.875rem] font-normal leading-[1.2]">
                        <Link href={`/insights/${article.slug}`} className="hover:text-teal">
                          {article.title}
                        </Link>
                      </h2>
                      {article.excerpt ? <p className="text-[15px] leading-[1.6] text-[#4A4034]">{article.excerpt}</p> : null}
                    </article>
                  </li>
                ))}
              </ul>
            )}

            {pageCount > 1 ? (
              <nav aria-label="Pagination" className="mt-16 flex items-center justify-between gap-4 text-sm">
                {currentPage > 1 ? (
                  <Link href={buildHref({ q, category: requestedCategory, page: currentPage - 1 })} className="min-h-11 inline-flex items-center text-teal hover:underline">
                    ← Previous
                  </Link>
                ) : (
                  <span />
                )}
                <span className="text-muted">
                  Page {currentPage} of {pageCount}
                </span>
                {currentPage < pageCount ? (
                  <Link href={buildHref({ q, category: requestedCategory, page: currentPage + 1 })} className="min-h-11 inline-flex items-center text-teal hover:underline">
                    Next →
                  </Link>
                ) : (
                  <span />
                )}
              </nav>
            ) : null}
          </>
        )}
      </section>
  );
}

export default function InsightsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main id="main" className="flex-1 bg-ivory text-charcoal">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      {/* Search and filter params are request-time data, so results stream behind this boundary. */}
      <Suspense fallback={<Loading label="Loading articles…" />}>
        <InsightsResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
