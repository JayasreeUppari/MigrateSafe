// One place the UI talks to. Switches between mock and real endpoints via VITE_USE_MOCK.
import api, { USE_MOCK } from './api.js';
import { mockAuth, mockProjects, mockResources, mockDependencies, mockRisk } from './mockService.js';

const d = (p) => p.then((r) => r.data);
const rest = (path, mock) => USE_MOCK ? mock : {
  list: (projectId) => d(api.get(path, { params: projectId ? { projectId } : {} })),
  create: (data) => d(api.post(path, data)),
  update: (id, data) => d(api.put(`${path}/${id}`, data)),
  remove: (id) => d(api.delete(`${path}/${id}`)),
};

export const authService = USE_MOCK ? mockAuth : {
  login: (c) => d(api.post('/auth/login', c)),
  register: (i) => d(api.post('/auth/register', i)),
};
export const projectService = rest('/projects', mockProjects);
export const resourceService = rest('/resources', mockResources);
export const dependencyService = {
  ...rest('/dependencies', mockDependencies),
  suggest: USE_MOCK
    ? () => Promise.reject(new Error('AI suggestions need the real backend (set VITE_USE_MOCK=false)'))
    : (projectId) => d(api.post(`/projects/${projectId}/suggest-dependencies`)).then((r) => r.suggestions),
};
export const riskService = USE_MOCK ? mockRisk : {
  run: (projectId) => d(api.get(`/projects/${projectId}/risk-assessment`)),
};
