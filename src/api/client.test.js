import { describe, expect, it } from 'vitest';
import { getErrorMessage } from './client';

const httpError = (status, data) => ({ response: { status, data } });

describe('getErrorMessage', () => {
  it('prefers the message sent by the backend', () => {
    expect(getErrorMessage(httpError(409, { error: 'You have already applied to this job' }))).toBe(
      'You have already applied to this job',
    );
  });

  it('explains gateway fallbacks and permission errors', () => {
    expect(getErrorMessage(httpError(503, {}))).toMatch(/temporarily unavailable/);
    expect(getErrorMessage(httpError(403, ''))).toBe("You don't have permission to do that.");
  });

  it('explains network failures and timeouts', () => {
    expect(getErrorMessage({ message: 'Network Error' })).toMatch(/Can't reach the server/);
    expect(getErrorMessage({ code: 'ECONNABORTED' })).toMatch(/too long/);
  });
});
