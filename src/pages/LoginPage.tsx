import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AmbientBackground from '../components/AmbientBackground';
import GoogleSignInButton from '../components/GoogleSignInButton';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';

export default function LoginPage() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const loggedInUser = await login({ name, password });
      navigate(loggedInUser?.role === 'ADMIN' ? '/admin' : '/');
    } catch (e: unknown) {
      const err = e as { response?: { data?: { msg?: string; message?: string } } };
      setError(err?.response?.data?.msg ?? err?.response?.data?.message ?? 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    setError('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
      navigate('/');
    } catch (e: unknown) {
      const err = e as { message?: string; response?: { data?: { msg?: string; message?: string } } };
      setError(
        err?.response?.data?.msg ??
        err?.response?.data?.message ??
        err?.message ??
        'Google sign-in failed'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-vw-bg px-4 py-12 overflow-hidden">
      <AmbientBackground />

      <div className="absolute top-5 right-5 z-10">
        <ThemeToggle />
      </div>

      <div className="relative z-10 w-full max-w-md animate-spring-in">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo size="lg" />
          <p className="mt-3 text-sm text-vw-textMuted">
            Welcome back to your anonymous sanctuary.
          </p>
        </div>

        <div className="vw-card-clean p-7 sm:p-8 backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-vw-text">Username</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="username"
                className="vw-input"
                placeholder="your_username"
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
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="vw-btn-primary w-full py-3 text-sm"
            >
              {submitting ? 'Signing in…' : 'Sign In'}
            </button>

            <div className="flex items-center gap-3 py-1">
              <div className="h-px flex-1 bg-vw-border" />
              <span className="text-[11px] font-semibold text-vw-textMuted">OR</span>
              <div className="h-px flex-1 bg-vw-border" />
            </div>

            <GoogleSignInButton
              onClick={handleGoogleLogin}
              disabled={submitting}
              text="Sign in with Google"
            />
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-vw-textMuted">
          New to VibeWall?{' '}
          <Link to="/register" className="font-semibold text-violet-600 dark:text-violet-400 transition hover:underline">
            Create an anonymous alias
          </Link>
        </p>
      </div>
    </div>
  );
}
