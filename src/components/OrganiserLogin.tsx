'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { post } from '@/lib/api';

export function OrganiserLogin() {
  const router = useRouter();
  const [key, setKey] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError('');
    const r = await post('organiser', { key });
    setBusy(false);
    if (!r.ok) { setError(r.error); return; }
    router.refresh();
  }
  return (
    <form onSubmit={submit}>
      <label>Organiser key<input type="password" value={key} onChange={(e) => setKey(e.target.value)} autoComplete="off" required /></label>
      {error && <p className="small" role="alert">{error}</p>}
      <p style={{ marginTop: 12 }}><button className="btn gold" type="submit" disabled={busy}>{busy ? 'Checking…' : 'Open the organiser view'}</button></p>
    </form>
  );
}
