import Image from "next/image";
import Link from "next/link";
import type { InsightMeta } from "@/lib/content";
import { insightCategoryName } from "@/data/content-categories";
import { formatDate } from "@/lib/utils";
import { ReadingTime } from "@/components/ui/ReadingTime";

export function ArticleCard({
  article,
  as: Heading = "h3",
}: {
  article: InsightMeta;
  as?: "h2" | "h3";
}) {
  return (
    <article className="card flex h-full flex-col gap-4 overflow-hidden rounded-none p-0">
      {article.featuredImage ? (
        <Link
          href={`/insights/${article.slug}`}
          tabIndex={-1}
          aria-hidden="true"
          className="relative block aspect-[16/9] w-full"
        >
          <Image
            src={article.featuredImage}
            alt=""
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
            className="object-cover"
            style={{ objectPosition: article.featuredImageFocus }}
          />
        </Link>
      ) : (
        <div aria-hidden="true" className="aspect-[16/9] w-full bg-sand" />
      )}
      <div className="flex flex-1 flex-col gap-4 p-7">
        <p className="eyebrow">{insightCategoryName(article)}</p>
        <Heading className="text-2xl">
          <Link href={`/insights/${article.slug}`} className="hover:text-teal">
            {article.title}
          </Link>
        </Heading>
        {article.excerpt ? (
          <p className="text-charcoal/85">{article.excerpt}</p>
        ) : null}
        <p className="mt-auto text-sm text-muted">
          <time dateTime={article.publishedAt}>
            {formatDate(article.publishedAt)}
          </time>
          <span aria-hidden="true"> · </span>
          <ReadingTime minutes={article.readingTime} />
        </p>
      </div>
    </article>
  );
}
