import { Link } from 'react-router-dom';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import type { ApiStatus } from '@/handlers/home.handler';

interface TopBarProps {
  apiStatus?: ApiStatus;
}

export function TopBar({ apiStatus }: TopBarProps) {
  const { t } = useLanguage();
  const { user, logout } = useAuth();

  const statusText =
    apiStatus === 'online'
      ? t.home.apiOnline
      : apiStatus === 'offline'
        ? t.home.apiOffline
        : t.home.apiChecking;

  const handleSignOutClick = async () => {
    await logout();
  };

  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <Link to="/" className="brand-mark">
          {t.app.title}
        </Link>
        <nav className="top-nav" aria-label="Main">
          <Link to="/endings" className="nav-link">
            {t.nav.endings}
          </Link>
          <Link to="/leaderboard" className="nav-link">
            {t.nav.leaderboard}
          </Link>
        </nav>
      </div>

      <div className="top-bar-actions">
        {apiStatus && (
          <span className={`status-pill status-${apiStatus}`}>
            <span className="status-dot" aria-hidden="true" />
            {t.home.apiStatusLabel}: {statusText}
          </span>
        )}
        {user ? (
          <div className="user-chip">
            <span>@{user.username}</span>
            <button type="button" className="link-btn" onClick={handleSignOutClick}>
              {t.nav.signOut}
            </button>
          </div>
        ) : (
          <Link to="/login" className="nav-link nav-link-accent">
            {t.nav.signIn}
          </Link>
        )}
        <LanguageSwitcher />
      </div>
    </header>
  );
}
