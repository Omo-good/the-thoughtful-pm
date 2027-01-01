import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/metadata";
import { getInsightDetail, getInsightList, getRelatedInsightList } from "@/lib/insights-source";
import { addHeadingIds } from "@/lib/article-toc";
import { insightCategoryName } from "@/data/content-categories";
import { formatDate } from "@/lib/utils";
import { breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { ReadingTime } from "@/components/ui/ReadingTime";
import { ShareButton } from "@/components/insights/ShareButton";
import { CopyLinkButton, SaveButton } from "@/components/insights/ArticleActions";
import { ArticleCard } from "@/components/insights/ArticleCard";
import { absoluteUrl, siteConfig } from "@/data/site-config";


// No generateStaticParams: with Cache Components it must return at least one entry, and there
// are no published articles yet. Articles render on demand, and drafts or unknown slugs return 404.

type Params = Promise<{ slug: string }>;

// Sanity articles appear within five minutes of publishing, without a redeploy.
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getInsightDetail(slug);
  if (!article) return { title: "Article not found" };
  return buildMetadata({
    title: article.seoTitle,
    description: article.seoDescription,
    path: `/insights/${article.slug}`,
    type: "article",
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt ?? article.publishedAt,
  });
}

export default async function InsightArticlePage({ params }: { params: Params }) {
  const { slug } = await params;
  const article = await getInsightDetail(slug);
  if (!article) notFound();

  const crumbs = [{ label: "Home", href: "/" }, { label: "Insights", href: "/insights" }, { label: article.title }];
  const related = await getRelatedInsightList(article, 3);
  const { html: bodyHtml, toc } = addHeadingIds(article.html);
  // Newest first. Previous means the older article, next means the newer one.
  const ordered = [...(await getInsightList())].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const position = ordered.findIndex((a) => a.slug === article.slug);
  const newer = position > 0 ? ordered[position - 1] : null;
  const older = position >= 0 && position < ordered.length - 1 ? ordered[position + 1] : null;
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.seoTitle,
    description: article.seoDescription,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt ?? article.publishedAt,
    author: { "@type": "Person", name: article.author },
    mainEntityOfPage: absoluteUrl(`/insights/${article.slug}`),
    publisher: { "@type": "Organization", name: siteConfig.brandName },
  };

  return (
    <main id="main" className="flex-1 bg-ivory text-charcoal">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd data={articleJsonLd} />

      <article aria-labelledby="article-title" className="px-6 pb-20 pt-12 md:px-[110px] md:pt-[50px]">
        <div className="flex items-center justify-between gap-6 pb-7 text-sm text-[#4A4034]">
          <Link href="/insights" className="text-gold underline underline-offset-8">
            All insights
          </Link>
          <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-gold">{insightCategoryName(article)}</span>
        </div>

        {article.featuredImage ? (
          <header className="relative mt-10 h-[520px] w-full overflow-hidden bg-sand md:h-[760px]">
            <Image src={article.featuredImage} alt="" fill sizes="(min-width: 768px) 1220px, 100vw" className="object-cover" style={{ objectPosition: article.featuredImageFocus }} priority />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-[rgba(28,24,19,0.84)] to-transparent" />
            <div className="absolute inset-x-6 bottom-8 text-ivory md:inset-x-16 md:bottom-16">
              <span className="inline-block bg-ivory px-3 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal">
                {insightCategoryName(article)}
              </span>
              <h1 id="article-title" className="mt-6 max-w-[1150px] font-display text-[clamp(2.5rem,6vw,5.75rem)] font-normal leading-[1.02] tracking-[-0.02em] text-ivory">
                {article.title}
              </h1>
            </div>
          </header>
        ) : (
          <h1 id="article-title" className="max-w-[1200px] font-display text-[clamp(3rem,7vw,7rem)] font-normal leading-[1.0] tracking-[-0.02em]">
            {article.title}
          </h1>
        )}

        <div className="grid border-b border-[rgba(28,24,19,0.14)] md:grid-cols-[1fr_2fr]">
          <div className="flex flex-col gap-6 border-[rgba(28,24,19,0.14)] py-11 text-sm text-[#4A4034] md:border-r md:pr-10">
            <div>
              <span className="text-sm text-muted">Written by</span>
              <div className="mt-2">{article.author}</div>
            </div>
            <div>
              <span className="text-sm text-muted">Published</span>
              <div className="mt-2">
                <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
              </div>
            </div>
            <div>
              <span className="text-sm text-muted">Reading time</span>
              <div className="mt-2">
                <ReadingTime minutes={article.readingTime} />
              </div>
            </div>
            {article.updatedAt ? (
              <div className="text-xs">
                Updated <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
              </div>
            ) : null}
          </div>
          {article.excerpt ? (
            <p className="py-11 font-display text-[clamp(1.5rem,2.4vw,2.1rem)] italic leading-[1.42] text-[#4A4034] md:pl-16">{article.excerpt}</p>
          ) : null}
        </div>

        <div className="grid gap-16 pt-20 md:grid-cols-[7fr_5fr] md:gap-[110px]">
          <div className="article-body max-w-[700px]" dangerouslySetInnerHTML={{ __html: bodyHtml }} />
          <aside className="flex flex-col gap-6 border-t border-[rgba(28,24,19,0.14)] pt-7 md:border-t-0 md:pt-0">
            {article.tags?.length ? (
              <>
                <span className="text-sm text-muted">Tags</span>
                <ul className="flex flex-wrap gap-2">
                  {article.tags.map((tag) => (
                    <li key={tag} className="text-sm text-muted">
                      {tag}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
            {toc.length > 0 ? (
              <nav aria-label="On this page" className="flex flex-col gap-3">
                <span className="text-sm text-muted">On this page</span>
                <ul className="flex flex-col gap-2 text-sm">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="text-[#4A4034] underline-offset-4 hover:text-gold hover:underline">
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
            <span className="text-sm text-muted">Share</span>
            <div className="flex flex-wrap gap-3">
              <SaveButton slug={article.slug} />
              <ShareButton title={article.title} path={`/insights/${article.slug}`} />
              <CopyLinkButton path={`/insights/${article.slug}`} />
            </div>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(absoluteUrl(`/insights/${article.slug}`))}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-sm text-gold underline underline-offset-8"
            >
              Share on LinkedIn
            </a>
          </aside>
        </div>
      </article>

      {older || newer ? (
        <nav aria-label="More articles" className="grid gap-10 border-t border-[rgba(28,24,19,0.14)] px-6 py-16 md:grid-cols-2 md:px-[110px]">
          <div className="flex flex-col gap-3">
            {older ? (
              <>
                <span className="text-sm text-muted">Previous article</span>
                <Link href={`/insights/${older.slug}`} className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.15] text-charcoal hover:text-gold">
                  {older.title}
                </Link>
              </>
            ) : null}
          </div>
          <div className="flex flex-col gap-3 md:items-end md:text-right">
            {newer ? (
              <>
                <span className="text-sm text-muted">Next article</span>
                <Link href={`/insights/${newer.slug}`} className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.15] text-charcoal hover:text-gold">
                  {newer.title}
                </Link>
              </>
            ) : null}
          </div>
        </nav>
      ) : null}

      {related.length > 0 ? (
        <section aria-labelledby="related-heading" className="px-6 pb-24 md:px-[110px]">
          <div className="flex flex-col gap-6 border-t border-[rgba(28,24,19,0.14)] pt-16 md:flex-row md:items-end md:justify-between">
            <h2 id="related-heading" className="font-display text-[clamp(2.5rem,4vw,3.5rem)] font-normal leading-[1.05]">
              Keep reading
            </h2>
            <Link href="/insights" className="text-gold underline underline-offset-8">
              All insights
            </Link>
          </div>
          <div className="mt-11 grid gap-7 md:grid-cols-3">
            {related.map((item) => (
              <ArticleCard key={item.slug} article={item} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
