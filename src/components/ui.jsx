import { Link } from 'react-router-dom';
import { APPLICATION_STATUSES } from '../utils/format';

export function Notice({ tone = 'error', children, onDismiss }) {
  if (!children) return null;
  return (
    <div className={`notice notice-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <span>{children}</span>
      {onDismiss && (
        <button type="button" className="notice-dismiss" onClick={onDismiss} aria-label="Dismiss">
          ×
        </button>
      )}
    </div>
  );
}

export function Loading({ label = 'Loading' }) {
  return (
    <div className="loading" role="status" aria-live="polite">
      <span className="loading-bar" aria-hidden="true" />
      <span className="visually-hidden">{label}</span>
    </div>
  );
}

/** Error with a retry button: used when a whole page failed to load. */
export function LoadError({ message, onRetry }) {
  return (
    <div className="load-error">
      <Notice>{message}</Notice>
      {onRetry && (
        <button type="button" className="btn btn-quiet" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="empty">
      <h2 className="empty-title">{title}</h2>
      {children && <p className="empty-text">{children}</p>}
      {action}
    </div>
  );
}

export function StatusBadge({ status }) {
  return (
    <span className={`badge badge-${String(status).toLowerCase().replace('_', '-')}`}>
      {APPLICATION_STATUSES[status] ?? status}
    </span>
  );
}

export function JobStatusBadge({ status }) {
  return (
    <span className={`badge ${status === 'OPEN' ? 'badge-open' : 'badge-closed'}`}>
      {status === 'OPEN' ? 'Open' : 'Closed'}
    </span>
  );
}

export function BackLink({ to, children }) {
  return (
    <Link to={to} className="back-link">
      <span aria-hidden="true">‹</span> {children}
    </Link>
  );
}
