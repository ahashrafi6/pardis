import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentAdmin } from "@/lib/auth";
import { ALLOWED_MIME_TYPES, MAX_UPLOAD_BYTES, detectImageMime, saveUpload } from "@/lib/uploads";

export async function GET(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 401 });
  }

  const url = new URL(request.url);
  const query = (url.searchParams.get("q") ?? "").trim();
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit") ?? 100), 1), 200);

  const items = await prisma.media.findMany({
    where: query
      ? {
          OR: [
            { filename: { contains: query } },
            { alt: { contains: query } },
            { path: { contains: query } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    take: limit,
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

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "فرم آپلود معتبر نیست." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "فایلی انتخاب نشده است." }, { status: 400 });
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "حجم فایل بیشتر از ۵ مگابایت است." }, { status: 413 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const mimeType = detectImageMime(buffer);

  if (!mimeType || !ALLOWED_MIME_TYPES.includes(mimeType)) {
    return NextResponse.json(
      { error: "فقط تصویرهای JPG، PNG، WebP و AVIF پذیرفته می‌شوند." },
      { status: 415 },
    );
  }

  const altInput = formData.get("alt");
  const alt = typeof altInput === "string" ? altInput.trim().slice(0, 200) : "";
  const filenameInput = formData.get("filename");
  const originalName =
    typeof filenameInput === "string" && filenameInput.trim()
      ? filenameInput.trim().slice(0, 200)
      : file.name.slice(0, 200);

  try {
    const stored = await saveUpload(buffer, mimeType);

    const item = await prisma.media.create({
      data: {
        filename: originalName || stored.filename,
        path: stored.path,
        mimeType: stored.mimeType,
        sizeBytes: stored.sizeBytes,
        alt: alt || originalName || stored.filename,
      },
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

    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "ذخیره فایل انجام نشد." }, { status: 500 });
  }
}
