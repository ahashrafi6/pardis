import { NextResponse, type NextRequest } from "next/server";
import { unsealData } from "iron-session";

const LOGIN_PATH = "/admin/login";
const COOKIE_NAME = "pardis_admin_session";

/**
 * Gate every admin route before React renders, so unauthenticated requests
 * never receive admin HTML or data. The signature is verified here and the
 * session is verified again in the dashboard layout and every server action.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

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
  matcher: ["/admin", "/admin/:path*"],
};
