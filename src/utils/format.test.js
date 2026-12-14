import { describe, expect, it } from 'vitest';
import { formatDate, formatInr, formatPosted, formatSalaryRange, parseDate } from './format';

describe('formatInr', () => {
  it('uses lakh and crore', () => {
    expect(formatInr(1200000)).toBe('₹12 L');
    expect(formatInr(1250000)).toBe('₹12.5 L');
    expect(formatInr(25000000)).toBe('₹2.5 Cr');
    expect(formatInr(85000)).toBe('₹85,000');
  });

  it('returns null for missing values', () => {
    expect(formatInr(null)).toBeNull();
    expect(formatInr(undefined)).toBeNull();
  });
});

describe('formatSalaryRange', () => {
  it('shares the unit when both ends use it', () => {
    expect(formatSalaryRange(1200000, 1800000)).toBe('₹12–18 L');
  });

  it('writes mixed units in full', () => {
    expect(formatSalaryRange(90000, 1200000)).toBe('₹90,000 – ₹12 L');
  });

  it('handles open-ended and missing ranges', () => {
    expect(formatSalaryRange(1500000, null)).toBe('From ₹15 L');
    expect(formatSalaryRange(null, 600000)).toBe('Up to ₹6 L');
    expect(formatSalaryRange(null, null)).toBeNull();
    expect(formatSalaryRange(1000000, 1000000)).toBe('₹10 L');
  });
});

describe('dates', () => {
  it('formats as dd/mm/yy', () => {
    expect(formatDate('2026-12-14T10:30:00')).toBe('14/12/26');
    expect(formatDate([2026, 3, 5, 9, 0])).toBe('05/03/26');
    expect(formatDate(null)).toBe('');
  });

  it('describes recent dates in words', () => {
    const now = new Date(2026, 11, 14, 12, 0);
    expect(formatPosted('2026-12-14T08:00:00', now)).toBe('today');
    expect(formatPosted('2026-12-13T23:00:00', now)).toBe('yesterday');
    expect(formatPosted('2026-12-10T08:00:00', now)).toBe('4 days ago');
    expect(formatPosted('2026-11-01T08:00:00', now)).toBe('01/11/26');
  });

  it('rejects invalid dates', () => {
    expect(parseDate('not a date')).toBeNull();
  });
});
