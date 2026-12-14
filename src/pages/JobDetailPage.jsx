import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { applicationsApi, jobsApi } from '../api/endpoints';
import { BackLink, JobStatusBadge, LoadError, Loading, Notice, StatusBadge } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../hooks/useAsync';
import { EMPLOYMENT_TYPES, formatDate, formatSalaryRange } from '../utils/format';

function ApplyForm({ jobId, onApplied }) {
  const [resumeUrl, setResumeUrl] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const application = await applicationsApi.apply({
        jobId,
        resumeUrl: resumeUrl.trim(),
        coverLetter: coverLetter.trim() || null,
      });
      onApplied(application);
    } catch (err) {
      setError(getErrorMessage(err, "Your application wasn't sent. Try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <h2 className="panel-title">Apply for this role</h2>
      <Notice onDismiss={() => setError('')}>{error}</Notice>
      <div className="field">
        <label htmlFor="resumeUrl">Link to your résumé</label>
        <input
          id="resumeUrl"
          className="input"
          type="url"
          required
          maxLength={1000}
          placeholder="https://drive.google.com/…"
          value={resumeUrl}
          onChange={(e) => setResumeUrl(e.target.value)}
        />
        <p className="hint">A Google Drive, Dropbox or portfolio link the employer can open.</p>
      </div>
      <div className="field">
        <label htmlFor="coverLetter">
          Cover letter <span className="optional">optional</span>
        </label>
        <textarea
          id="coverLetter"
          className="input"
          rows={6}
          maxLength={2000}
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
        />
        <p className="hint">{2000 - coverLetter.length} characters left</p>
      </div>
      <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
        {submitting ? 'Sending application…' : 'Send application'}
      </button>
    </form>
  );
}

function OwnerActions({ job, onChanged }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const closeJob = async () => {
    if (!window.confirm('Close this posting? Job seekers will no longer be able to apply.')) return;
    setBusy('close');
    setError('');
    try {
      await jobsApi.close(job.id);
      onChanged({ ...job, status: 'CLOSED' });
    } catch (err) {
      setError(getErrorMessage(err, "The posting wasn't closed. Try again."));
    } finally {
      setBusy('');
    }
  };

  const deleteJob = async () => {
    if (!window.confirm('Delete this posting permanently? This cannot be undone.')) return;
    setBusy('delete');
    setError('');
    try {
      await jobsApi.remove(job.id);
      navigate('/employer/jobs', { replace: true, state: { flash: `Deleted “${job.title}”.` } });
    } catch (err) {
      setError(getErrorMessage(err, "The posting wasn't deleted. Try again."));
      setBusy('');
    }
  };

  return (
    <div className="panel-actions">
      <h2 className="panel-title">Manage this posting</h2>
      <Notice onDismiss={() => setError('')}>{error}</Notice>
      <Link to={`/employer/jobs/${job.id}/applications`} className="btn btn-primary btn-block">
        View applicants
      </Link>
      <Link to={`/employer/jobs/${job.id}/edit`} className="btn btn-quiet btn-block">
        Edit posting
      </Link>
      {job.status === 'OPEN' && (
        <button type="button" className="btn btn-quiet btn-block" onClick={closeJob} disabled={Boolean(busy)}>
          {busy === 'close' ? 'Closing…' : 'Close posting'}
        </button>
      )}
      <button type="button" className="btn btn-danger btn-block" onClick={deleteJob} disabled={Boolean(busy)}>
        {busy === 'delete' ? 'Deleting…' : 'Delete posting'}
      </button>
    </div>
  );
}

export default function JobDetailPage() {
  const { id } = useParams();
  const jobId = Number(id);
  const location = useLocation();
  const { user, isAuthenticated, hasRole } = useAuth();
  const isSeeker = hasRole('JOB_SEEKER');

  const job = useAsync(() => jobsApi.get(jobId), [jobId]);
  // For job seekers, find out whether they already applied (failures just hide this hint).
  const mine = useAsync(() => (isSeeker ? applicationsApi.mine().catch(() => []) : Promise.resolve([])), [isSeeker]);
  const [justApplied, setJustApplied] = useState(null);

  if (job.loading) return <Loading label="Loading job" />;
  if (job.error) {
    return (
      <div className="page">
        <BackLink to="/">All jobs</BackLink>
        <LoadError message={job.error} onRetry={job.reload} />
      </div>
    );
  }

  const data = job.data;
  const existing = justApplied ?? (mine.data ?? []).find((a) => a.jobId === jobId);
  const isOwner = hasRole('ADMIN') || (hasRole('EMPLOYER') && user?.id === data.employerId);
  const salary = formatSalaryRange(data.minSalary, data.maxSalary);

  let panel;
  if (isOwner) {
    panel = <OwnerActions job={data} onChanged={(updated) => job.setData(updated)} />;
  } else if (!isAuthenticated) {
    panel = (
      <div className="panel-actions">
        <h2 className="panel-title">Interested?</h2>
        <p>Sign in with a job seeker account to apply.</p>
        <Link to="/login" state={{ from: location.pathname }} className="btn btn-primary btn-block">
          Sign in to apply
        </Link>
        <Link to="/register" className="btn btn-quiet btn-block">
          Create an account
        </Link>
      </div>
    );
  } else if (!isSeeker) {
    panel = <p className="panel-note">Only job seeker accounts can apply. You're signed in as an employer.</p>;
  } else if (existing) {
    panel = (
      <div className="panel-actions">
        <h2 className="panel-title">{justApplied ? 'Application sent' : 'You applied'}</h2>
        <p>
          Sent on {formatDate(existing.appliedAt)}. Status: <StatusBadge status={existing.status} />
        </p>
        <p className="hint">You'll get a notification when the employer updates it.</p>
        <Link to="/my-applications" className="btn btn-quiet btn-block">
          See all my applications
        </Link>
      </div>
    );
  } else if (data.status !== 'OPEN') {
    panel = <p className="panel-note">This posting is closed and no longer accepts applications.</p>;
  } else {
    panel = <ApplyForm jobId={jobId} onApplied={setJustApplied} />;
  }

  return (
    <div className="page">
      <BackLink to="/">All jobs</BackLink>
      <div className="detail">
        <article className="detail-main">
          <header className="detail-head">
            <p className="detail-company">{data.company}</p>
            <h1 className="display">{data.title}</h1>
            <dl className="facts">
              {salary && (
                <div className="fact fact-salary">
                  <dt>Salary</dt>
                  <dd>
                    {salary} <span className="salary-unit">a year</span>
                  </dd>
                </div>
              )}
              {data.location && (
                <div className="fact">
                  <dt>Location</dt>
                  <dd>{data.location}</dd>
                </div>
              )}
              {data.employmentType && (
                <div className="fact">
                  <dt>Type</dt>
                  <dd>{EMPLOYMENT_TYPES[data.employmentType]}</dd>
                </div>
              )}
              <div className="fact">
                <dt>Posted</dt>
                <dd>{formatDate(data.createdAt)}</dd>
              </div>
              <div className="fact">
                <dt>Status</dt>
                <dd>
                  <JobStatusBadge status={data.status} />
                </dd>
              </div>
            </dl>
          </header>

          {data.skills?.length > 0 && (
            <section className="detail-section">
              <h2 className="section-title">Skills</h2>
              <ul className="skills skills-large">
                {data.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </section>
          )}

          <section className="detail-section">
            <h2 className="section-title">About the role</h2>
            {data.description ? (
              <p className="prose">{data.description}</p>
            ) : (
              <p className="muted">The employer hasn't added a description yet.</p>
            )}
          </section>
        </article>

        <aside className="detail-panel">{panel}</aside>
      </div>
    </div>
  );
}
