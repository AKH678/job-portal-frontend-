import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { jobsApi } from '../api/endpoints';
import JobRow from '../components/JobRow';
import { EmptyState, LoadError, Loading } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../hooks/useAsync';
import { EMPLOYMENT_TYPES } from '../utils/format';

function matches(job, query, type) {
  if (type && job.employmentType !== type) return false;
  if (!query) return true;
  const haystack = [job.title, job.company, job.location, ...(job.skills ?? [])]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

export default function JobsPage() {
  const { data: jobs, loading, error, reload } = useAsync(() => jobsApi.listOpen(), []);
  const { hasRole } = useAuth();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');

  const visible = useMemo(() => (jobs ?? []).filter((job) => matches(job, query.trim(), type)), [jobs, query, type]);
  const filtering = query.trim() !== '' || type !== '';

  return (
    <div className="page">
      <section className="board-head">
        <h1 className="display">Open roles</h1>
        <p className="lede">Search by title, company, city or skill. Salaries are yearly, in rupees.</p>

        <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
          <label className="visually-hidden" htmlFor="job-search">
            Search jobs
          </label>
          <input
            id="job-search"
            type="search"
            className="input input-search"
            placeholder="Java, Pune, Acme…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="chips" role="group" aria-label="Job type">
            <button type="button" className="chip" aria-pressed={type === ''} onClick={() => setType('')}>
              All types
            </button>
            {Object.entries(EMPLOYMENT_TYPES).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className="chip"
                aria-pressed={type === value}
                onClick={() => setType(type === value ? '' : value)}
              >
                {label}
              </button>
            ))}
          </div>
        </form>
      </section>

      {loading && <Loading label="Loading jobs" />}
      {error && <LoadError message={error} onRetry={reload} />}

      {!loading && !error && (
        <>
          <p className="result-count" aria-live="polite">
            {visible.length === 1 ? '1 open role' : `${visible.length} open roles`}
            {filtering && jobs.length !== visible.length && ` of ${jobs.length}`}
          </p>

          {visible.length > 0 ? (
            <ul className="job-list">
              {visible.map((job) => (
                <JobRow key={job.id} job={job} />
              ))}
            </ul>
          ) : filtering ? (
            <EmptyState
              title="No roles match that search"
              action={
                <button
                  type="button"
                  className="btn btn-quiet"
                  onClick={() => {
                    setQuery('');
                    setType('');
                  }}
                >
                  Clear filters
                </button>
              }
            >
              Try fewer words or a different job type.
            </EmptyState>
          ) : (
            <EmptyState
              title="No open roles yet"
              action={
                hasRole('EMPLOYER', 'ADMIN') ? (
                  <Link to="/employer/jobs/new" className="btn btn-primary">
                    Post a job
                  </Link>
                ) : null
              }
            >
              New postings appear here as soon as employers publish them.
            </EmptyState>
          )}
        </>
      )}
    </div>
  );
}
