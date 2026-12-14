import { describe, expect, it } from 'vitest';
import { toJobRequest } from './JobFormPage';

const base = {
  title: '  Backend Engineer ',
  company: 'Acme',
  location: '',
  employmentType: 'FULL_TIME',
  minSalary: '1200000',
  maxSalary: '1800000',
  skills: 'Java, Spring Boot, , java, Kafka',
  description: '',
};

describe('toJobRequest', () => {
  it('builds the backend JobRequest', () => {
    const [request, error] = toJobRequest(base);
    expect(error).toBeNull();
    expect(request).toEqual({
      title: 'Backend Engineer',
      company: 'Acme',
      location: null,
      employmentType: 'FULL_TIME',
      minSalary: 1200000,
      maxSalary: 1800000,
      skills: ['Java', 'Spring Boot', 'java', 'Kafka'],
      description: null,
    });
  });

  it('rejects a reversed salary range', () => {
    const [request, error] = toJobRequest({ ...base, minSalary: '2000000', maxSalary: '1000000' });
    expect(request).toBeNull();
    expect(error).toMatch(/Minimum salary/);
  });

  it('allows salaries to be left empty', () => {
    const [request] = toJobRequest({ ...base, minSalary: '', maxSalary: '' });
    expect(request.minSalary).toBeNull();
    expect(request.maxSalary).toBeNull();
  });
});
