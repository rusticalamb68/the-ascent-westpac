'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { TABLES } from '@/lib/dataset';
import { AREAS, LANGS, type AreaId } from '@/content/briefing';

const STORE = 'ascent-lang';
const visible = TABLES.filter((t) => !t.hidden && !t.staging);
const idCols = (tables: string[]) => new Set(visible.filter((t) => tables.includes(t.name)).flatMap((t) => t.columns.map((c) => c.name)).filter((n) => n.endsWith('_id')));

// Two areas are linked when their tables share an *_id column, which is the key you join on.
const EDGES = (() => {
  const out: { a: AreaId; b: AreaId; keys: string[] }[] = [];
  for (let i = 0; i < AREAS.length; i++) for (let j = i + 1; j < AREAS.length; j++) {
    const ka = idCols(AREAS[i].tables), kb = idCols(AREAS[j].tables);
    const keys = [...ka].filter((k) => kb.has(k));
    if (keys.length) out.push({ a: AREAS[i].id, b: AREAS[j].id, keys });
  }
  return out;
})();

export function Briefing({ signedIn }: { signedIn: boolean }) {
  const [code, setCode] = useState('en');
  const [area, setArea] = useState<AreaId | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search).get('lang');
      const saved = q ?? window.localStorage.getItem(STORE) ?? navigator.language.slice(0, 2).toLowerCase();
      const pick = saved === 'tl' ? 'fil' : saved === 'mi' || LANGS.some((l) => l.code === saved) ? saved : 'en';
      if (LANGS.some((l) => l.code === pick)) setCode(pick);
    } catch { /* ignore */ }
  }, []);

  const L = LANGS.find((l) => l.code === code) ?? LANGS[0];
  const U = L.ui;
  const near = useMemo(() => new Set(area ? EDGES.filter((e) => e.a === area || e.b === area).flatMap((e) => [e.a, e.b]) : []), [area]);
  const sel = area ? AREAS.find((a) => a.id === area) : null;
  const links = area ? EDGES.filter((e) => e.a === area || e.b === area).map((e) => ({ other: e.a === area ? e.b : e.a, keys: e.keys })) : [];
  const pos = (id: AreaId) => AREAS.find((a) => a.id === id)!;

  function choose(c: string) {
    setCode(c);
    try { window.localStorage.setItem(STORE, c); } catch { /* ignore */ }
  }
  function pickArea(id: AreaId) { setArea(id); setOpen(null); }

  return (
    <div className="brief" lang={L.code}>
      <section className="hero brief-hero">
        <div className="hero-in brief-hero-in">
          <div className="brief-langs" role="radiogroup" aria-label={U.language}>
            <span className="brief-langlabel">{U.language}</span>
            {LANGS.map((l) => (
              <button key={l.code} type="button" role="radio" aria-checked={l.code === code} lang={l.code} className={l.code === code ? 'on' : ''} onClick={() => choose(l.code)}>{l.native}</button>
            ))}
          </div>
          <p className="brief-kicker">{U.fictional}</p>
          <h1>{L.title}</h1>
          <p className="lede brief-lede">{L.intro}</p>
          <p className="brief-role">{U.role}</p>
        </div>
      </section>

      <div className="wrap">
        <h2 style={{ margin: '36px 0 6px' }}>{U.explore}</h2>
        <p className="muted">{U.tapArea}</p>

        <div className="brief-grid">
          <div>
            <div className="bmap" role="group" aria-label={U.howConnect}>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                {EDGES.map((e) => {
                  const a = pos(e.a), b = pos(e.b);
                  const hot = !!area && (e.a === area || e.b === area);
                  return <line key={e.a + e.b} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={hot ? 'hot' : area ? 'dim' : ''} vectorEffect="non-scaling-stroke" />;
                })}
              </svg>
              {AREAS.map((a) => (
                <button key={a.id} type="button" aria-pressed={area === a.id} onClick={() => pickArea(a.id)}
                  className={'bnode' + (area === a.id ? ' on' : area && near.has(a.id) ? ' near' : area ? ' dim' : '')}
                  style={{ left: `${a.x}%`, top: `${a.y}%` }}>
                  <b>{L.areas[a.id].title}</b>
                  <span>{a.tables.join(', ')}</span>
                </button>
              ))}
            </div>
            <p className="small muted" style={{ marginTop: 8 }}>{U.legend}</p>
          </div>

          <div className="bpanel" aria-live="polite">
            {!sel ? (
              <p className="muted">{U.pick}</p>
            ) : (
              <>
                <h3>{L.areas[sel.id].title}</h3>
                <p style={{ margin: '8px 0 14px' }}>{L.areas[sel.id].body}</p>
                <p className="small muted" style={{ marginBottom: 6 }}><b>{U.tablesIn}</b>. {U.tapTable}</p>
                <div className="btables">
                  {visible.filter((t) => sel.tables.includes(t.name)).map((t) => (
                    <div key={t.name} className={'btable' + (open === t.name ? ' open' : '')}>
                      <button type="button" aria-expanded={open === t.name} onClick={() => setOpen(open === t.name ? null : t.name)}>
                        <code>{t.name}</code><span>{t.about}</span>
                      </button>
                      {open === t.name && (
                        <div className="bcols">
                          <p className="small muted">{U.columns} · {U.joinKeys}</p>
                          <ul>
                            {t.columns.map((c) => (
                              <li key={c.name} className={c.name.endsWith('_id') ? 'key' : ''}><code>{c.name}</code><span>{c.type}</span></li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {links.length > 0 && (
                  <div style={{ marginTop: 14 }}>
                    <p className="small muted" style={{ marginBottom: 6 }}><b>{U.connectsTo}</b></p>
                    <div className="row" style={{ gap: 8 }}>
                      {links.map((l) => (
                        <button key={l.other} type="button" className="chip" onClick={() => pickArea(l.other)}>
                          {L.areas[l.other].title} <code>{l.keys.join(', ')}</code>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="cols" style={{ marginTop: 44 }}>
          <section className="c7">
            <h2 style={{ marginBottom: 10 }}>{U.howConnect}</h2>
            <p>{L.connected}</p>
            <h2 style={{ margin: '28px 0 10px' }}>{U.leadsTitle}</h2>
            <p>{L.leads}</p>
          </section>
          <aside className="c5">
            <div className="note gold">
              <h3 style={{ marginBottom: 8 }}>{U.keyTitle}</h3>
              <p>{L.key}</p>
            </div>
          </aside>
        </div>

        <div className="brief-cta">
          <h2>{U.readyTitle}</h2>
          <div className="row">
            {signedIn ? <Link className="btn gold" href="/camp/base">{U.start}</Link> : <Link className="btn gold" href="/join">{U.join}</Link>}
            <Link className="btn quiet" href="/rules">{U.field}</Link>
          </div>
        </div>
        <p className="small muted" style={{ margin: '24px 0 40px' }}>{U.note}</p>
      </div>
    </div>
  );
}
