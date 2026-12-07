import { useEffect, useState } from 'react';
import { api } from '../lib/api';

export default function TwoFactor() {
  const [setup, setSetup] = useState<{ secret: string; otpauthUrl: string } | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState(false);
  useEffect(() => { void api<{ twoFactorEnabled: boolean }>('/me').then((me) => setEnabled(me.twoFactorEnabled)).catch(() => undefined); }, []);
  async function run(action: () => Promise<unknown>) {
    setBusy(true); setError(''); setMessage('');
    try { const result = await action() as { secret?: string; otpauthUrl?: string }; if (result.secret && result.otpauthUrl) setSetup({ secret: result.secret, otpauthUrl: result.otpauthUrl }); else { setMessage('Two-factor settings updated.'); setEnabled((v) => !v); setSetup(null); setCode(''); setPassword(''); } }
    catch (e) { setError(e instanceof Error ? e.message : 'Request failed'); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-xl space-y-5 p-6">
    <h1 className="text-2xl font-semibold">Two-factor authentication</h1>
    <p className="text-slate-600">Use an authenticator app that supports time-based one-time passwords.</p>
    <p className={enabled ? 'text-green-700' : 'text-slate-600'}>{enabled ? 'Authenticator verification is enabled.' : 'Authenticator verification is not enabled.'}</p>
    {!setup && !enabled ? <button disabled={busy} onClick={() => void run(() => api('/auth/two-factor/setup', { method: 'POST' }))} className="rounded-md bg-blue-700 px-4 py-2 text-white disabled:opacity-50">Set up authenticator</button> : setup ? <section className="space-y-3 rounded-xl border bg-white p-5">
      <p>Enter this setup key in your authenticator app:</p><code className="block break-all rounded bg-slate-100 p-3">{setup.secret}</code>
      <a className="text-blue-700 underline" href={setup.otpauthUrl}>Open in authenticator app</a>
      <label className="block text-sm">Six-digit code<input inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} className="mt-1 block w-full rounded border px-3 py-2" /></label>
      <button disabled={busy || code.length !== 6} onClick={() => void run(() => api('/auth/two-factor/confirm', { method: 'POST', body: JSON.stringify({ code }) }))} className="rounded-md bg-blue-700 px-4 py-2 text-white disabled:opacity-50">Verify and enable</button>
    </section> : null}
    <section className="space-y-3 rounded-xl border bg-white p-5"><h2 className="font-medium">Disable two-factor authentication</h2>
      <label className="block text-sm">Current password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 block w-full rounded border px-3 py-2" /></label>
      <label className="block text-sm">Authenticator code<input inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} className="mt-1 block w-full rounded border px-3 py-2" /></label>
      <button disabled={busy || !password || code.length !== 6} onClick={() => void run(() => api('/auth/two-factor/disable', { method: 'POST', body: JSON.stringify({ password, code }) }))} className="rounded-md border border-red-300 px-4 py-2 text-red-700 disabled:opacity-50">Disable</button>
    </section>
    {message && <p role="status" className="text-green-700">{message}</p>}{error && <p role="alert" className="text-red-700">{error}</p>}
  </main>;
}
