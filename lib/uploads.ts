import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const UPLOADS_PUBLIC_PREFIX = "/uploads";

export type AllowedMimeType = "image/png" | "image/jpeg" | "image/webp" | "image/avif";

const EXTENSION_BY_TYPE: Record<AllowedMimeType, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
};

export const ALLOWED_MIME_TYPES = Object.keys(EXTENSION_BY_TYPE) as AllowedMimeType[];

export function extensionForMime(mime: AllowedMimeType): string {
  return EXTENSION_BY_TYPE[mime];
}

function startsWith(buffer: Buffer, bytes: number[], offset = 0): boolean {
  if (buffer.length < offset + bytes.length) return false;
  return bytes.every((byte, index) => buffer[offset + index] === byte);
}

/**
 * Verifies the real file signature instead of trusting the browser supplied
 * MIME type, so a renamed HTML/JS file cannot enter the public folder.
 */
export function detectImageMime(buffer: Buffer): AllowedMimeType | null {
  if (startsWith(buffer, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";

  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  if (buffer.length >= 12 && buffer.toString("ascii", 4, 8) === "ftyp") {
    const brand = buffer.toString("ascii", 8, 12);
    if (brand === "avif" || brand === "avis") return "image/avif";
  }

  return null;
}

export type SavedUpload = {
  filename: string;
  path: string;
  mimeType: AllowedMimeType;
  sizeBytes: number;
};

export async function saveUpload(buffer: Buffer, mimeType: AllowedMimeType): Promise<SavedUpload> {
  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const relativeDir = path.posix.join("uploads", year, month);
  const absoluteDir = path.join(process.cwd(), "public", relativeDir);

  await mkdir(absoluteDir, { recursive: true });

  const filename = `${Date.now()}-${randomBytes(6).toString("hex")}.${extensionForMime(mimeType)}`;
  await writeFile(path.join(absoluteDir, filename), buffer);

  return {
    filename,
    path: `/${relativeDir}/${filename}`,
    mimeType,
    sizeBytes: buffer.byteLength,
  };
}

export function uploadAbsolutePath(publicPath: string): string | null {
  if (!publicPath.startsWith(`${UPLOADS_PUBLIC_PREFIX}/`)) return null;

  const uploadsRoot = path.join(process.cwd(), "public", "uploads");
  const absolute = path.resolve(process.cwd(), "public", publicPath.replace(/^\//, ""));

  if (!absolute.startsWith(`${uploadsRoot}${path.sep}`)) return null;
  return absolute;
}

export async function deleteUpload(publicPath: string): Promise<void> {
  const absolute = uploadAbsolutePath(publicPath);
  if (!absolute) return;

  try {
    await unlink(absolute);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
  }
}
