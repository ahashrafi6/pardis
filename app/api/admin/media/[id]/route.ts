import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentAdmin } from "@/lib/auth";
import { deleteUpload } from "@/lib/uploads";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 401 });
  }

  const { id } = await params;

  const media = await prisma.media.findUnique({
    where: { id },
    select: { id: true, path: true },
  });

  if (!media) {
    return NextResponse.json({ error: "فایل پیدا نشد." }, { status: 404 });
  }

  try {
    await deleteUpload(media.path);
    await prisma.media.delete({ where: { id: media.id } });
  } catch {
    return NextResponse.json({ error: "حذف فایل انجام نشد." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
