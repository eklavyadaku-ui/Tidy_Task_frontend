/**
 * Centralized API client for all backend communication
 * Automatically injects JWT token from localStorage
 */

// ✅ OPTIMIZED: Use Vite environment variable for API base URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface RequestOptions extends RequestInit {
  baseURL?: string;
}

/**
 * Wrapper around fetch that handles JWT token injection and error handling
 */
async function request(
  endpoint: string,
  options: RequestOptions = {}
): Promise<any> {
  const { baseURL = API_BASE_URL, ...fetchOptions } = options;
  
  const url = `${baseURL}${endpoint}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(typeof fetchOptions.headers === 'object' ? (fetchOptions.headers as Record<string, string>) : {}),
  };

  // Inject JWT token if available
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      const error = new Error(data.message || `HTTP ${response.status}`);
      (error as any).response = { status: response.status, data };
      throw error;
    }

    return data;
  } catch (error) {
    console.error(`[API] Error calling ${endpoint}:`, error);
    throw error;
  }
}

/**
 * API client with convenience methods
 */
export const api = {
  /**
   * GET request
   */
  get: (endpoint: string, options?: RequestOptions) =>
    request(endpoint, { ...options, method: 'GET' }),

  /**
   * POST request
   */
  post: (endpoint: string, body?: any, options?: RequestOptions) =>
    request(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body),
    }),

  /**
   * PUT request
   */
  put: (endpoint: string, body?: any, options?: RequestOptions) =>
    request(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  /**
   * DELETE request
   */
  delete: (endpoint: string, options?: RequestOptions) =>
    request(endpoint, { ...options, method: 'DELETE' }),

  /**
   * PATCH request
   */
  patch: (endpoint: string, body?: any, options?: RequestOptions) =>
    request(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
};

/**
 * Authentication endpoints
 */
export const authAPI = {
  register: (email: string, password: string) =>
    api.post('/api/auth/register', { email, password }),

  login: (email: string, password: string) =>
    api.post('/api/auth/login', { email, password }),

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    console.log('[Auth] Logged out successfully');
  },
};

/**
 * Task endpoints
 */
export const taskAPI = {
  getTasks: () => api.get('/api/tasks'),

  createTask: (title: string, description?: string) =>
    api.post('/api/tasks', { title, description }),

  updateTask: (id: number, updates: any) =>
    api.put(`/api/tasks/${id}`, updates),

  deleteTask: (id: number) =>
    api.delete(`/api/tasks/${id}`),

  breakdownTask: (taskId: number) =>
    api.post('/api/tasks/breakdown', { taskId }),
};

/**
 * User endpoints
 */
export const userAPI = {
  getStats: () => api.get('/api/user/stats'),

  getProfile: () => api.get('/api/user/profile'),

  updatePreferences: (preferences: any) =>
    api.put('/api/user/preferences', preferences),
};
