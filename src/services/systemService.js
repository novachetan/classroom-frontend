import api from './api';

/**
 * Check whether the backend is reachable.
 * GET /
 */
export const checkHealth = async () => {
  const currentBase = api.defaults.baseURL || '';
  const fallbackOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  // Strip trailing /api to reach the root health check route
  const rootBase = currentBase.replace(/\/api\/?$/, '') || fallbackOrigin;
  const response = await api.get('/', { baseURL: rootBase });
  return response.data;
};
