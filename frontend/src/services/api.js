const configuredBase = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '');
// The standalone index.html can be opened straight from disk, where there is no server origin.
const localBase = window.location.protocol === 'file:' ? 'http://localhost:8081' : '';
const API_BASE = `${configuredBase || localBase}/api`;

async function request(path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(API_BASE + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach the server. Try again in a moment.');
  }

  const payload = await res.json().catch(() => null);
  if (!res.ok || !payload) {
    const error = new Error(payload?.message || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return payload.data;
}

export const fetchPortfolio = () => request('/portfolio');

export const login = (username, password) =>
  request('/auth/login', { method: 'POST', body: { username, password } });
export const verifySession = (token) => request('/auth/verify', { token });
export const logout = (token) => request('/auth/logout', { method: 'POST', token });

export const updateProfile = (token, profile) =>
  request('/admin/profile', { method: 'PUT', token, body: profile });
export const createProject = (token, project) =>
  request('/admin/projects', { method: 'POST', token, body: project });
export const deleteProject = (token, id) =>
  request(`/admin/projects/${id}`, { method: 'DELETE', token });
export const createSubProject = (token, subProject) =>
  request('/admin/subprojects', { method: 'POST', token, body: subProject });
export const deleteSubProject = (token, id) =>
  request(`/admin/subprojects/${id}`, { method: 'DELETE', token });
export const updateCertifications = (token, certifications) =>
  request('/admin/certifications', { method: 'PUT', token, body: certifications });
