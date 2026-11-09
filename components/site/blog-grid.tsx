import { PostCard } from "@/components/site/post-card";
import { formatPostDate, formatReadingTime } from "@/lib/format";
import type { PostListItem } from "@/lib/queries/posts";

const FALLBACK_IMAGE = "/images/article-decor.jpg";

export function BlogGrid({
  posts,
  emptyMessage = "هنوز مقاله‌ای در این بخش منتشر نشده است.",
}: {
  posts: PostListItem[];
  emptyMessage?: string;
}) {
  if (posts.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-12 text-center text-sm text-slate-500">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={{
            slug: post.slug,
            title: post.title,
            category: post.category.title,
            image: post.coverImage ?? FALLBACK_IMAGE,
            imageAlt: post.coverAlt ?? post.title,
            readingTime: formatReadingTime(post.readingMinutes),
            date: post.publishedAt ? formatPostDate(post.publishedAt) : "",
          }}
        />
      ))}
    </div>
  );
}
