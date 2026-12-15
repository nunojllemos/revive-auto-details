import { cookies } from "next/headers";
import {
  SESSION_COOKIE,
  sessionCookieOptions,
  verifySessionToken,
} from "./auth-core";

export { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "./auth-core";

export async function getCurrentUser(): Promise<{ id: string; name: string } | null> {
  const store = await cookies();
  const session = await verifySessionToken(store.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  return { id: session.sub, name: session.name };
}