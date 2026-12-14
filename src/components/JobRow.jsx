import { Link } from 'react-router-dom';
import { EMPLOYMENT_TYPES, formatPosted, formatSalaryRange } from '../utils/format';

/** One posting on the jobs board. The salary is the visual anchor of each row. */
export default function JobRow({ job }) {
  const salary = formatSalaryRange(job.minSalary, job.maxSalary);
  const skills = job.skills ?? [];

  return (
    <li className="job-row">
      <div className="job-row-main">
        <h3 className="job-row-title">
          <Link to={`/jobs/${job.id}`} className="stretched-link">
            {job.title}
          </Link>
        </h3>
        <p className="job-row-meta">
          <span className="job-row-company">{job.company}</span>
          {job.location && <span>{job.location}</span>}
          {job.employmentType && <span>{EMPLOYMENT_TYPES[job.employmentType] ?? job.employmentType}</span>}
          <span className="job-row-posted">Posted {formatPosted(job.createdAt)}</span>
        </p>
        {skills.length > 0 && (
          <ul className="skills" aria-label="Skills">
            {skills.slice(0, 6).map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
            {skills.length > 6 && <li className="skills-more">+{skills.length - 6}</li>}
          </ul>
        )}
      </div>
      <div className="job-row-salary">
        {salary ? (
          <>
            <span className="salary-figure">{salary}</span>
            <span className="salary-unit">a year</span>
          </>
        ) : (
          <span className="salary-none">Salary not listed</span>
        )}
      </div>
    </li>
  );
}
