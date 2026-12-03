'use client';

import { useState } from 'react';
import { post } from '@/lib/api';

/** Organiser tool: give a climber a temporary password they can use to get back in. */
export function ResetPassword({ id, name }: { id: string; name: string }) {
  const [step, setStep] = useState<'idle' | 'confirm' | 'done'>('idle');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function reset() {
    setBusy(true);
    setError('');
    const r = await post<{ password: string }>('orgreset', { id });
    setBusy(false);
    if (!r.ok) { setError(r.error); return; }
    setPw(r.password);
    setStep('done');
  }

  return (
    <div className="no-print" style={{ margin: '12px 0 20px' }}>
      {error && <div className="note bad" role="alert">{error}</div>}
      {step === 'idle' && <button className="btn quiet small" onClick={() => setStep('confirm')}>Reset password</button>}
      {step === 'confirm' && (
        <div className="note">
          <p>This gives {name} a temporary password and signs them out everywhere. Their old password and climber key stop working.</p>
          <div className="row">
            <button className="btn small" disabled={busy} onClick={reset}>{busy ? 'Resetting…' : 'Reset and show temporary password'}</button>
            <button className="btn quiet small" onClick={() => setStep('idle')}>Cancel</button>
          </div>
        </div>
      )}
      {step === 'done' && (
        <div className="note gold">
          <p>Temporary password for {name}. It is shown once. Pass it on privately and ask them to change it under Gear, then Password.</p>
          <p><code style={{ fontSize: '1.1rem' }}>{pw}</code></p>
        </div>
      )}
    </div>
  );
}
