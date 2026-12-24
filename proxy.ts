import { NextResponse, type NextRequest } from "next/server";
import { unsealData } from "iron-session";
import { prisma } from "@/lib/db";
import { BLOG_POSTS_PER_PAGE } from "@/lib/blog";

const LOGIN_PATH = "/6415/login";
const COOKIE_NAME = "pardis_admin_session";
const NOT_FOUND_PATH = "/_not-found";
const BLOG_CHECK_TTL_MS = 10_000;

const publishedWhere = { status: "PUBLISHED" as const, deletedAt: null };

/**
 * Archive pages use PPR, so `notFound()` runs after the shell has streamed and
 * the response keeps a 200 status. Proxy checks decide before rendering, which
 * preserves real 404 responses for missing articles, categories and page
 * numbers. Results are cached briefly to avoid a query per prefetch.
 */
function validPageNumber(raw: string | undefined): number | null {
  if (!raw || !/^\d+$/.test(raw)) {
    return null;
  }

  const value = Number(raw);
  return Number.isSafeInteger(value) && value >= 2 ? value : null;
}

const blogPathCache = new Map<string, { valid: boolean; expiresAt: number }>();
const servicePathCache = new Map<string, { valid: boolean; expiresAt: number }>();

async function checkBlogPath(pathname: string): Promise<boolean> {
  const segments = pathname.split("/").filter(Boolean);
  const rest = segments.slice(1);

  if (rest[0] === "category") {
    const slug = rest[1];
    if (!slug) {
      return false;
    }

    const category = await prisma.category.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!category) {
      return false;
    }

    if (rest.length === 2) {
      return true;
    }

    if (rest.length === 4 && rest[2] === "page") {
      const page = validPageNumber(rest[3]);
      if (!page) {
        return false;
      }

      const total = await prisma.post.count({
        where: { ...publishedWhere, category: { slug } },
      });

      return page <= Math.max(1, Math.ceil(total / BLOG_POSTS_PER_PAGE));
    }

    return false;
  }

  if (rest[0] === "page") {
    if (rest.length !== 2) {
      return false;
    }

    const page = validPageNumber(rest[1]);
    if (!page) {
      return false;
    }

    const total = await prisma.post.count({ where: publishedWhere });
    return page <= Math.max(1, Math.ceil(total / BLOG_POSTS_PER_PAGE));
  }

  if (rest.length !== 1) {
    return false;
  }

  const post = await prisma.post.findFirst({
    where: { slug: rest[0], ...publishedWhere },
    select: { id: true },
  });

  return Boolean(post);
}

async function isValidBlogPath(pathname: string): Promise<boolean> {
  const cached = blogPathCache.get(pathname);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.valid;
  }

  try {
    const valid = await checkBlogPath(pathname);
    blogPathCache.set(pathname, { valid, expiresAt: Date.now() + BLOG_CHECK_TTL_MS });

    if (blogPathCache.size > 500) {
      blogPathCache.clear();
    }

    return valid;
  } catch (error) {
    console.error("blog proxy check failed", error);
    return true;
  }
}

/**
 * Service pages are streamed with PPR too, so an invalid slug would otherwise
 * return a soft 404. Reject it here before the shell is sent.
 */
async function checkServicePath(pathname: string): Promise<boolean> {
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length !== 2 || segments[0] !== "services") {
    return false;
  }

  const service = await prisma.service.findFirst({
    where: { slug: segments[1], status: "PUBLISHED", deletedAt: null },
    select: { id: true },
  });

  return Boolean(service);
}

async function isValidServicePath(pathname: string): Promise<boolean> {
  const cached = servicePathCache.get(pathname);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.valid;
  }

  try {
    const valid = await checkServicePath(pathname);
    servicePathCache.set(pathname, { valid, expiresAt: Date.now() + BLOG_CHECK_TTL_MS });

    if (servicePathCache.size > 500) {
      servicePathCache.clear();
    }

    return valid;
  } catch (error) {
    console.error("service proxy check failed", error);
    return true;
  }
}

/**
 * Gate every admin route before React renders, so unauthenticated requests
 * never receive admin HTML or data. The signature is verified here and the
 * session is verified again in the dashboard layout and every server action.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/blog") {
    return NextResponse.next();
  }

  if (pathname.startsWith("/blog/")) {
    const valid = await isValidBlogPath(pathname);

    if (!valid) {
      return NextResponse.rewrite(new URL(NOT_FOUND_PATH, request.url));
    }

    return NextResponse.next();
  }

  if (pathname === "/services") {
    return NextResponse.next();
  }

  if (pathname.startsWith("/services/")) {
    const valid = await isValidServicePath(pathname);

    if (!valid) {
      return NextResponse.rewrite(new URL(NOT_FOUND_PATH, request.url));
    }

    return NextResponse.next();
  }

  if (pathname === LOGIN_PATH) {
    return NextResponse.next();
  }

  const sealed = request.cookies.get(COOKIE_NAME)?.value;
  const password = process.env.SESSION_PASSWORD;

  if (!sealed || !password || password.length < 32) {
    return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
  }

  try {
    const session = await unsealData<{ userId?: string }>(sealed, {
      password,
      ttl: 60 * 60 * 8,
    });

    if (!session.userId) {
      return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
    }
  } catch {
    return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/6415", "/6415/:path*", "/blog/:path*", "/services/:path*"],
};
