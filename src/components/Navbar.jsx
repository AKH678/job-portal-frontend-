import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { notificationsApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';

const POLL_MS = 30000;
export const NOTIFICATIONS_CHANGED = 'notifications:changed';

/** Unread count for the header. Polls, and refreshes when the notifications page changes something. */
function useUnreadCount(enabled) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setCount(0);
      return undefined;
    }
    let cancelled = false;
    const refresh = () =>
      notificationsApi
        .list()
        .then((items) => !cancelled && setCount(items.filter((n) => !n.read).length))
        .catch(() => {}); // the badge is a hint; failures stay silent

    refresh();
    const timer = setInterval(refresh, POLL_MS);
    window.addEventListener(NOTIFICATIONS_CHANGED, refresh);
    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener(NOTIFICATIONS_CHANGED, refresh);
    };
  }, [enabled]);

  return count;
}

export default function Navbar() {
  const { user, isAuthenticated, hasRole, logout } = useAuth();
  const unread = useUnreadCount(isAuthenticated);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const close = () => setMenuOpen(false);
  const signOut = () => {
    close();
    logout();
    navigate('/');
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="wordmark" onClick={close}>
          <span className="wordmark-mark" aria-hidden="true" />
          Job Portal
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((o) => !o)}
        >
          Menu
        </button>

        <nav id="main-nav" className={`nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Main">
          <NavLink to="/" end onClick={close}>
            Jobs
          </NavLink>
          {hasRole('JOB_SEEKER') && (
            <NavLink to="/my-applications" onClick={close}>
              My applications
            </NavLink>
          )}
          {hasRole('EMPLOYER', 'ADMIN') && (
            <NavLink to="/employer/jobs" onClick={close}>
              My postings
            </NavLink>
          )}
          {isAuthenticated && (
            <NavLink to="/notifications" onClick={close} className="nav-notifications">
              Notifications
              {unread > 0 && (
                <span className="count" aria-label={`${unread} unread`}>
                  {unread > 99 ? '99+' : unread}
                </span>
              )}
            </NavLink>
          )}

          <span className="nav-spacer" />

          {isAuthenticated ? (
            <div className="nav-user">
              <span className="nav-user-name" title={user.email}>
                {user.fullName}
              </span>
              <button type="button" className="btn btn-quiet btn-small" onClick={signOut}>
                Sign out
              </button>
            </div>
          ) : (
            <div className="nav-user">
              <NavLink to="/login" onClick={close}>
                Sign in
              </NavLink>
              <Link to="/register" className="btn btn-primary btn-small" onClick={close}>
                Create account
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
