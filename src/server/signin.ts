import 'server-only';
import { q } from './db';
import { GameError } from './game';
import { hashToken, playerFromKey, type Player } from './session';
import { DUMMY_HASH, checkPassword, hashPassword, sessionTokenFor, tempPassword, verifyPassword } from './password';

const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;

const cleanName = (v: unknown) => String(v ?? '').trim().replace(/\s+/g, ' ').toLowerCase();

async function throttleCheck(nameKey: string): Promise<void> {
  const rows = await q<{ locked_until_ms: number }>(`SELECT locked_until_ms FROM login_throttle WHERE name_key = $1`, [nameKey]);
  if (rows[0] && Number(rows[0].locked_until_ms) > Date.now()) {
    throw new GameError('Too many wrong tries for that name. Wait 15 minutes, or ask your organiser to reset your password.');
  }
}

async function throttleFail(nameKey: string): Promise<void> {
  const now = Date.now();
  await q(
    `INSERT INTO login_throttle (name_key, fails, window_start_ms, locked_until_ms) VALUES ($1, 1, $2::double precision, 0)
       ON CONFLICT (name_key) DO UPDATE SET
         fails = CASE WHEN login_throttle.window_start_ms < $3::double precision THEN 1 ELSE login_throttle.fails + 1 END,
         window_start_ms = CASE WHEN login_throttle.window_start_ms < $3::double precision THEN $2::double precision ELSE login_throttle.window_start_ms END,
         locked_until_ms = CASE WHEN login_throttle.window_start_ms >= $3::double precision AND login_throttle.fails + 1 >= $4::integer THEN $5::double precision ELSE 0 END`,
    [nameKey, now, now - WINDOW_MS, MAX_FAILS, now + WINDOW_MS],
  );
}

const throttleClear = (nameKey: string) => q(`DELETE FROM login_throttle WHERE name_key = $1`, [nameKey]);

/** Store a new password for a player and return the session key for it. Sessions on other devices end. */
export async function applyPassword(playerId: string, password: string): Promise<string> {
  const stored = await hashPassword(password);
  const token = sessionTokenFor(stored);
  await q(`UPDATE players SET password_hash = $1, token_hash = $2 WHERE id = $3`, [stored, hashToken(token), playerId]);
  return `${playerId}.${token}`;
}

/** Sign in with climber name and password. Returns the session key. */
export async function signInWithPassword(body: { name?: unknown; password?: unknown }): Promise<{ key: string; name: string }> {
  const nameKey = cleanName(body.name);
  const password = String(body.password ?? '');
  if (!nameKey || !password) throw new GameError('Enter your climber name and password.');
  await throttleCheck(nameKey);
  const rows = await q<{ id: string; name: string; password_hash: string | null }>(`SELECT id, name, password_hash FROM players WHERE name_key = $1`, [nameKey]);
  const row = rows[0];
  const stored = row?.password_hash || DUMMY_HASH;
  const ok = (await verifyPassword(password, stored)) && Boolean(row?.password_hash);
  if (!ok || !row) {
    await throttleFail(nameKey);
    throw new GameError('That name and password do not match. If you joined before passwords were added, use your climber key instead.');
  }
  await throttleClear(nameKey);
  return { key: `${row.id}.${sessionTokenFor(stored)}`, name: row.name };
}

/** Sign in with an old climber key. Stops working once the climber sets a password. */
export async function signInWithKey(keyIn: unknown): Promise<{ key: string; name: string }> {
  const key = String(keyIn ?? '').trim();
  const player = await playerFromKey(key);
  if (!player) throw new GameError('That climber key does not work. If you have set a password since, sign in with your climber name and password.');
  return { key, name: player.name };
}

/** Set or change the signed-in climber's password. Changing needs the current one. */
export async function setPassword(player: Player, body: { current?: unknown; password?: unknown }): Promise<{ key: string }> {
  const next = String(body.password ?? '');
  const bad = checkPassword(next, player.name);
  if (bad) throw new GameError(bad);
  const nameKey = player.name.trim().toLowerCase();
  const rows = await q<{ password_hash: string | null }>(`SELECT password_hash FROM players WHERE id = $1`, [player.id]);
  const existing = rows[0]?.password_hash;
  if (existing) {
    await throttleCheck(nameKey);
    if (!(await verifyPassword(String(body.current ?? ''), existing))) {
      await throttleFail(nameKey);
      throw new GameError('Your current password is not right.');
    }
    await throttleClear(nameKey);
  }
  return { key: await applyPassword(player.id, next) };
}

/** Organiser reset: gives a climber a temporary password and returns it once. */
export async function organiserReset(playerId: string): Promise<{ password: string; name: string }> {
  const rows = await q<{ name: string; name_key: string }>(`SELECT name, name_key FROM players WHERE id = $1`, [playerId]);
  if (!rows[0]) throw new GameError('No such climber.');
  const password = tempPassword();
  await applyPassword(playerId, password);
  await throttleClear(rows[0].name_key);
  return { password, name: rows[0].name };
}
