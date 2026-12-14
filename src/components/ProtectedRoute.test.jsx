import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';

// Unsigned test token: the UI only reads the payload; the gateway verifies signatures.
function fakeToken(payload) {
  const encode = (obj) => btoa(JSON.stringify(obj)).replace(/=+$/, '');
  return `${encode({ alg: 'HS256' })}.${encode(payload)}.sig`;
}

function signIn(role) {
  const token = fakeToken({ sub: '1', role, exp: Math.floor(Date.now() / 1000) + 3600 });
  localStorage.setItem(
    'jobportal.session',
    JSON.stringify({ token, user: { id: 1, fullName: 'Test User', email: 't@example.com', role } }),
  );
}

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<p>Sign-in page</p>} />
          <Route element={<ProtectedRoute roles={['EMPLOYER', 'ADMIN']} />}>
            <Route path="/employer/jobs" element={<p>Employer dashboard</p>} />
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  it('sends signed-out visitors to sign in', () => {
    renderAt('/employer/jobs');
    expect(screen.getByText('Sign-in page')).toBeInTheDocument();
  });

  it('shows the page to a user with the right role', () => {
    signIn('EMPLOYER');
    renderAt('/employer/jobs');
    expect(screen.getByText('Employer dashboard')).toBeInTheDocument();
  });

  it('explains when the role does not match', () => {
    signIn('JOB_SEEKER');
    renderAt('/employer/jobs');
    expect(screen.getByText("This page isn't available for your account")).toBeInTheDocument();
  });

  it('treats an expired session as signed out', () => {
    const token = fakeToken({ sub: '1', role: 'EMPLOYER', exp: Math.floor(Date.now() / 1000) - 10 });
    localStorage.setItem('jobportal.session', JSON.stringify({ token, user: { id: 1, role: 'EMPLOYER' } }));
    renderAt('/employer/jobs');
    expect(screen.getByText('Sign-in page')).toBeInTheDocument();
  });
});
