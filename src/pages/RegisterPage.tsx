import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AmbientBackground from '../components/AmbientBackground';
import GoogleSignInButton from '../components/GoogleSignInButton';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';

export default function RegisterPage() {
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await register({ name, password });
      navigate('/login', { state: { registered: true } });
    } catch (e: unknown) {
      const err = e as { response?: { data?: { msg?: string; details?: string } } };
      setError(err?.response?.data?.msg ?? err?.response?.data?.details ?? 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignUp() {
    setError('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
      navigate('/');
    } catch (e: unknown) {
      const err = e as { message?: string; response?: { data?: { msg?: string; details?: string } } };
      setError(
        err?.response?.data?.msg ??
        err?.response?.data?.details ??
        err?.message ??
        'Google sign-up failed'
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
            Generate your masked identity in seconds.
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
                autoComplete="new-password"
                className="vw-input"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-vw-text">Confirm Password</label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                autoComplete="new-password"
                className="vw-input"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                {error}
              </div>
            )}

            <p className="text-[11px] text-vw-textMuted leading-relaxed">
              Min 8 characters with uppercase, lowercase, number &amp; special symbol.
            </p>

            <button
              type="submit"
              disabled={submitting}
              className="vw-btn-primary w-full py-3 text-sm"
            >
              {submitting ? 'Creating account…' : 'Create Anonymous Account'}
            </button>

            <div className="flex items-center gap-3 py-1">
              <div className="h-px flex-1 bg-vw-border" />
              <span className="text-[11px] font-semibold text-vw-textMuted">OR</span>
              <div className="h-px flex-1 bg-vw-border" />
            </div>

            <GoogleSignInButton
              onClick={handleGoogleSignUp}
              disabled={submitting}
              text="Sign up with Google"
            />
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-vw-textMuted">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-violet-600 dark:text-violet-400 transition hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
