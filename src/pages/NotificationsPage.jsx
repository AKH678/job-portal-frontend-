import { useState } from 'react';
import { getErrorMessage } from '../api/client';
import { notificationsApi } from '../api/endpoints';
import { NOTIFICATIONS_CHANGED } from '../components/Navbar';
import { EmptyState, LoadError, Loading, Notice } from '../components/ui';
import { useAsync } from '../hooks/useAsync';
import { formatPosted } from '../utils/format';

export default function NotificationsPage() {
  const { data, loading, error, reload, setData } = useAsync(() => notificationsApi.list(), []);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const notifications = data ?? [];
  const unread = notifications.filter((n) => !n.read);

  const markRead = async (ids) => {
    setBusy(true);
    setActionError('');
    try {
      const updated = await Promise.all(ids.map((id) => notificationsApi.markRead(id)));
      const byId = new Map(updated.map((n) => [n.id, n]));
      setData((list) => list.map((n) => byId.get(n.id) ?? n));
      window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED));
    } catch (err) {
      setActionError(getErrorMessage(err, "Couldn't mark that as read. Try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page page-narrow">
      <div className="page-head">
        <div>
          <h1 className="display">Notifications</h1>
          {!loading && !error && notifications.length > 0 && (
            <p className="lede">{unread.length === 0 ? "You're all caught up." : `${unread.length} unread`}</p>
          )}
        </div>
        {unread.length > 1 && (
          <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => markRead(unread.map((n) => n.id))}>
            Mark all as read
          </button>
        )}
      </div>

      <Notice onDismiss={() => setActionError('')}>{actionError}</Notice>
      {loading && <Loading label="Loading notifications" />}
      {error && <LoadError message={error} onRetry={reload} />}

      {!loading && !error && notifications.length === 0 && (
        <EmptyState title="No notifications yet">
          You'll hear here when someone applies to your jobs or an employer updates your application.
        </EmptyState>
      )}

      {notifications.length > 0 && (
        <ul className="notification-list">
          {notifications.map((n) => (
            <li key={n.id} className={`notification ${n.read ? '' : 'notification-unread'}`}>
              <div>
                <p className="notification-title">
                  {!n.read && <span className="visually-hidden">Unread: </span>}
                  {n.title}
                </p>
                <p>{n.message}</p>
                <p className="muted">{formatPosted(n.createdAt)}</p>
              </div>
              {!n.read && (
                <button type="button" className="btn btn-quiet btn-small" disabled={busy} onClick={() => markRead([n.id])}>
                  Mark as read
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
