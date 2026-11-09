import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";

export type AdminSession = {
  userId?: string;
  email?: string;
  name?: string;
  role?: "ADMIN" | "EDITOR";
};

const sessionOptions: SessionOptions = {
  cookieName: "pardis_admin_session",
  password: process.env.SESSION_PASSWORD ?? "",
  ttl: 60 * 60 * 8,
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  },
};

export async function getSession() {
  const password = process.env.SESSION_PASSWORD;
  if (!password || password.length < 32) {
    throw new Error("SESSION_PASSWORD must be at least 32 characters long.");
  }

  return getIronSession<AdminSession>(await cookies(), {
    ...sessionOptions,
    password,
  });
}
