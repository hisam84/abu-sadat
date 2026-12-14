import React, { useEffect, useState } from 'react';
import { AlertCircle, Eye, EyeOff, Lock, Moon, Sun, User } from 'lucide-react';
import { AuthUser, LoginError, loginWithPassword } from '../utils/auth';

interface LoginGateProps {
  darkMode: boolean;
  onToggleDark: () => void;
  onLoginSuccess: (user: AuthUser) => void;
}

function formatCountdown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins > 0) {
    return `${mins}m ${String(secs).padStart(2, '0')}s`;
  }
  return `${secs}s`;
}

export const LoginGate: React.FC<LoginGateProps> = ({
  darkMode,
  onToggleDark,
  onLoginSuccess,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setLockoutSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutSeconds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutSeconds > 0 || submitting) return;

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setErrorMsg('Please enter both username and password.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setRemainingAttempts(null);

    try {
      const user = await loginWithPassword(trimmedUser, password, rememberMe);
      onLoginSuccess(user);
    } catch (err) {
      const loginErr = err as LoginError;
      setErrorMsg(loginErr.message || 'Invalid username or password.');
      if (typeof loginErr.retryAfterSeconds === 'number' && loginErr.retryAfterSeconds > 0) {
        setLockoutSeconds(loginErr.retryAfterSeconds);
        setRemainingAttempts(null);
      } else if (typeof loginErr.remainingAttempts === 'number') {
        setRemainingAttempts(loginErr.remainingAttempts);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-center bg-slate-50 px-4 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Theme Toggle */}
      <button
        type="button"
        onClick={onToggleDark}
        title={darkMode ? 'Light Mode' : 'Dark Mode'}
        aria-label={darkMode ? 'Light Mode' : 'Dark Mode'}
        className="fixed right-4 top-4 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30 sm:p-8">
          {/* Brand */}
          <div className="mb-6 flex flex-col items-center text-center">
            <img
              src="/site-logo.jpg"
              alt="ABU SADAT"
              className="mb-3 h-14 w-14 rounded-2xl object-cover shadow-md ring-2 ring-blue-600/20 dark:ring-sky-400/25"
            />
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              ABU SADAT
            </h1>
            <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              News &amp; Sports Photocard Studio
            </p>
          </div>

          {/* Error / Lockout Banner */}
          {(errorMsg || lockoutSeconds > 0) && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="space-y-0.5">
                <p className="font-semibold">{errorMsg || 'Too many failed login attempts.'}</p>
                {lockoutSeconds > 0 && (
                  <p>
                    Try again in <span className="font-mono font-bold">{formatCountdown(lockoutSeconds)}</span>.
                  </p>
                )}
                {lockoutSeconds === 0 && remainingAttempts !== null && (
                  <p>
                    {remainingAttempts} {remainingAttempts === 1 ? 'attempt' : 'attempts'} remaining before temporary lockout.
                  </p>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-username"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Username
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  autoFocus
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={submitting || lockoutSeconds > 0}
                  placeholder="Enter your username"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white dark:focus:border-sky-400 dark:focus:bg-slate-800"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting || lockoutSeconds > 0}
                  placeholder="Enter your password"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white dark:focus:border-sky-400 dark:focus:bg-slate-800"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center pt-0.5">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={submitting || lockoutSeconds > 0}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-800"
                />
                <span>Remember me</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting || lockoutSeconds > 0}
              className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  <span>Signing in...</span>
                </>
              ) : lockoutSeconds > 0 ? (
                <span>Locked ({formatCountdown(lockoutSeconds)})</span>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>
        </div>

        <footer className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
          Developed by:{' '}
          <a
            href="https://hisam.beepsystems.com.bd/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-blue-600 transition hover:underline dark:text-sky-400"
          >
            Hisam Uddin
          </a>
        </footer>
      </div>
    </div>
  );
};
