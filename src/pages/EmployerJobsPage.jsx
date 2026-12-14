import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { jobsApi } from '../api/endpoints';
import { EmptyState, JobStatusBadge, LoadError, Loading, Notice } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../hooks/useAsync';
import { formatDate, formatSalaryRange } from '../utils/format';

export default function EmployerJobsPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [flash, setFlash] = useState(location.state?.flash ?? '');
  const { data, loading, error, reload } = useAsync(() => jobsApi.listByEmployer(user.id), [user.id]);
  const jobs = data ?? [];
  const openCount = jobs.filter((j) => j.status === 'OPEN').length;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="display">My postings</h1>
          {!loading && !error && jobs.length > 0 && (
            <p className="lede">
              {openCount} open, {jobs.length - openCount} closed
            </p>
          )}
        </div>
        <Link to="/employer/jobs/new" className="btn btn-primary">
          Post a job
        </Link>
      </div>

      <Notice tone="success" onDismiss={() => setFlash('')}>
        {flash}
      </Notice>
      {loading && <Loading label="Loading your postings" />}
      {error && <LoadError message={error} onRetry={reload} />}

      {!loading && !error && jobs.length === 0 && (
        <EmptyState
          title="You haven't posted a job yet"
          action={
            <Link to="/employer/jobs/new" className="btn btn-primary">
              Post your first job
            </Link>
          }
        >
          Once it's live, job seekers can find it and apply, and you'll be notified of each application.
        </EmptyState>
      )}

      {jobs.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Role</th>
                <th scope="col">Salary</th>
                <th scope="col">Posted</th>
                <th scope="col">Status</th>
                <th scope="col">
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td>
                    <Link to={`/jobs/${job.id}`} className="table-strong">
                      {job.title}
                    </Link>
                    <div className="muted">{job.location}</div>
                  </td>
                  <td>{formatSalaryRange(job.minSalary, job.maxSalary) ?? '—'}</td>
                  <td>{formatDate(job.createdAt)}</td>
                  <td>
                    <JobStatusBadge status={job.status} />
                  </td>
                  <td className="table-actions">
                    <Link to={`/employer/jobs/${job.id}/applications`}>Applicants</Link>
                    <Link to={`/employer/jobs/${job.id}/edit`}>Edit</Link>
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
