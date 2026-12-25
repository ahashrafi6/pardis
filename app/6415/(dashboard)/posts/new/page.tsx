import type { Metadata } from "next";
import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { emptyPostForm } from "@/lib/post-form";
import { PostForm } from "@/components/admin/post-form";

export const metadata: Metadata = {
  title: "افزودن مقاله",
};

export default async function NewPostPage() {
  await connection();

  const categories = await prisma.category.findMany({
    orderBy: [{ order: "asc" }, { title: "asc" }],
    select: { id: true, title: true, slug: true },
  });

  return (
    <PostForm
      initial={{ ...emptyPostForm, categoryId: categories[0]?.id ?? "" }}
      categories={categories}
    />
  );
}
