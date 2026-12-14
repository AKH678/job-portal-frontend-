import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { jobsApi } from '../api/endpoints';
import { BackLink, LoadError, Loading, Notice } from '../components/ui';
import { EMPLOYMENT_TYPES, formatInr } from '../utils/format';

const EMPTY = {
  title: '',
  company: '',
  location: '',
  employmentType: 'FULL_TIME',
  minSalary: '',
  maxSalary: '',
  skills: '',
  description: '',
};

function toForm(job) {
  return {
    title: job.title ?? '',
    company: job.company ?? '',
    location: job.location ?? '',
    employmentType: job.employmentType ?? 'FULL_TIME',
    minSalary: job.minSalary ?? '',
    maxSalary: job.maxSalary ?? '',
    skills: (job.skills ?? []).join(', '),
    description: job.description ?? '',
  };
}

/** Converts the form to the backend's JobRequest. Returns [request, errorMessage]. */
export function toJobRequest(form) {
  const number = (value) => (value === '' || value === null ? null : Number(value));
  const minSalary = number(form.minSalary);
  const maxSalary = number(form.maxSalary);
  if (minSalary !== null && maxSalary !== null && minSalary > maxSalary) {
    return [null, 'Minimum salary must not be more than the maximum.'];
  }
  const skills = [...new Set(form.skills.split(',').map((s) => s.trim()).filter(Boolean))];
  if (skills.length > 30) return [null, 'List at most 30 skills.'];
  return [
    {
      title: form.title.trim(),
      company: form.company.trim(),
      location: form.location.trim() || null,
      employmentType: form.employmentType,
      minSalary,
      maxSalary,
      skills,
      description: form.description.trim() || null,
    },
    null,
  ];
}

export default function JobFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;
    let cancelled = false;
    setLoading(true);
    jobsApi
      .get(id)
      .then((job) => !cancelled && setForm(toForm(job)))
      .catch((err) => !cancelled && setLoadError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [editing, id]);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (event) => {
    event.preventDefault();
    const [request, problem] = toJobRequest(form);
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    setSaving(true);
    try {
      const saved = editing ? await jobsApi.update(id, request) : await jobsApi.create(request);
      navigate(`/jobs/${saved.id}`);
    } catch (err) {
      setError(getErrorMessage(err, editing ? "Your changes weren't saved. Try again." : "The job wasn't posted. Try again."));
      setSaving(false);
    }
  };

  if (loading) return <Loading label="Loading job" />;
  if (loadError) return <LoadError message={loadError} />;

  return (
    <div className="page page-narrow">
      <BackLink to={editing ? `/jobs/${id}` : '/employer/jobs'}>{editing ? 'Back to posting' : 'My postings'}</BackLink>
      <h1 className="display">{editing ? 'Edit posting' : 'Post a job'}</h1>

      <form className="form form-wide" onSubmit={submit}>
        <Notice onDismiss={() => setError('')}>{error}</Notice>

        <div className="field">
          <label htmlFor="title">Job title</label>
          <input id="title" className="input" required maxLength={255} value={form.title} onChange={update('title')} />
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="company">Company</label>
            <input id="company" className="input" required maxLength={255} value={form.company} onChange={update('company')} />
          </div>
          <div className="field">
            <label htmlFor="location">
              Location <span className="optional">optional</span>
            </label>
            <input
              id="location"
              className="input"
              maxLength={255}
              placeholder="Pune, Remote, Hybrid – Bengaluru"
              value={form.location}
              onChange={update('location')}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="employmentType">Job type</label>
          <select id="employmentType" className="input" value={form.employmentType} onChange={update('employmentType')}>
            {Object.entries(EMPLOYMENT_TYPES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="field-row">
          <legend>
            Yearly salary in rupees <span className="optional">optional</span>
          </legend>
          <div className="field">
            <label htmlFor="minSalary">From</label>
            <input
              id="minSalary"
              className="input"
              type="number"
              min="0"
              step="1000"
              inputMode="numeric"
              placeholder="1200000"
              value={form.minSalary}
              onChange={update('minSalary')}
            />
            {form.minSalary !== '' && <p className="hint">{formatInr(form.minSalary)}</p>}
          </div>
          <div className="field">
            <label htmlFor="maxSalary">To</label>
            <input
              id="maxSalary"
              className="input"
              type="number"
              min="0"
              step="1000"
              inputMode="numeric"
              placeholder="1800000"
              value={form.maxSalary}
              onChange={update('maxSalary')}
            />
            {form.maxSalary !== '' && <p className="hint">{formatInr(form.maxSalary)}</p>}
          </div>
        </fieldset>

        <div className="field">
          <label htmlFor="skills">
            Skills <span className="optional">optional</span>
          </label>
          <input
            id="skills"
            className="input"
            placeholder="Java, Spring Boot, Kafka"
            value={form.skills}
            onChange={update('skills')}
          />
          <p className="hint">Separate skills with commas.</p>
        </div>

        <div className="field">
          <label htmlFor="description">
            Description <span className="optional">optional</span>
          </label>
          <textarea
            id="description"
            className="input"
            rows={10}
            maxLength={4000}
            value={form.description}
            onChange={update('description')}
          />
          <p className="hint">{4000 - form.description.length} characters left</p>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? (editing ? 'Saving…' : 'Posting…') : editing ? 'Save changes' : 'Post job'}
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => navigate(-1)} disabled={saving}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
