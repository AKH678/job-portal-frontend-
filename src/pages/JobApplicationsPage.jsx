import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { applicationsApi, jobsApi } from '../api/endpoints';
import { BackLink, EmptyState, JobStatusBadge, LoadError, Loading, Notice } from '../components/ui';
import { useAsync } from '../hooks/useAsync';
import { APPLICATION_STATUSES, formatDate, parseDate } from '../utils/format';
import { safeHttpUrl } from '../utils/url';

function ApplicantCard({ application, onUpdated }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showLetter, setShowLetter] = useState(false);

  const changeStatus = async (event) => {
    const status = event.target.value;
    setSaving(true);
    setError('');
    try {
      onUpdated(await applicationsApi.updateStatus(application.id, status));
    } catch (err) {
      setError(getErrorMessage(err, "The status wasn't updated. Try again."));
    } finally {
      setSaving(false);
    }
  };

  const selectId = `status-${application.id}`;
  const resumeHref = safeHttpUrl(application.resumeUrl);

  return (
    <li className="applicant">
      <div className="applicant-main">
        <h3 className="applicant-name">
          {application.applicantEmail ? (
            <a href={`mailto:${application.applicantEmail}`}>{application.applicantEmail}</a>
          ) : (
            `Applicant #${application.applicantId}`
          )}
        </h3>
        <p className="muted">Applied {formatDate(application.appliedAt)}</p>
        <p className="applicant-links">
          {resumeHref ? (
            <a href={resumeHref} target="_blank" rel="noopener noreferrer">
              Open résumé
            </a>
          ) : (
            <span className="muted">Résumé link: {application.resumeUrl}</span>
          )}
          {application.coverLetter && (
            <button type="button" className="link-button" aria-expanded={showLetter} onClick={() => setShowLetter((s) => !s)}>
              {showLetter ? 'Hide cover letter' : 'Read cover letter'}
            </button>
          )}
        </p>
        {showLetter && <p className="prose cover-letter">{application.coverLetter}</p>}
        <Notice onDismiss={() => setError('')}>{error}</Notice>
      </div>
      <div className="applicant-status">
        <label htmlFor={selectId}>Status</label>
        <select
          id={selectId}
          className={`input status-select status-${application.status.toLowerCase()}`}
          value={application.status}
          onChange={changeStatus}
          disabled={saving}
        >
          {Object.entries(APPLICATION_STATUSES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <p className="hint">{saving ? 'Saving…' : 'The applicant is notified when you change it.'}</p>
      </div>
    </li>
  );
}

export default function JobApplicationsPage() {
  const { id } = useParams();
  const job = useAsync(() => jobsApi.get(id), [id]);
  const apps = useAsync(() => applicationsApi.forJob(id), [id]);

  if (job.loading || apps.loading) return <Loading label="Loading applicants" />;
  const failure = job.error || apps.error;
  if (failure) {
    return (
      <div className="page">
        <BackLink to="/employer/jobs">My postings</BackLink>
        <LoadError
          message={failure}
          onRetry={() => {
            job.reload();
            apps.reload();
          }}
        />
      </div>
    );
  }

  const applications = [...apps.data].sort((a, b) => (parseDate(b.appliedAt) ?? 0) - (parseDate(a.appliedAt) ?? 0));
  const replace = (updated) => apps.setData((list) => list.map((a) => (a.id === updated.id ? updated : a)));

  return (
    <div className="page">
      <BackLink to="/employer/jobs">My postings</BackLink>
      <div className="page-head">
        <div>
          <h1 className="display">Applicants</h1>
          <p className="lede">
            <Link to={`/jobs/${job.data.id}`}>{job.data.title}</Link> at {job.data.company}{' '}
            <JobStatusBadge status={job.data.status} />
          </p>
        </div>
      </div>

      {applications.length === 0 ? (
        <EmptyState title="No applications yet">
          You'll get a notification as soon as someone applies.
        </EmptyState>
      ) : (
        <>
          <p className="result-count">
            {applications.length === 1 ? '1 applicant' : `${applications.length} applicants`}
          </p>
          <ul className="applicant-list">
            {applications.map((application) => (
              <ApplicantCard key={application.id} application={application} onUpdated={replace} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
