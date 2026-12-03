import { PrintButton } from './PrintButton';
import { mean, split, focusAreas, reason, playedDay, summaryParagraphs, type ProgressRow } from '@/server/progress';

function band(x: number | null): string {
  if (x === null) return '';
  return x >= 75 ? 'Competent' : x >= 50 ? 'Developing' : 'Needs focus';
}

const NEXT: Record<string, string> = {
  'Flattening arrays': 'Practise LATERAL FLATTEN on one nested field at a time, then combine it with GROUP BY.',
  'Nested data': 'Read one path at a time with colon notation and a cast, then add the filters.',
  'Cohorts': 'Build the per-guest month count in its own CTE and check it before joining it to sign-up month.',
  'Multi-table analysis': 'Write each CTE as a separate query and check its row count before chaining the next one.',
  'Gaps and islands': 'Reduce to one row per guest per day first, then group on the date minus ROW_NUMBER().',
  'Window functions': 'Rehearse ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...) on a small example.',
  'QUALIFY': 'Rehearse ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...) = 1 on a small example.',
  'Deduplicating with QUALIFY': 'Rehearse ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...) = 1 on a small example.',
  'Join fan-out': 'Count rows before and after each join to spot where they multiply.',
};

function Table({ rows }: { rows: ProgressRow[] }) {
  return (
    <table className="board">
      <thead><tr><th>Played</th><th>Challenge</th><th>Skill</th><th className="r">Tries</th><th className="r">Hints</th><th className="r">Minutes</th><th className="r">Expected</th><th className="r">Score</th></tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id + r.playerId}>
            <td>{playedDay(r.playedMs)}</td><td>{r.title}</td><td>{r.skill}</td>
            <td className="r num">{r.tries}</td><td className="r num">{r.hints}</td><td className="r num">{r.minutes.toFixed(1)}</td><td className="r num">{r.bench}</td>
            <td className="r num"><b>{r.score.toFixed(0)}</b>{r.revealed ? <span className="small muted"> answer viewed</span> : !r.solved ? <span className="small muted"> not solved</span> : null}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ProgressReport({ rows, cut, action, who, csvHref }: { rows: ProgressRow[]; cut: { day: string; ms: number } | null; action: string; who?: string; csvHref?: string }) {
  const { before, after } = split(rows, cut?.ms ?? null);
  const mb = mean(before), ma = mean(after);
  const focus = focusAreas(after);
  return (
    <>
      <p className="print-only small muted">Speed to competence report{who ? ` for ${who}` : ''}. Printed {new Date().toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Pacific/Auckland' })}.</p>
      <form method="get" action={action} className="row no-print" style={{ alignItems: 'end', margin: '12px 0' }}>
        <label>Before and after cut-off date<input type="date" name="cut" defaultValue={cut?.day ?? ''} /></label>
        <button className="btn quiet" type="submit">Compare</button>
        {cut && <a className="btn quiet" href={action}>Show everything</a>}
        {rows.length > 0 && <PrintButton />}
        {rows.length > 0 && csvHref && <a className="btn quiet" href={`${csvHref}${cut ? `${csvHref.includes('?') ? '&' : '?'}cut=${cut.day}` : ''}`}>Download CSV</a>}
      </form>
      {rows.length === 0 ? (
        <p className="muted">No query challenges attempted yet. Results appear here as they are played.</p>
      ) : (
        <>
          <div className="stats">
            {cut && <div><b className="num">{mb === null ? 'none' : mb.toFixed(0)}</b><span>before {cut.day}{mb !== null ? `, ${band(mb).toLowerCase()}` : ''} ({before.length} played)</span></div>}
            <div><b className="num">{ma === null ? 'none' : ma.toFixed(0)}</b><span>{cut ? `on or after ${cut.day}` : 'average so far'}{ma !== null ? `, ${band(ma).toLowerCase()}` : ''} ({after.length} played)</span></div>
            {cut && mb !== null && ma !== null && <div><b className="num">{ma - mb >= 0 ? '+' : ''}{(ma - mb).toFixed(0)}</b><span>points change</span></div>}
          </div>
          <section className="summary">
            <h2 style={{ margin: '22px 0 8px' }}>Speed to competence summary</h2>
            {summaryParagraphs(rows, cut).map((t, i) => <p key={i}>{t}</p>)}
          </section>
          <p className="small muted">Each challenge scores out of 100. Full marks means a first-try solve with no hints in the expected time or faster. Extra tries, hints and extra time reduce it, and viewing the answer scores 0. 75 and over is competent, 50 to 74 developing, under 50 needs focus. Before and after are different challenges, and later ones are harder, so the score is measured against each challenge&apos;s expected time.</p>
          {cut && before.length > 0 && (<><h2 style={{ margin: '22px 0 4px' }}>Played before {cut.day}</h2><Table rows={before} /></>)}
          <h2 style={{ margin: '22px 0 4px' }}>{cut ? `Played on or after ${cut.day}` : 'Everything played'}</h2>
          {after.length ? <Table rows={after} /> : <p className="muted">Nothing played in this period.</p>}
          <h2 style={{ margin: '26px 0 6px' }}>Top 3 focus areas</h2>
          {focus.length === 0 ? <p className="muted">Nothing below the competent line. Keep going.</p> : (
            <ol className="focus">
              {focus.map((r) => (
                <li key={r.id}><b>{r.skill}</b> <span className="muted">({r.title}, score {r.score.toFixed(0)})</span><br />
                  <span className="small">What held it back: {reason(r)}.</span><br />
                  <span className="small">Next step: {NEXT[r.skill] ?? 'Revisit this challenge and aim for a first-try solve without hints.'}</span></li>
              ))}
            </ol>
          )}
          <p className="small muted" style={{ marginTop: 18 }}>This measures practice in the game, not performance in your role. Times include any breaks, so look at the pattern across challenges, not a single result.</p>
        </>
      )}
    </>
  );
}
