import { jwtVerify, SignJWT } from "jose";
import type { VercelRequest, VercelResponse } from "@vercel/node";

const SESSION_COOKIE = "sambrama_admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 8;

type AdminSession = {
  id: string;
  email: string;
};

function getSigningKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || new TextEncoder().encode(secret).byteLength < 32) {
    throw new Error("JWT_SECRET must be set to at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

function getCookie(req: VercelRequest, name: string) {
  const parsedCookie = req.cookies?.[name];
  if (parsedCookie) return parsedCookie;

  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return undefined;

  const pair = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));

  return pair?.slice(name.length + 1);
}

export async function createSessionToken(admin: AdminSession) {
  return new SignJWT({ email: admin.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(admin.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSigningKey());
}

export async function getAdminSession(req: VercelRequest): Promise<AdminSession | null> {
  const token = getCookie(req, SESSION_COOKIE);
  if (!token) return null;
  const signingKey = getSigningKey();

  try {
    const { payload } = await jwtVerify(token, signingKey);
    if (typeof payload.sub !== "string" || typeof payload.email !== "string") {
      return null;
    }

    return { id: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}

export function setSessionCookie(res: VercelResponse, token: string) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=${token}; HttpOnly; Path=/; SameSite=Strict; Max-Age=${SESSION_DURATION_SECONDS}${secure}`,
  );
}

export function clearSessionCookie(res: VercelResponse) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0${secure}`,
  );
}

export function setNoStore(res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
}
