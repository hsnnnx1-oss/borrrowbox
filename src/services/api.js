const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, { token, ...options } = {}) {
  if (!API_BASE_URL) {
    throw new ApiError('The BorrowBox service is not connected yet. Please try again later.');
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError('Unable to reach BorrowBox right now. Check your connection and try again.');
  }

  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(payload?.message || 'Something went wrong. Please try again.', response.status);
  }
  return payload;
}

const queryString = (params) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') query.set(key, value);
  });
  const serialized = query.toString();
  return serialized ? `?${serialized}` : '';
};

export const api = {
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (details) => request('/auth/register', { method: 'POST', body: JSON.stringify(details) }),
  me: (token) => request('/auth/me', { token }),
  items: (token, filters) => request(`/items${queryString(filters)}`, { token }),
  item: (token, id) => request(`/items/${encodeURIComponent(id)}`, { token }),
  createItem: (token, item) => request('/items', { token, method: 'POST', body: JSON.stringify(item) }),
  updateItem: (token, id, changes) => request(`/items/${encodeURIComponent(id)}`, {
    token,
    method: 'PATCH',
    body: JSON.stringify(changes),
  }),
  deleteItem: (token, id) => request(`/items/${encodeURIComponent(id)}`, { token, method: 'DELETE' }),
  requestItem: (token, id, details) => request(`/items/${encodeURIComponent(id)}/requests`, {
    token,
    method: 'POST',
    body: JSON.stringify(details),
  }),
  saveItem: (token, id) => request(`/profile/saved-items/${encodeURIComponent(id)}`, { token, method: 'PUT' }),
  unsaveItem: (token, id) => request(`/profile/saved-items/${encodeURIComponent(id)}`, { token, method: 'DELETE' }),
  transactions: (token, filters) => request(`/transactions${queryString(filters)}`, { token }),
  profile: (token) => request('/profile', { token }),
  updateProfile: (token, details) => request('/profile', { token, method: 'PATCH', body: JSON.stringify(details) }),
  uploads: (token) => request('/profile/items', { token }),
  notifications: (token) => request('/notifications', { token }),
};
