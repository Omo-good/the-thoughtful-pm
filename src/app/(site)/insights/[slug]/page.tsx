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
import { ShareButton } from "@/components/insights/ShareButton";
import { CopyLinkButton, SaveButton } from "@/components/insights/ArticleActions";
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
  const { html: bodyHtml, toc: tocItems } = addHeadingIds(article.html);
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

  const textAction = "text-[15px] text-charcoal underline-offset-8 hover:underline focus-visible:underline";
  const toc = (
    <nav aria-label="On this page" className="flex flex-col gap-4">
      <p className="text-sm text-muted">On this page</p>
      <ul className="flex flex-col gap-3 border-l border-[rgba(28,24,19,0.36)] pl-4 text-[15px] leading-[1.4]">
        {tocItems.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className="text-charcoal hover:text-gold">
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <main id="main" className="flex-1 bg-ivory text-charcoal">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd data={articleJsonLd} />

      <article aria-labelledby="article-title" className="px-6 pb-20 pt-10 md:px-[110px] md:pt-10">
        <p className="text-sm text-charcoal md:text-[15px]">
          <Link href="/insights" className="text-charcoal hover:text-gold">
            Insights
          </Link>{" "}
          / {insightCategoryName(article)}
        </p>

        <div className="md:grid md:grid-cols-[minmax(0,1fr)_300px] md:items-start md:gap-24 md:pt-10">
          <div className="min-w-0">
            <p className="flex flex-wrap gap-x-3 text-sm text-charcoal md:text-[15px]">
              <span className="text-gold">{insightCategoryName(article)}</span>
              <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
              <span>{article.readingTime} min read</span>
            </p>

            <h1 id="article-title" className="mt-5 font-display text-[44px] font-normal leading-[1.08] md:mt-6 md:text-[72px] md:leading-[1.04]">
              {article.title}
            </h1>
            {article.excerpt ? (
              <p className="mt-5 text-[17px] leading-[1.55] text-charcoal md:mt-6 md:max-w-[820px] md:text-[21px]">{article.excerpt}</p>
            ) : null}

            <div className="mt-7 flex flex-col gap-3 border-t border-[rgba(28,24,19,0.36)] py-6 md:mt-9 md:flex-row md:items-center md:justify-between">
              <p className="text-[14px] text-charcoal md:text-[15px]">By {article.author}</p>
              <div className="flex flex-wrap gap-6 md:gap-6">
                <SaveButton slug={article.slug} className={textAction} />
                <ShareButton title={article.title} path={`/insights/${article.slug}`} className={textAction} showIcon={false} />
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(absoluteUrl(`/insights/${article.slug}`))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={textAction}
                >
                  Share on LinkedIn
                </a>
                <CopyLinkButton path={`/insights/${article.slug}`} className={textAction} />
              </div>
            </div>

            <div className="relative mt-6 aspect-[16/9] overflow-hidden bg-sand md:mt-6">
              {article.featuredImage ? (
                <Image src={article.featuredImage} alt="" fill sizes="(min-width: 768px) 800px, 100vw" className="object-cover" style={{ objectPosition: article.featuredImageFocus }} priority />
              ) : null}
            </div>

            {/* On this page sits here on mobile; on desktop it moves to the side column. */}
            {tocItems.length > 0 ? <div className="mt-7 border-t border-[rgba(28,24,19,0.36)] pt-6 md:hidden">{toc}</div> : null}

            <div className="article-body mt-8 max-w-[720px] md:mt-12" dangerouslySetInnerHTML={{ __html: bodyHtml }} />
          </div>

          <aside className="mt-12 flex flex-col gap-12 md:sticky md:top-10 md:mt-0">
            <div className="hidden md:block">{tocItems.length > 0 ? toc : null}</div>
            {related.length > 0 ? (
              <section aria-labelledby="related-heading" className="border-t border-[rgba(28,24,19,0.36)] pt-8">
                <h2 id="related-heading" className="mb-6 text-sm text-muted">
                  Related articles
                </h2>
                <ul className="grid gap-6">
                  {related.map((item) => (
                    <li key={item.slug}>
                      <Link href={`/insights/${item.slug}`} className="block">
                        <span className="block font-display text-[22px] leading-[1.2] text-charcoal hover:text-gold md:text-[24px]">{item.title}</span>
                        <span className="mt-2 block text-[13px] text-muted md:text-[14px]">{item.readingTime} min read</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </aside>
        </div>
      </article>

      {older || newer ? (
        <nav aria-label="More articles" className="mx-6 mt-16 grid gap-6 border-t border-[rgba(28,24,19,0.36)] pt-8 md:mx-[110px] md:mt-24 md:grid-cols-2 md:gap-10">
          <div className="flex flex-col gap-2">
            {older ? (
              <Link href={`/insights/${older.slug}`} className="group">
                <span className="block text-sm text-muted">Previous article</span>
                <span className="mt-2 block font-display text-[22px] leading-[1.2] text-charcoal group-hover:text-gold md:text-[26px]">{older.title}</span>
              </Link>
            ) : null}
          </div>
          <div className="flex flex-col gap-2 md:items-end md:text-right">
            {newer ? (
              <Link href={`/insights/${newer.slug}`} className="group">
                <span className="block text-sm text-muted">Next article</span>
                <span className="mt-2 block font-display text-[22px] leading-[1.2] text-charcoal group-hover:text-gold md:text-[26px]">{newer.title}</span>
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </main>
  );
}
