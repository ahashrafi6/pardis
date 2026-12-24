import type { Metadata } from "next";
import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { MediaLibrary } from "@/components/admin/media-library";

export const metadata: Metadata = {
  title: "کتابخانه فایل‌ها",
};

export default async function AdminMediaPage() {
  await connection();

  const media = await prisma.media.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      id: true,
      filename: true,
      path: true,
      mimeType: true,
      sizeBytes: true,
      width: true,
      height: true,
      alt: true,
      createdAt: true,
    },
  });

  const items = media.map((item) => ({
    ...item,
    createdAt: item.createdAt.toISOString(),
  }));

  return <MediaLibrary initialItems={items} />;
}
