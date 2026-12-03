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

function Privacy({ org }: { org?: string }) {
  const who = org ? `${org} staff` : 'participants';
  return (
    <section id="privacy" className="privacy" lang="en">
      <h2>Privacy statement</h2>
      <p className="small muted">Last updated 3 December 2026. This statement is in English only for now.</p>

      <h3>Who runs The Ascent</h3>
      <p>The Ascent is a learning game run by SnowCap APAC for {who}. It uses a made-up ski-resort dataset. No real bank or customer data is involved at any point, and your queries run inside your own browser.</p>

      <h3>What the game stores about you</h3>
      <ul>
        <li>Your climber name, league and team or company name. Your climber name does not have to be your real name.</li>
        <li>Your progress: each challenge you attempt, when you started it, how long it took, how many tries and hints you used, whether you viewed the answer, and the SQL for each challenge you solve.</li>
        <li>A password you choose, kept only as a salted hash. Nobody, including SnowCap APAC, can read it back. Please do not reuse a password from work or banking.</li>
        <li>Your points, streaks, badges and daily question answers, and any suggestion you send through the game.</li>
      </ul>
      <p>The game does not ask for your email address, phone number or location. It has no advertising and no analytics tracking. Please do not type real customer or personal information into your queries or suggestions.</p>

      <h3>Cookies and browser storage</h3>
      <ul>
        <li>One sign-in cookie keeps you signed in on this device. It lasts 12 months or until you clear it. Your password is stored only as a salted hash, and the cookie holds a token, not your password.</li>
        <li>Your language choice is kept in your browser so the page opens the way you left it.</li>
        <li>Programme leads get a separate sign-in cookie that lasts 12 hours.</li>
      </ul>

      <h3>Who can see what</h3>
      <ul>
        <li><b>Other climbers</b> who have joined can see your climber name, team, league and points on the leaderboard. The site is not listed in search engines.</li>
        <li><b>You</b> can see your own speed to competence report, and you can print it to PDF.</li>
        <li><b>Programme leads</b> can see the individual speed to competence report for every participant (scores, dates played, tries, times and focus areas), and a cohort summary. The cohort summary contains no names. Nobody else sees individual reports.</li>
        <li><b>SnowCap APAC</b> staff who run the game can reach the database.</li>
      </ul>
      <p>Your data is not sold and is not shared for marketing.</p>

      <h3>What the reports measure</h3>
      <p>Speed to competence scores measure practice in the game, not performance in your role. Each challenge is scored against an expected time and the number of tries and hints, and the expected times are starting estimates. Times include any breaks. If you want to know how results will be used, ask your programme team.</p>

      <h3>Where the data is kept</h3>
      <p>The game is hosted on Vercel and its data is held in a Neon database. Both accounts belong to SnowCap APAC. The data is not held in {org ? `${org}'s` : 'your organisation’s'} own systems. These providers may keep data in data centres outside New Zealand.</p>

      <h3>How long it is kept, and your choices</h3>
      <p>Data is kept for the length of the programme. The game does not delete data automatically. You can change your password yourself under Gear. If you forget it, the programme team can give you a temporary one. You can also ask them or SnowCap APAC to remove your climber and its results, to show you what is held about you, or to correct your climber name.</p>
    </section>
  );
}

export function Briefing({ signedIn, org }: { signedIn: boolean; org?: string }) {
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
            <a className="btn quiet" href="#privacy">Privacy statement</a>
          </div>
        </div>
        <p className="small muted" style={{ margin: '24px 0 40px' }}>{U.note}</p>
        <Privacy org={org} />
      </div>
    </div>
  );
}
