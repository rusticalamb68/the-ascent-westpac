import 'server-only';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 100;

const COMMON = new Set(['password', 'password1', 'password123', '12345678', '123456789', '1234567890', 'qwertyuiop', 'qwerty123', 'iloveyou', 'letmein123', 'snowflake', 'snowflake1', 'westpac123', 'welcome123', 'abcd1234']);

/** Returns a message when the password is not acceptable, otherwise null. */
export function checkPassword(pw: string, name?: string): string | null {
  if (pw.length < PASSWORD_MIN) return `Choose a password of at least ${PASSWORD_MIN} characters.`;
  if (pw.length > PASSWORD_MAX) return `Passwords can be up to ${PASSWORD_MAX} characters.`;
  const low = pw.toLowerCase();
  if (COMMON.has(low) || /^(.)\1+$/.test(pw)) return 'That password is too easy to guess. Try a short phrase of a few words.';
  if (name && low === name.trim().toLowerCase()) return 'Your password cannot be the same as your climber name.';
  return null;
}

function derive(pw: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(pw.normalize('NFKC'), salt, 32, { N: 16384, r: 8, p: 1 }, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

/** Salted scrypt hash, stored as s1$salt$hash. */
export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(pw, salt);
  return `s1$${salt.toString('base64url')}$${key.toString('base64url')}`;
}

export async function verifyPassword(pw: string, stored: string): Promise<boolean> {
  const [v, s, h] = stored.split('$');
  if (v !== 's1' || !s || !h) return false;
  const want = Buffer.from(h, 'base64url');
  const got = await derive(pw, Buffer.from(s, 'base64url'));
  return want.length === got.length && timingSafeEqual(want, got);
}

/** A hash to compare against when the name does not exist, so timing does not reveal which names are real. */
export const DUMMY_HASH = 's1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

/** The session token for a password: derived from the stored hash, so it changes whenever the password does. */
export function sessionTokenFor(storedHash: string): string {
  return createHash('sha256').update('ascent-session:' + storedHash).digest('base64url');
}

const TEMP_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
export function tempPassword(): string {
  const b = randomBytes(12);
  let out = '';
  for (let i = 0; i < 12; i++) out += TEMP_ALPHABET[b[i] % TEMP_ALPHABET.length];
  return `${out.slice(0, 4)}-${out.slice(4, 8)}-${out.slice(8)}`;
}
