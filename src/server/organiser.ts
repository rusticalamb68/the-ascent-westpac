import 'server-only';
import { cookies } from 'next/headers';
import { createHash, timingSafeEqual } from 'node:crypto';

export const ORG_COOKIE = 'ascent_org';
const digest = (s: string) => createHash('sha256').update('ascent-organiser:' + s).digest('hex');

export function keyMatches(input: string): boolean {
  const key = process.env.ADMIN_KEY;
  if (!key || !input) return false;
  const a = Buffer.from(digest(input)), b = Buffer.from(digest(key));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function orgToken(): string | null {
  const key = process.env.ADMIN_KEY;
  return key ? digest(key) : null;
}

/** True when this request carries the organiser cookie. Programme leads sign in with the ADMIN_KEY. */
export async function isOrganiser(): Promise<boolean> {
  const t = orgToken();
  const got = (await cookies()).get(ORG_COOKIE)?.value;
  if (!t || !got || got.length !== t.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(t));
}
