import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { TopBar } from '@/components/ui/TopBar';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

const loginSchema = z.object({
  identifier: z.string().trim().min(1),
  password: z.string().min(1),
});

const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3)
    .max(32)
    .regex(/^[a-zA-Z0-9_]+$/),
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
});

interface AuthPageProps {
  mode: 'login' | 'register';
}

export function AuthPage({ mode }: AuthPageProps) {
  const { t } = useLanguage();
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const parsed = loginSchema.parse({ identifier, password });
        await login(parsed);
      } else {
        const parsed = registerSchema.parse({ username, email, password });
        await register(parsed);
      }
      navigate('/play');
    } catch (err) {
      if (err instanceof z.ZodError) {
        setError(err.issues[0]?.message ?? t.app.errorGeneric);
      } else {
        setError(err instanceof Error ? err.message : t.app.errorGeneric);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell">
      <TopBar />
      <main className="auth-card">
        <h1>{mode === 'login' ? t.auth.loginTitle : t.auth.registerTitle}</h1>
        {error && <p className="error-banner">{error}</p>}

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'login' ? (
            <label className="field">
              <span>{t.auth.identifierLabel}</span>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                autoComplete="username"
                required
              />
            </label>
          ) : (
            <>
              <label className="field">
                <span>{t.auth.usernameLabel}</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </label>
              <label className="field">
                <span>{t.auth.emailLabel}</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </label>
            </>
          )}

          <label className="field">
            <span>{t.auth.passwordLabel}</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? t.app.loading
              : mode === 'login'
                ? t.auth.loginButton
                : t.auth.registerButton}
          </button>
        </form>

        <Link to={mode === 'login' ? '/register' : '/login'} className="auth-switch">
          {mode === 'login' ? t.auth.switchToRegister : t.auth.switchToLogin}
        </Link>
      </main>
    </div>
  );
}
