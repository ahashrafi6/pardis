import Image from "next/image";
import Link from "next/link";
import { Clock3 } from "lucide-react";

export type PostCardData = {
  slug: string;
  title: string;
  category: string;
  image: string;
  imageAlt: string;
  readingTime: string;
  date: string;
};

export function PostCard({ post }: { post: PostCardData }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card">
      {/* TODO(phase-03): link to /blog/[slug] once the blog is live. */}
      <Link
        href="/#articles"
        className="relative block h-48 overflow-hidden"
        tabIndex={-1}
        aria-hidden="true"
      >
        <Image
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-500 group-hover:scale-[1.06]"
        />
        <span className="absolute top-3 right-3 rounded-full bg-brand-orange px-3 py-1 text-xs font-bold text-white">
          {post.category}
        </span>
      </Link>
      <div className="p-4">
        <h3 className="mb-4 line-clamp-2 text-sm leading-7 font-extrabold text-brand-navy">
          <Link href="/#articles" className="transition hover:text-brand-orange">
            {post.title}
          </Link>
        </h3>
        <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
          <span className="flex items-center gap-1">
            <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
            {post.readingTime}
          </span>
          <span>{post.date}</span>
        </div>
      </div>
    </article>
  );
}
