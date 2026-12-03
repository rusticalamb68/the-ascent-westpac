import { NextResponse, type NextRequest } from 'next/server';
import { isOrganiser } from '@/server/organiser';
import { allProgress, parseCut, playedDay } from '@/server/progress';

const cell = (v: unknown): string => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // stop spreadsheet formula injection from player-chosen names
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Programme leads only. One row per played challenge: all participants, or one with ?id=. Optional ?cut=YYYY-MM-DD marks before and after. */
export async function GET(req: NextRequest) {
  if (!(await isOrganiser())) return new NextResponse('Programme leads only.', { status: 401 });
  const id = req.nextUrl.searchParams.get('id');
  const cut = parseCut(req.nextUrl.searchParams.get('cut'));
  const people = (await allProgress()).filter((p) => (id ? p.id === id : true) && p.rows.length > 0);
  if (id && people.length === 0) return new NextResponse('No results for that participant.', { status: 404 });
  const head = ['Participant', 'Group', 'League', 'Date played', ...(cut ? ['Period'] : []), 'Challenge', 'Skill', 'Camp', 'Tries', 'Hints', 'Minutes', 'Expected minutes', 'Score', 'Status'];
  const lines = [head.join(',')];
  for (const p of people) {
    for (const r of p.rows) {
      const status = r.revealed ? 'Answer viewed' : r.solved ? 'Solved' : 'Not solved';
      lines.push([p.name, p.group ?? 'Solo', p.league, playedDay(r.playedMs), ...(cut ? [r.playedMs < cut.ms ? `Before ${cut.day}` : `On or after ${cut.day}`] : []),
        r.title, r.skill, r.camp, r.tries, r.hints, r.minutes.toFixed(2), r.bench, r.score.toFixed(0), status].map(cell).join(','));
    }
  }
  const name = id ? `ascent-report-${(people[0]?.name ?? 'participant').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}` : 'ascent-reports-all';
  return new NextResponse('﻿' + lines.join('\r\n') + '\r\n', {
    headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="${name}.csv"`, 'cache-control': 'no-store' },
  });
}
