// Display helpers. Salaries are annual amounts in rupees, shown in lakh / crore.

const LAKH = 100000;
const CRORE = 10000000;

const oneDecimal = (value) => Number(value.toFixed(1)).toString();

function unitFor(amount) {
  if (amount >= CRORE) return { divisor: CRORE, suffix: 'Cr' };
  if (amount >= LAKH) return { divisor: LAKH, suffix: 'L' };
  return null;
}

/** 1200000 -> "₹12 L", 25000000 -> "₹2.5 Cr", 85000 -> "₹85,000" */
export function formatInr(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return null;
  const value = Number(amount);
  const unit = unitFor(value);
  if (!unit) return `₹${value.toLocaleString('en-IN')}`;
  return `₹${oneDecimal(value / unit.divisor)} ${unit.suffix}`;
}

/** (1200000, 1800000) -> "₹12–18 L"; mixed units are written out in full. */
export function formatSalaryRange(min, max) {
  const hasMin = min !== null && min !== undefined;
  const hasMax = max !== null && max !== undefined;
  if (hasMin && hasMax) {
    if (Number(min) === Number(max)) return formatInr(min);
    const minUnit = unitFor(Number(min));
    const maxUnit = unitFor(Number(max));
    if (minUnit && maxUnit && minUnit.suffix === maxUnit.suffix) {
      return `₹${oneDecimal(min / minUnit.divisor)}–${oneDecimal(max / maxUnit.divisor)} ${maxUnit.suffix}`;
    }
    return `${formatInr(min)} – ${formatInr(max)}`;
  }
  if (hasMin) return `From ${formatInr(min)}`;
  if (hasMax) return `Up to ${formatInr(max)}`;
  return null;
}

/** Spring returns LocalDateTime as an ISO string (or, with some settings, an array). */
export function parseDate(value) {
  if (!value) return null;
  if (Array.isArray(value)) {
    const [y, m, d, hh = 0, mm = 0, ss = 0] = value;
    return new Date(y, m - 1, d, hh, mm, ss);
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** dd/mm/yy */
export function formatDate(value) {
  const date = parseDate(value);
  if (!date) return '';
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yy = String(date.getFullYear()).slice(-2);
  return `${dd}/${mm}/${yy}`;
}

/** "today", "yesterday", "4 days ago", else dd/mm/yy */
export function formatPosted(value, now = new Date()) {
  const date = parseDate(value);
  if (!date) return '';
  const startOf = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOf(now) - startOf(date)) / 86400000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return formatDate(date);
}

export const EMPLOYMENT_TYPES = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
};

export const APPLICATION_STATUSES = {
  APPLIED: 'Applied',
  UNDER_REVIEW: 'Under review',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
};

export const ROLES = {
  JOB_SEEKER: 'Job seeker',
  EMPLOYER: 'Employer',
  ADMIN: 'Admin',
};
