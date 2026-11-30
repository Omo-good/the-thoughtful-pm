import { defineQuery } from "next-sanity";

// Every query excludes drafts explicitly as well as through the published perspective.
export const ARTICLES_QUERY = defineQuery(`
  *[_type == "article" && published == true && !(_id in path("drafts.**"))] | order(publishedAt desc) {
    "slug": slug.current,
    title,
    "categories": categories[]->{ "slug": slug.current, "label": title },
    tags,
    publishedAt,
    summary,
    "coverUrl": cover.asset->url,
    "coverFocus": cover.hotspot{ x, y }
  }
`);

export const ARTICLE_BY_SLUG_QUERY = defineQuery(`
  *[_type == "article" && slug.current == $slug && published == true && !(_id in path("drafts.**"))][0] {
    "slug": slug.current,
    title,
    "categories": categories[]->{ "slug": slug.current, "label": title },
    tags,
    publishedAt,
    summary,
    "coverUrl": cover.asset->url,
    "coverFocus": cover.hotspot{ x, y },
    body,
    "related": related[]->{ "slug": slug.current, title, "coverUrl": cover.asset->url, summary }
  }
`);

export const INSIGHT_CATEGORIES_QUERY = defineQuery(`
  *[_type == "insightCategory" && defined(slug.current)] | order(order asc, title asc) {
    "slug": slug.current,
    "label": title
  }
`);
