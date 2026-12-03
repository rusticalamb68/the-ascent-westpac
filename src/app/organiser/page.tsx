import type { Metadata } from 'next';
import Link from 'next/link';
import { Shell, withDb } from '@/components/Shell';
import { OrganiserLogin } from '@/components/OrganiserLogin';
import { isOrganiser } from '@/server/organiser';
import { cohortSummary, allProgress, parseCut, split, mean, playedDay } from '@/server/progress';

export const metadata: Metadata = { title: 'Organiser view', robots: { index: false, follow: false } };

export default function Page({ searchParams }: { searchParams: Promise<{ cut?: string }> }) {
  return (
    <Shell>
      <Organiser searchParams={searchParams} />
    </Shell>
  );
}

const f = (x: number | null) => (x === null ? 'none' : x.toFixed(0));

async function Organiser({ searchParams }: { searchParams: Promise<{ cut?: string }> }) {
  const { cut: cutParam } = await searchParams;
  return withDb(async () => {
    if (!(await isOrganiser())) {
      return (
        <div className="wrap narrow">
          <h1>Organiser view</h1>
          <p style={{ margin: '12px 0' }}>For programme leads. Enter the organiser key.</p>
          <OrganiserLogin />
        </div>
      );
    }
    const cut = parseCut(cutParam);
    const people = (await allProgress()).filter((p) => p.rows.length > 0);
    const calc = people.map((p) => {
      const s = split(p.rows, cut?.ms ?? null);
      return { ...p, mb: mean(s.before), ma: mean(s.after), nb: s.before.length, na: s.after.length, last: p.rows[p.rows.length - 1].playedMs };
    });
    const avg = (xs: (number | null)[]) => { const v = xs.filter((x): x is number => x !== null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    return (
      <div className="wrap">
        <h1>Organiser view</h1>
        <p className="sub">Speed to competence for every participant who has played query challenges. Programme leads only.</p>
        <form method="get" action="/organiser" className="row no-print" style={{ alignItems: 'end', margin: '12px 0' }}>
          <label>Before and after cut-off date<input type="date" name="cut" defaultValue={cut?.day ?? ''} /></label>
          <button className="btn quiet" type="submit">Compare</button>
          {cut && <Link className="btn quiet" href="/organiser">Show everything</Link>}
          <a className="btn quiet" href={`/organiser/export${cut ? `?cut=${cut.day}` : ''}`}>Download CSV, all participants</a>
        </form>
        <div className="stats">
          <div><b className="num">{calc.length}</b><span>participants with results</span></div>
          {cut && <div><b className="num">{f(avg(calc.map((c) => c.mb)))}</b><span>average before {cut.day}</span></div>}
          <div><b className="num">{f(avg(calc.map((c) => c.ma)))}</b><span>{cut ? `average from ${cut.day}` : 'average overall'}</span></div>
        </div>
        <section className="summary">
          <h2 style={{ margin: '22px 0 8px' }}>Cohort speed to competence summary</h2>
          {cohortSummary(people, cut).map((t, i) => <p key={i}>{t}</p>)}
        </section>
        <table className="board">
          <thead><tr><th>Participant</th><th>Group</th><th>League</th>{cut && <th className="r">Before</th>}<th className="r">{cut ? 'After' : 'Score'}</th><th className="r">Played</th><th>Last played</th></tr></thead>
          <tbody>
            {calc.map((c) => (
              <tr key={c.id}>
                <td><Link href={`/organiser/${c.id}${cut ? `?cut=${cut.day}` : ''}`}>{c.name}</Link></td>
                <td>{c.group ?? 'Solo'}</td><td>{c.league}</td>
                {cut && <td className="r num">{f(c.mb)} <span className="small muted">({c.nb})</span></td>}
                <td className="r num">{f(c.ma)} <span className="small muted">({c.na})</span></td>
                <td className="r num">{c.rows.length}</td><td>{playedDay(c.last)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small muted" style={{ marginTop: 14 }}>Scores are out of 100. Numbers in brackets are challenges played in that period. Select a name for their full report.</p>
      </div>
    );
  });
}
