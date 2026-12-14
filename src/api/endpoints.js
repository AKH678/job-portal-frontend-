import { api } from './client';

// One function per backend endpoint, grouped by microservice. Each returns the response body.

export const authApi = {
  register: (data) => api.post('/api/auth/register', data).then((r) => r.data),
  login: (data) => api.post('/api/auth/login', data).then((r) => r.data),
  me: () => api.get('/api/auth/me').then((r) => r.data),
};

export const jobsApi = {
  listOpen: () => api.get('/api/jobs').then((r) => r.data),
  get: (id) => api.get(`/api/jobs/${id}`).then((r) => r.data),
  listByEmployer: (employerId) => api.get(`/api/jobs/employer/${employerId}`).then((r) => r.data),
  create: (data) => api.post('/api/jobs', data).then((r) => r.data),
  update: (id, data) => api.put(`/api/jobs/${id}`, data).then((r) => r.data),
  close: (id) => api.patch(`/api/jobs/${id}/close`),
  remove: (id) => api.delete(`/api/jobs/${id}`),
};

export const applicationsApi = {
  apply: (data) => api.post('/api/applications', data).then((r) => r.data),
  mine: () => api.get('/api/applications/my').then((r) => r.data),
  forJob: (jobId) => api.get(`/api/applications/job/${jobId}`).then((r) => r.data),
  updateStatus: (id, status) => api.put(`/api/applications/${id}/status`, { status }).then((r) => r.data),
};

export const notificationsApi = {
  list: () => api.get('/api/notifications').then((r) => r.data),
  markRead: (id) => api.put(`/api/notifications/${id}/read`).then((r) => r.data),
};
