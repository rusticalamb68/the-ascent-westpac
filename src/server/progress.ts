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

// ---- Written speed to competence summaries (individual and cohort) ----

export const bandOf = (x: number | null): string => (x === null ? '' : x >= 75 ? 'competent' : x >= 50 ? 'developing' : 'needs focus');
const r1 = (x: number) => (Math.round(x * 10) / 10).toFixed(1);
const r0 = (x: number) => Math.round(x).toFixed(0);
const sign = (x: number) => `${x >= 0 ? '+' : '-'}${Math.abs(Math.round(x))}`;
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

export type Stats = { n: number; score: number | null; timeRatio: number | null; tries: number | null; hints: number | null; firstTry: number; viewed: number };

/** Time, attempts and hints use clean solves only, so a viewed answer does not distort them; it is counted separately. */
export function stats(rows: ProgressRow[]): Stats {
  const solved = rows.filter((r) => r.solved && !r.revealed);
  const bench = solved.reduce((s, r) => s + r.bench, 0);
  return {
    n: rows.length,
    score: mean(rows),
    timeRatio: bench ? solved.reduce((s, r) => s + r.minutes, 0) / bench : null,
    tries: solved.length ? solved.reduce((s, r) => s + r.tries, 0) / solved.length : null,
    hints: solved.length ? solved.reduce((s, r) => s + r.hints, 0) / solved.length : null,
    firstTry: solved.filter((r) => r.tries === 1).length,
    viewed: rows.filter((r) => r.revealed).length,
  };
}

function change(b: Stats, a: Stats): string {
  if (b.score === null || a.score === null) return '';
  const d = a.score - b.score;
  const bands = bandOf(b.score) !== bandOf(a.score) ? `, moving from ${bandOf(b.score)} to ${bandOf(a.score)}` : '';
  const verdict = d >= 15 ? 'That is a strong improvement.' : d >= 5 ? 'That is a clear improvement.' : d > -5 ? 'That is little change.' : 'That is a fall, so the focus areas below are the place to start.';
  return `${sign(d)} points${bands}. ${verdict}`;
}

function detail(b: Stats, a: Stats): string[] {
  const out: string[] = [];
  if (b.timeRatio !== null && a.timeRatio !== null) {
    const faster = a.timeRatio < b.timeRatio - 0.05;
    out.push(`Speed: solves took ${r1(b.timeRatio)} times the expected time before and ${r1(a.timeRatio)} times after (1.0 is exactly the expected time). ${faster ? 'Solving is getting faster against the benchmark.' : a.timeRatio > b.timeRatio + 0.05 ? 'Solving is slower against the benchmark.' : 'Speed against the benchmark is about the same.'}`);
  }
  if (b.tries !== null && a.tries !== null && b.hints !== null && a.hints !== null) {
    out.push(`Accuracy: ${r1(b.tries)} attempts per challenge before and ${r1(a.tries)} after. First-try solves: ${b.firstTry} of ${b.n} before and ${a.firstTry} of ${a.n} after. Hints per challenge: ${r1(b.hints)} before and ${r1(a.hints)} after.${b.viewed + a.viewed > 0 ? ` Answers viewed: ${b.viewed} before and ${a.viewed} after.` : ''}`);
  }
  return out;
}

/** Plain-language summary for one person. With a cut-off date it compares before and after the workshop. */
export function summaryParagraphs(rows: ProgressRow[], cut: { day: string; ms: number } | null): string[] {
  if (rows.length === 0) return [];
  const { before, after } = split(rows, cut?.ms ?? null);
  const a = stats(after);
  const out: string[] = [];
  if (!cut || before.length === 0 || after.length === 0) {
    const s = stats(cut ? (before.length ? before : after) : rows);
    out.push(`${cut ? `Only ${before.length ? 'pre-workshop' : 'post-workshop'} results are available, so there is nothing to compare yet. ` : ''}Across ${plural(s.n, 'challenge')} the average score is ${r0(s.score ?? 0)} (${bandOf(s.score)}).${s.timeRatio !== null ? ` Solves took ${r1(s.timeRatio)} times the expected time, with ${r1(s.tries ?? 0)} attempts and ${r1(s.hints ?? 0)} hints per challenge on average. ${s.firstTry} of ${s.n} were solved on the first try.` : ''}${s.viewed ? ` The answer was viewed on ${s.viewed}.` : ''}`);
    if (!cut) out.push('Choose a workshop date above to compare results before and after it.');
    return out;
  }
  const b = stats(before);
  out.push(`Before ${cut.day} (pre-workshop) the average score was ${r0(b.score ?? 0)} (${bandOf(b.score)}) across ${plural(b.n, 'challenge')}. From ${cut.day} (post-workshop) it is ${r0(a.score ?? 0)} (${bandOf(a.score)}) across ${plural(a.n, 'challenge')}, a change of ${change(b, a)}`);
  out.push(...detail(b, a));
  if (Math.min(b.n, a.n) < 3) out.push('One period has fewer than three challenges, so treat this comparison as a guide only.');
  return out;
}

/** Cohort summary for programme leads: pooled results plus how many people improved. */
export function cohortSummary(people: { rows: ProgressRow[] }[], cut: { day: string; ms: number } | null): string[] {
  const withRows = people.filter((p) => p.rows.length > 0);
  if (withRows.length === 0) return [];
  const all = withRows.flatMap((p) => p.rows);
  if (!cut) {
    const s = stats(all);
    return [`${plural(withRows.length, 'participant')} ${withRows.length === 1 ? 'has' : 'have'} played ${plural(s.n, 'challenge')}, with an average score of ${r0(s.score ?? 0)} (${bandOf(s.score)}). Choose a workshop date to compare before and after.`];
  }
  const b = stats(all.filter((r) => r.playedMs < cut.ms)), a = stats(all.filter((r) => r.playedMs >= cut.ms));
  const both = withRows.map((p) => { const s = split(p.rows, cut.ms); return { b: mean(s.before), a: mean(s.after) }; }).filter((x): x is { b: number; a: number } => x.b !== null && x.a !== null);
  const out: string[] = [];
  if (b.n === 0 || a.n === 0) return [`Only ${b.n ? 'pre-workshop' : 'post-workshop'} results are available for ${plural(withRows.length, 'participant')}, so there is nothing to compare yet.`];
  out.push(`Across ${plural(withRows.length, 'participant')}, the average score was ${r0(b.score ?? 0)} (${bandOf(b.score)}) before ${cut.day} on ${plural(b.n, 'challenge')} played, and is ${r0(a.score ?? 0)} (${bandOf(a.score)}) from ${cut.day} on ${plural(a.n, 'challenge')} played, a change of ${change(b, a)}`);
  if (both.length) {
    const up = both.filter((x) => x.a - x.b >= 5).length, flat = both.filter((x) => Math.abs(x.a - x.b) < 5).length, down = both.length - up - flat;
    const avg = both.reduce((s, x) => s + (x.a - x.b), 0) / both.length;
    out.push(`Of ${plural(both.length, 'participant')} with results in both periods, ${up} improved by 5 points or more, ${flat} changed little and ${down} fell. The average individual change is ${sign(avg)} points. ${withRows.length - both.length ? `${plural(withRows.length - both.length, 'participant')} ${withRows.length - both.length === 1 ? 'has' : 'have'} results in one period only.` : ''}`.trim());
  }
  out.push(...detail(b, a));
  return out;
}
