import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AmbientBackground from '../components/AmbientBackground';
import LoadingSpinner from '../components/LoadingSpinner';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage() {
  const { login, user, isLoading } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isLoading) {
    return <LoadingSpinner fullPage />;
  }

  // Strictly visible ONLY to authenticated ADMIN users
  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login({ name, password }, { adminOnly: true });
      navigate('/admin', { replace: true });
    } catch (e: unknown) {
      const err = e as { message?: string; response?: { data?: { msg?: string; message?: string } } };
      setError(err?.response?.data?.msg ?? err?.response?.data?.message ?? err?.message ?? 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-vw-bg px-4 overflow-hidden">
      <AmbientBackground />

      <div className="absolute top-5 right-5 z-10">
        <ThemeToggle />
      </div>

      <div className="relative z-10 w-full max-w-md animate-spring-in">
        {/* Logo + badge */}
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 shadow-lg shadow-rose-500/10">
              <svg className="h-8 w-8 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            </div>
          </div>
          <span className="font-display bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 bg-clip-text text-2xl font-extrabold text-transparent">
            VibeWall
          </span>
          <div className="mt-2 flex justify-center">
            <span className="rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-widest text-rose-500">
              Admin Portal
            </span>
          </div>
          <p className="mt-3 text-sm text-vw-textMuted">
            Verified Administrator Session ({user.username}). Re-authenticate or switch admin account.
          </p>
        </div>

        <div className="vw-card-clean p-7 sm:p-8 backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-vw-text">Admin Username</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="username"
                className="vw-input"
                placeholder="admin_username"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-vw-text">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="vw-input"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-500">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 py-3 text-sm font-bold text-white shadow-md shadow-rose-500/20 transition hover:brightness-105 active:scale-[0.98] disabled:opacity-50"
            >
              {submitting ? 'Authenticating…' : 'Access Admin Panel'}
            </button>
          </form>
        </div>

        <div className="mt-6 flex items-center justify-center gap-4 text-sm text-vw-textMuted">
          <Link to="/admin" className="font-semibold text-violet-600 dark:text-violet-400 transition hover:underline">
            Go to Admin Console →
          </Link>
          <span>·</span>
          <Link to="/" className="transition hover:text-vw-text">
            Back to Feed
          </Link>
        </div>
      </div>
    </div>
  );
}
