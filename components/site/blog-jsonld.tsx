import { siteConfig } from "@/lib/site-config";
import type { PostListItem } from "@/lib/queries/posts";

export function BlogListJsonLd({
  posts,
  page,
  category,
}: {
  posts: PostListItem[];
  page: number;
  category?: { slug: string; title: string };
}) {
  const baseUrl = `${siteConfig.url}/blog`;
  const pageUrl = page <= 1 ? baseUrl : `${baseUrl}/page/${page}`;
  const categoryBaseUrl = category ? `${baseUrl}/category/${category.slug}` : null;
  const listUrl = categoryBaseUrl
    ? page <= 1
      ? categoryBaseUrl
      : `${categoryBaseUrl}/page/${page}`
    : pageUrl;

  const breadcrumbItems = [
    { "@type": "ListItem", position: 1, name: "خانه", item: siteConfig.url },
    { "@type": "ListItem", position: 2, name: "مقالات", item: baseUrl },
    ...(category
      ? [
          {
            "@type": "ListItem",
            position: 3,
            name: category.title,
            item: categoryBaseUrl,
          },
        ]
      : []),
    ...(page > 1
      ? [
          {
            "@type": "ListItem",
            position: category ? 4 : 3,
            name: `صفحه ${page}`,
            item: listUrl,
          },
        ]
      : []),
  ];

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems,
  };

  const collection = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${listUrl}#collection`,
    name: category ? `مقالات ${category.title}` : "مقالات پردیس سرویس",
    url: listUrl,
    inLanguage: "fa-IR",
    isPartOf: { "@id": `${siteConfig.url}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteConfig.url}/blog/${post.slug}`,
        name: post.title,
      })),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify([breadcrumb, collection]).replace(/</g, "\\u003c"),
      }}
    />
  );
}
