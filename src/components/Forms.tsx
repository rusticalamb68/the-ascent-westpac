'use client';

import { useEffect, useState } from 'react';
import { ORG_NAME } from '@/content/org';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { post } from '@/lib/api';
import { GearIcon } from './GearIcon';

type League = { id: string; name: string; blurb: string };

/** Shown on the join page to a signed-in climber. */
export function JoinedPanel({ name }: { name: string }) {
  return (
    <div>
      <h1>You are already climbing, {name}</h1>
      <p style={{ marginTop: 16 }}><Link className="btn gold" href="/">Back to the mountain</Link></p>
    </div>
  );
}

export function JoinForm({ leagues, companies, needsCode }: { leagues: League[]; companies: string[]; needsCode: boolean }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [code, setCode] = useState('');
  const [league, setLeague] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await post('join', { name, company, league, code, password });
    setBusy(false);
    if (!r.ok) { setError(r.error); return; }
    router.push('/briefing');
    router.refresh();
  }

  return (
    <form onSubmit={submit}>
      {error && <div className="note bad" role="alert">{error}</div>}
      <label className="field">
        Climber name
        <small>Shown on the leaderboard to other climbers at {ORG_NAME}. It does not have to be your real name.</small>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} required autoComplete="nickname" />
      </label>
      {needsCode && (
        <label className="field">
          Access code
          <small>Given to {ORG_NAME} staff by the programme team.</small>
          <input type="text" value={code} onChange={(e) => setCode(e.target.value)} maxLength={60} required autoComplete="off" />
        </label>
      )}
      <label className="field">
        Team (optional)
        <small>Your altitude counts towards this team on the team board. Use your squad or team name, or leave it blank and climb solo.</small>
        <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} maxLength={40} list="companies" autoComplete="off" />
        <datalist id="companies">{companies.map((c) => <option key={c} value={c} />)}</datalist>
      </label>
      <label className="field">
        Password
        <small>At least 8 characters. A short phrase of a few words works well. Please do not reuse a password from work or banking. You will use it with your climber name to get back in on another device.</small>
        <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} maxLength={100} required minLength={8} autoComplete="new-password" />
        <span className="small"><label><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show password</label></span>
      </label>
      <fieldset>
        <legend>Your league</legend>
        {leagues.map((l) => (
          <label className="choice" key={l.id}>
            <input type="radio" name="league" value={l.id} checked={league === l.id} onChange={() => setLeague(l.id)} required />
            <span><b>{l.name}</b>{l.blurb}</span>
          </label>
        ))}
        <span className="help">Everyone climbs the same mountain. Leagues let you compare yourself with people at a similar level. It cannot be changed later.</span>
      </fieldset>
      <button className="btn gold" disabled={busy}>{busy ? 'Joining…' : 'Join the expedition'}</button>
    </form>
  );
}

export function ResumeForm() {
  const router = useRouter();
  const [useKey, setUseKey] = useState(false);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [key, setKey] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await post('resume', useKey ? { key } : { name, password });
    setBusy(false);
    if (!r.ok) { setError(r.error); return; }
    router.push('/');
    router.refresh();
  }
  return (
    <form onSubmit={submit}>
      {error && <div className="note bad" role="alert">{error}</div>}
      {useKey ? (
        <label className="field">
          Climber key
          <small>For climbers who joined before passwords were added. Once you set a password, the key stops working.</small>
          <input type="text" value={key} onChange={(e) => setKey(e.target.value)} required autoComplete="off" spellCheck={false} />
        </label>
      ) : (
        <>
          <label className="field">
            Climber name
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} required autoComplete="username" />
          </label>
          <label className="field">
            Password
            <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} maxLength={100} required autoComplete="current-password" />
            <span className="small"><label><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show password</label></span>
          </label>
        </>
      )}
      <div className="row">
        <button className="btn quiet" disabled={busy}>{busy ? 'Checking…' : 'Resume my climb'}</button>
        <button type="button" className="btn quiet small" onClick={() => { setUseKey(!useKey); setError(''); }}>{useKey ? 'Use my name and password' : 'I have a climber key from before'}</button>
      </div>
    </form>
  );
}

export function LeaveButton() {
  const router = useRouter();
  const [sure, setSure] = useState(false);
  if (!sure) return <button className="btn quiet small" onClick={() => setSure(true)}>Sign out on this device</button>;
  return (
    <div className="note bad">
      <p>You will need your climber name and password to get back in. If you have not set a password yet, you will need your climber key, so set a password first. Sign out?</p>
      <div className="row">
        <button className="btn small" onClick={async () => { await post('leave'); router.push('/'); router.refresh(); }}>Sign out</button>
        <button className="btn quiet small" onClick={() => setSure(false)}>Stay</button>
      </div>
    </div>
  );
}

export function PasswordPanel({ hasPassword }: { hasPassword: boolean }) {
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await post('setpassword', { current, password });
    setBusy(false);
    if (!r.ok) { setError(r.error); return; }
    setDone(true);
    setCurrent('');
    setPassword('');
  }

  return (
    <div>
      <p className="small muted">
        {hasPassword
          ? 'You sign in with your climber name and password. Changing it signs you out on your other devices.'
          : 'You are still using a climber key. Set a password to replace it. Once it is set, the key stops working and you sign in with your climber name and password instead.'}
      </p>
      {done && <div className="note gold" role="status">{hasPassword ? 'Password changed.' : 'Password set. From now on, sign in with your climber name and password.'}</div>}
      {error && <div className="note bad" role="alert">{error}</div>}
      <form onSubmit={submit}>
        {hasPassword && (
          <label className="field">
            Current password
            <input type={show ? 'text' : 'password'} value={current} onChange={(e) => setCurrent(e.target.value)} maxLength={100} required autoComplete="current-password" />
          </label>
        )}
        <label className="field">
          {hasPassword ? 'New password' : 'Password'}
          <small>At least 8 characters. A short phrase of a few words works well. Please do not reuse a password from work or banking.</small>
          <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} maxLength={100} required minLength={8} autoComplete="new-password" />
          <span className="small"><label><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show password</label></span>
        </label>
        <button className="btn quiet small" disabled={busy}>{busy ? 'Saving…' : hasPassword ? 'Change password' : 'Set password'}</button>
      </form>
    </div>
  );
}

type DailyState = { correct: boolean; answer: number; explain: string; points?: number; badges?: { id: string; name: string; icon: string }[] };

export function DailyPanel({ question, options, answered }: { question: string; options: string[]; answered: DailyState | null }) {
  const router = useRouter();
  const [pick, setPick] = useState<number | null>(null);
  const [state, setState] = useState<DailyState | null>(answered);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (pick === null) return;
    setBusy(true);
    const r = await post<DailyState>('daily', { choice: pick });
    setBusy(false);
    if (!r.ok) { setError(r.error); return; }
    setState(r);
    router.refresh();
  }
  return (
    <form onSubmit={send}>
      <h2 style={{ marginBottom: 16 }}>{question}</h2>
      <fieldset disabled={!!state}>
        <legend className="sr">Choose one answer</legend>
        {options.map((o, i) => (
          <label className="choice" key={i} style={state && i === state.answer ? { borderColor: 'var(--ok)', boxShadow: 'inset 0 0 0 1px var(--ok)' } : undefined}>
            <input type="radio" name="daily" checked={pick === i} onChange={() => setPick(i)} />
            <span><b>{o}</b></span>
          </label>
        ))}
      </fieldset>
      {error && <div className="note bad" role="alert">{error}</div>}
      {!state && <button className="btn gold" disabled={busy || pick === null}>{busy ? 'Checking…' : 'Lock in answer'}</button>}
      {state && (
        <div className={`note ${state.correct ? 'ok' : 'bad'}`} role="status">
          <p><b>{state.correct ? `Correct${state.points ? `: +${state.points} m and one oxygen` : ''}.` : 'Not this time.'}</b> {state.explain}</p>
          {state.badges?.map((b) => <p key={b.id} style={{ display: 'flex', gap: 8, alignItems: 'center' }}><GearIcon name={b.icon} size={20} /> New gear: {b.name}</p>)}
          <p>The next question arrives at midnight, New Zealand time.</p>
        </div>
      )}
    </form>
  );
}

export function SuggestForm() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await post('suggest', { title, body });
    setBusy(false);
    if (!r.ok) { setMessage({ ok: false, text: r.error }); return; }
    setMessage({ ok: true, text: 'Sent. The best ideas go into the next season, credited to you.' });
    setTitle('');
    setBody('');
  }
  return (
    <form onSubmit={send}>
      {message && <div className={`note ${message.ok ? 'ok' : 'bad'}`} role="status">{message.text}</div>}
      <label className="field">
        Challenge title
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required />
      </label>
      <label className="field">
        The question, and the skill it tests
        <small>Use the practice tables. Include your solution query if you have one.</small>
        <textarea rows={6} value={body} onChange={(e) => setBody(e.target.value)} maxLength={4000} required />
      </label>
      <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Send idea'}</button>
    </form>
  );
}
