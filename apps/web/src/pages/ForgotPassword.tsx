import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';

export default function ForgotPassword() {
  const { user } = useAuth();
  if (user) return <Navigate to="/" replace />;

  const [identifier, setIdentifier] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api('/auth/forgot-password', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'hsms',
        },
        body: JSON.stringify({ identifier }),
      });
      setSubmitted(true);
    } catch {
      setError('Could not process request. Check your connection.');
    } finally {
      setBusy(false);
    }
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm text-center">
          <h1 className="text-xl font-semibold">Check your email</h1>
          <p className="text-slate-600">
            If an account with that email or phone exists, a password reset link has been sent.
          </p>
          <Link to="/login" className="mt-4 inline-block text-blue-700 hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h1 className="text-xl font-semibold">Forgot password?</h1>
        <p className="text-sm text-slate-600">
          Enter your email or phone number and we'll send you a reset link.
        </p>
        <label className="block text-sm">
          Email or phone
          <input
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            autoComplete="username"
            required
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <button
          disabled={busy}
          className="w-full rounded-md bg-blue-700 px-3 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {busy ? 'Sending…' : 'Send reset link'}
        </button>
        <p className="text-sm text-center text-slate-600">
          <Link to="/login" className="text-blue-700 hover:underline">
            Back to sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
