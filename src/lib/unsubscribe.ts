import { createHmac, timingSafeEqual } from "node:crypto";
import { SITE_URL } from "./config";

// Signerade avregistreringslänkar, så att ingen kan avregistrera någon
// annans adress. Nyckeln är UNSUBSCRIBE_SECRET, eller Resend-nyckeln om
// den inte är satt (byts Resend-nyckeln slutar gamla länkar att fungera).

function secret() {
  return process.env.UNSUBSCRIBE_SECRET?.trim() || process.env.RESEND_API_KEY?.trim() || null;
}

function sign(email: string, key: string) {
  return createHmac("sha256", key).update(`unsubscribe:${email}`).digest("base64url");
}

export function unsubscribeUrl(email: string, { oneClick = false } = {}): string | null {
  const key = secret();
  if (!key) return null;
  const params = new URLSearchParams({ e: email, t: sign(email, key) });
  return `${SITE_URL}${oneClick ? "/api/avregistrera" : "/avregistrera"}?${params}`;
}

export function verifyUnsubscribe(email: unknown, token: unknown): email is string {
  const key = secret();
  if (!key || typeof email !== "string" || typeof token !== "string") return false;
  const expected = Buffer.from(sign(email, key));
  const given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
