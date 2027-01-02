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
import { CategorySelect } from "./CategorySelect";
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

  const allHref = buildHref({ q });
  const categoryOptions = [
    { label: "All categories", href: allHref },
    ...categories.map((category) => ({ label: category.label, href: buildHref({ q, category: category.slug }) })),
  ];
  const currentCategoryHref = buildHref({ q, category: requestedCategory });

  const searchForm = (
    <form method="get" action="/insights" role="search" className="flex items-center gap-3">
      {requestedCategory ? <input type="hidden" name="category" value={requestedCategory} /> : null}
      <input
        name="q"
        type="search"
        defaultValue={q}
        placeholder="Search articles"
        aria-label="Search articles"
        className="w-full min-w-0 bg-transparent py-2 text-[15px] text-charcoal placeholder:text-charcoal focus:outline-none"
      />
      <button type="submit" aria-label="Search" className="shrink-0 text-charcoal">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
      </button>
    </form>
  );

  return (
    <section aria-labelledby="insights-title" className="px-6 pb-24 md:px-[110px]">
      {/* Intro: headline and summary side by side on desktop. */}
      <div className="grid gap-8 border-b border-[rgba(28,24,19,0.36)] pb-8 pt-14 md:grid-cols-2 md:items-end md:gap-20 md:pb-14 md:pt-[88px]">
        <h1 id="insights-title" className="font-display text-[72px] font-normal leading-none tracking-[-0.02em] md:text-[112px]">
          Insights
        </h1>
        <p className="text-[17px] leading-[1.7] text-charcoal md:max-w-[520px] md:text-[19px]">
          Lessons from real product experiences, on strategy, discovery, requirements and leading product work.
        </p>
      </div>

      {all.length === 0 ? (
        <div className="mt-14">
          <EmptyState title="No articles have been published yet.">
            <p>Check back soon, or start a conversation about your product in the meantime.</p>
            <Link href="/contact" className="mt-4 inline-block font-medium text-teal hover:underline">
              Start a Conversation
            </Link>
          </EmptyState>
        </div>
      ) : (
        <>
          {/* Filters: pills and search on one row on desktop; a dropdown and search on mobile. */}
          <div className="hidden items-center justify-between gap-8 border-b border-[rgba(28,24,19,0.36)] py-7 md:flex">
            <nav aria-label="Filter by category" className="flex flex-wrap gap-2.5 text-[15px]">
              {[{ label: "All", slug: undefined }, ...categories.map((c) => ({ label: c.label, slug: c.slug }))].map((item) => {
                const active = requestedCategory === item.slug || (!requestedCategory && !item.slug);
                return (
                  <Link
                    key={item.label}
                    href={buildHref({ q, category: item.slug })}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-full px-5 py-2.5 ${active ? "bg-gold text-ivory" : "border border-[rgba(28,24,19,0.36)] text-charcoal hover:border-gold"}`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="w-[320px] shrink-0 border-b border-[rgba(28,24,19,0.36)]">{searchForm}</div>
          </div>

          <div className="border-b border-[rgba(28,24,19,0.36)] py-6 md:hidden">
            <CategorySelect options={categoryOptions} value={currentCategoryHref} />
            <div className="mt-5 border-b border-[rgba(28,24,19,0.36)]">{searchForm}</div>
          </div>

          <p className="mt-6 text-sm text-muted" aria-live="polite">
            {results.length} {results.length === 1 ? "article" : "articles"} found
            {requestedLabel ? ` in ${requestedLabel}` : ""}
            {q ? ` matching “${q}”` : ""}.
          </p>

          {/* Featured article: image and text side by side on desktop. Hidden while filtering. */}
          {!isFiltered && featured ? (
            <article aria-labelledby="featured-article" className="grid gap-10 border-b border-[rgba(28,24,19,0.36)] py-10 md:grid-cols-[1.15fr_1fr] md:items-center md:gap-20 md:py-[72px]">
              <div className="relative aspect-[4/3] overflow-hidden bg-sand">
                {featured.featuredImage ? (
                  <Image src={featured.featuredImage} alt="" fill sizes="(min-width: 768px) 600px, 100vw" className="object-cover" style={{ objectPosition: featured.featuredImageFocus }} priority />
                ) : null}
              </div>
              <div>
                <p className="mb-4 flex flex-wrap gap-3.5 text-sm text-charcoal">
                  <span className="text-gold">{insightCategoryName(featured)}</span>
                  <time dateTime={featured.publishedAt}>{formatDate(featured.publishedAt)}</time>
                  <span>{featured.readingTime} min read</span>
                </p>
                <h2 id="featured-article" className="font-display text-[38px] font-normal leading-[1.1] md:text-[56px] md:leading-[1.08]">
                  <Link href={`/insights/${featured.slug}`} className="text-charcoal hover:text-gold">
                    {featured.title}
                  </Link>
                </h2>
                {featured.excerpt ? <p className="mt-5 text-[16px] leading-[1.7] text-charcoal md:mt-5 md:max-w-[560px] md:text-[18px]">{featured.excerpt}</p> : null}
                <Link href={`/insights/${featured.slug}`} className="mt-7 inline-block border-b border-gold pb-1.5 text-[15px] text-charcoal">
                  Read article
                </Link>
              </div>
            </article>
          ) : null}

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
            <ul className="mt-12 grid gap-12 md:mt-0 md:grid-cols-3 md:gap-x-10 md:gap-y-16 md:pt-[72px]">
              {visible.map((article) => (
                <li key={article.slug} className="flex">
                  <article className="flex w-full flex-col md:rounded-[6px] md:border md:border-[rgba(28,24,19,0.36)] md:bg-ivory md:p-4">
                    <Link href={`/insights/${article.slug}`} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/3] overflow-hidden bg-sand md:mb-6 mb-5">
                      {article.featuredImage ? (
                        <Image src={article.featuredImage} alt="" fill sizes="(min-width: 768px) 400px, 100vw" className="object-cover" style={{ objectPosition: article.featuredImageFocus }} />
                      ) : null}
                    </Link>
                    <p className="mb-3 flex flex-wrap gap-3.5 text-sm text-charcoal md:mb-3.5">
                      <span className="text-gold">{insightCategoryName(article)}</span>
                      <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
                      <span>{article.readingTime} min read</span>
                    </p>
                    <h2 className="mb-3 font-display text-[26px] font-normal leading-[1.2] md:mb-3.5 md:text-[30px] md:leading-[1.18]">
                      <Link href={`/insights/${article.slug}`} className="text-charcoal hover:text-gold">
                        {article.title}
                      </Link>
                    </h2>
                    {article.excerpt ? <p className="text-[15px] leading-[1.65] text-charcoal md:text-[16px]">{article.excerpt}</p> : null}
                  </article>
                </li>
              ))}
            </ul>
          )}

          {pageCount > 1 ? (
            <nav aria-label="Pagination" className="mt-16 flex items-center justify-between gap-4 border-t border-[rgba(28,24,19,0.36)] pt-6 text-[15px] md:mt-24">
              {currentPage > 1 ? (
                <Link href={buildHref({ q, category: requestedCategory, page: currentPage - 1 })} className="text-charcoal">
                  Previous
                </Link>
              ) : (
                <span />
              )}
              <span className="text-charcoal">
                Page {currentPage} of {pageCount}
              </span>
              {currentPage < pageCount ? (
                <Link href={buildHref({ q, category: requestedCategory, page: currentPage + 1 })} className="border-b border-gold pb-1 text-charcoal">
                  Next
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
