const API_URL = '/api';

const getToken = () => localStorage.getItem('token');

const headers = () => ({
  'Content-Type': 'application/json',
  Authorization: getToken() ? `Bearer ${getToken()}` : '',
});

// Auth API
export const authAPI = {
  login: async (username, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  register: async (username, password, email) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, email }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  getMe: async () => {
    const res = await fetch(`${API_URL}/auth/me`, { headers: headers() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },
};

// Books API
export const booksAPI = {
  getAll: async (search = '', category_id = '') => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category_id) params.append('category_id', category_id);
    const res = await fetch(`${API_URL}/books?${params}`, { headers: headers() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  getById: async (id) => {
    const res = await fetch(`${API_URL}/books/${id}`, { headers: headers() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  create: async (book) => {
    const res = await fetch(`${API_URL}/books`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify(book),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  update: async (id, book) => {
    const res = await fetch(`${API_URL}/books/${id}`, {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify(book),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  delete: async (id) => {
    const res = await fetch(`${API_URL}/books/${id}`, {
      method: 'DELETE',
      headers: headers(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },
};

// Categories API
export const categoriesAPI = {
  getAll: async () => {
    const res = await fetch(`${API_URL}/categories`, { headers: headers() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  create: async (category) => {
    const res = await fetch(`${API_URL}/categories`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify(category),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  update: async (id, category) => {
    const res = await fetch(`${API_URL}/categories/${id}`, {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify(category),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  delete: async (id) => {
    const res = await fetch(`${API_URL}/categories/${id}`, {
      method: 'DELETE',
      headers: headers(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },
};

// Borrows API
export const borrowsAPI = {
  getAll: async (status = '', user_id = '') => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (user_id) params.append('user_id', user_id);
    const res = await fetch(`${API_URL}/borrows?${params}`, { headers: headers() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  borrow: async (book_id, duration_days = 14) => {
    const res = await fetch(`${API_URL}/borrows`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ book_id, duration_days }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  return: async (id) => {
    const res = await fetch(`${API_URL}/borrows/${id}/return`, {
      method: 'PUT',
      headers: headers(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  getStats: async () => {
    const res = await fetch(`${API_URL}/borrows/stats`, { headers: headers() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },
};
