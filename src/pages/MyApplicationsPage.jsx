import { Link } from 'react-router-dom';
import { applicationsApi } from '../api/endpoints';
import { EmptyState, LoadError, Loading, StatusBadge } from '../components/ui';
import { useAsync } from '../hooks/useAsync';
import { formatDate, parseDate } from '../utils/format';

const newestFirst = (a, b) => (parseDate(b.appliedAt) ?? 0) - (parseDate(a.appliedAt) ?? 0);

export default function MyApplicationsPage() {
  const { data, loading, error, reload } = useAsync(() => applicationsApi.mine(), []);
  const applications = [...(data ?? [])].sort(newestFirst);

  return (
    <div className="page">
      <h1 className="display">My applications</h1>

      {loading && <Loading label="Loading applications" />}
      {error && <LoadError message={error} onRetry={reload} />}

      {!loading && !error && applications.length === 0 && (
        <EmptyState
          title="You haven't applied anywhere yet"
          action={
            <Link to="/" className="btn btn-primary">
              Browse open roles
            </Link>
          }
        >
          Applications you send show up here with their latest status.
        </EmptyState>
      )}

      {applications.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Role</th>
                <th scope="col">Applied</th>
                <th scope="col">Last update</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  <td>
                    <Link to={`/jobs/${app.jobId}`}>{app.jobTitle ?? `Job #${app.jobId}`}</Link>
                  </td>
                  <td>{formatDate(app.appliedAt)}</td>
                  <td>{formatDate(app.updatedAt)}</td>
                  <td>
                    <StatusBadge status={app.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
