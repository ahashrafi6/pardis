import { readFile } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";
import { uploadAbsolutePath } from "@/lib/uploads";

const CONTENT_TYPE_BY_EXTENSION: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

/**
 * Next's production server builds its public-folder manifest at startup, so a
 * file uploaded at runtime is not served by the static handler. This route
 * reads uploads straight from disk and keeps their public URL stable.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  await connection();

  const { path: segments } = await params;

  if (
    !Array.isArray(segments) ||
    segments.length === 0 ||
    segments.some((segment) => !segment || segment.includes("..") || /[\\/]/.test(segment))
  ) {
    return new Response("Not found", { status: 404 });
  }

  const publicPath = `/uploads/${segments.join("/")}`;
  const absolute = uploadAbsolutePath(publicPath);

  if (!absolute) {
    return new Response("Not found", { status: 404 });
  }

  const contentType = CONTENT_TYPE_BY_EXTENSION[path.extname(absolute).toLowerCase()];
  if (!contentType) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const file = await readFile(absolute);

    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(file.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
