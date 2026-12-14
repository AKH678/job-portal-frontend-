import { Link, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { EmptyState } from './components/ui';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import EmployerJobsPage from './pages/EmployerJobsPage';
import JobApplicationsPage from './pages/JobApplicationsPage';
import JobDetailPage from './pages/JobDetailPage';
import JobFormPage from './pages/JobFormPage';
import JobsPage from './pages/JobsPage';
import MyApplicationsPage from './pages/MyApplicationsPage';
import NotificationsPage from './pages/NotificationsPage';

export default function App() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="main">
        <Routes>
          <Route path="/" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/notifications" element={<NotificationsPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['JOB_SEEKER']} />}>
            <Route path="/my-applications" element={<MyApplicationsPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['EMPLOYER', 'ADMIN']} />}>
            <Route path="/employer/jobs" element={<EmployerJobsPage />} />
            <Route path="/employer/jobs/new" element={<JobFormPage />} />
            <Route path="/employer/jobs/:id/edit" element={<JobFormPage />} />
            <Route path="/employer/jobs/:id/applications" element={<JobApplicationsPage />} />
          </Route>

          <Route
            path="*"
            element={
              <EmptyState
                title="This page doesn't exist"
                action={
                  <Link to="/" className="btn btn-primary">
                    Go to open roles
                  </Link>
                }
              >
                Check the address, or start again from the jobs board.
              </EmptyState>
            }
          />
        </Routes>
      </main>
    </>
  );
}
