import 'server-only';
import { q } from './db';
import { CHALLENGES } from '@/content/challenges';
import { nzDay, nzDayStartMs } from './time';

// Speed to competence: 0 to 100 per challenge. Full marks = first try, no hints, at or under the expected time.
export const BENCH_MIN: Record<number, number> = { 1: 3, 2: 6, 3: 10 }; // placeholder, to be calibrated from experienced analysts
const TRY_PENALTY = 0.15, HINT_PENALTY = 0.08, SPEED_FLOOR = 0.25, ACC_FLOOR = 0.2;

export function scoreAttempt(a: { tries: number; hints: number; revealed: boolean; solved: boolean; minutes: number; difficulty: number }): number {
  if (!a.solved || a.revealed) return 0;
  const acc = Math.max(ACC_FLOOR, 1 - TRY_PENALTY * (a.tries - 1) - HINT_PENALTY * a.hints);
  const speed = Math.max(SPEED_FLOOR, Math.min(1, (BENCH_MIN[a.difficulty] ?? 6) / Math.max(a.minutes, 0.1)));
  return Math.round(1000 * acc * speed) / 10;
}

export type ProgressRow = {
  playerId: string; id: string; title: string; skill: string; camp: string; difficulty: number;
  tries: number; hints: number; revealed: boolean; solved: boolean; minutes: number; bench: number; score: number; playedMs: number;
};

type Raw = { player_id: string; challenge_id: string; started_ms: number; tries: number; hints: number; solved_ms: number | null; revealed: boolean; duration_ms: number | null };

function toRows(raws: Raw[]): ProgressRow[] {
  const sql = new Map(CHALLENGES.filter((c) => c.kind === 'sql').map((c) => [c.id, c]));
  const out: ProgressRow[] = [];
  for (const r of raws) {
    const c = sql.get(r.challenge_id);
    if (!c) continue;
    const solved = r.solved_ms !== null;
    if (!solved && !r.revealed) continue; // still in progress: not a result yet
    const ms = r.duration_ms ?? (r.solved_ms !== null ? r.solved_ms - r.started_ms : 0);
    const minutes = Math.round(Math.max(ms, 0) / 600) / 100;
    const row = { playerId: r.player_id, id: c.id, title: c.title, skill: c.skill, camp: c.camp, difficulty: c.difficulty, tries: r.tries, hints: r.hints, revealed: r.revealed, solved, minutes, bench: BENCH_MIN[c.difficulty] ?? 6, playedMs: r.started_ms };
    out.push({ ...row, score: scoreAttempt(row) });
  }
  return out.sort((a, b) => a.playedMs - b.playedMs);
}

const COLS = 'player_id, challenge_id, started_ms, tries, hints, solved_ms, revealed, duration_ms';

export async function progressRows(playerId: string): Promise<ProgressRow[]> {
  return toRows(await q<Raw>(`SELECT ${COLS} FROM attempts WHERE player_id = $1`, [playerId]));
}

export async function allProgress(): Promise<{ id: string; name: string; league: string; group: string | null; rows: ProgressRow[] }[]> {
  const players = await q<{ id: string; name: string; league: string; group_name: string | null }>(
    `SELECT p.id, p.name, p.league, c.name AS group_name FROM players p LEFT JOIN companies c ON c.id = p.company_id WHERE p.hidden = FALSE ORDER BY p.name`);
  const rows = toRows(await q<Raw>(`SELECT ${COLS} FROM attempts`));
  const by = new Map<string, ProgressRow[]>();
  for (const r of rows) by.set(r.playerId, [...(by.get(r.playerId) ?? []), r]);
  return players.map((p) => ({ id: p.id, name: p.name, league: p.league, group: p.group_name, rows: by.get(p.id) ?? [] }));
}

export function parseCut(v: unknown): { day: string; ms: number } | null {
  const s = typeof v === 'string' ? v : '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(s + 'T00:00:00Z'))) return null;
  return { day: s, ms: nzDayStartMs(s) };
}

export function split(rows: ProgressRow[], cutMs: number | null): { before: ProgressRow[]; after: ProgressRow[] } {
  if (cutMs === null) return { before: [], after: rows };
  return { before: rows.filter((r) => r.playedMs < cutMs), after: rows.filter((r) => r.playedMs >= cutMs) };
}

export const mean = (rows: ProgressRow[]): number | null => (rows.length ? Math.round((10 * rows.reduce((s, r) => s + r.score, 0)) / rows.length) / 10 : null);
export const playedDay = (ms: number): string => nzDay(ms);

export function reason(r: ProgressRow): string {
  const bits: string[] = [];
  if (r.revealed) bits.push('you viewed the answer');
  else if (!r.solved) bits.push('not solved yet');
  else {
    if (r.tries > 1) bits.push(`${r.tries} tries`);
    if (r.hints) bits.push(`${r.hints} hint${r.hints > 1 ? 's' : ''}`);
    if (r.minutes > r.bench * 1.25) bits.push(`${Math.round(r.minutes)} min against about ${r.bench}`);
  }
  return bits.join(', ') || 'a clean solve';
}

export function focusAreas(rows: ProgressRow[]): ProgressRow[] {
  return [...rows].sort((a, b) => a.score - b.score || b.difficulty - a.difficulty).filter((r) => r.score < 75).slice(0, 3);
}
