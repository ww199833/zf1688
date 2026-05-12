const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || '請求失敗');
  return data;
}

export const api = {
  // Public
  getCategories: (lang) => request(lang ? `/categories?lang=${lang}` : '/categories'),
  getGoods: (cid) => request(cid ? `/goods?cid=${cid}` : '/goods'),
  getGoodsDetail: (id) => request(`/goods/${id}`),
  createOrder: (data) => request('/orders', { method: 'POST', body: JSON.stringify(data) }),

  // User auth
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  register: (name, email, password) => request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  getCurrentUser: () => request('/auth/me'),

  // Admin auth
  adminLogin: (user, pwd) => request('/admin/login', { method: 'POST', body: JSON.stringify({ user, pwd }) }),
  adminLogout: () => request('/admin/logout', { method: 'POST' }),
  adminCheck: () => request('/admin/check'),

  // Admin data
  adminGoods: () => request('/admin/goods'),
  adminAddGoods: (data) => request('/admin/goods', { method: 'POST', body: JSON.stringify(data) }),
  adminUpdateGoods: (id, data) => request(`/admin/goods/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminDeleteGoods: (id) => request(`/admin/goods/${id}`, { method: 'DELETE' }),
  adminOrders: () => request('/admin/orders'),
  adminUpdateOrder: (id, data) => request(`/admin/orders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminListCategories: () => request('/admin/categories'),
  adminAddCategory: (data) => request('/admin/categories', { method: 'POST', body: JSON.stringify(data) }),
  adminUpdateCategory: (id, data) => request(`/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminDeleteCategory: (id) => request(`/admin/categories/${id}`, { method: 'DELETE' }),

  // Page sections
  getAllSections: () => request('/sections'),
  getSection: (key) => request(`/sections/${key}`),
  adminListSections: () => request('/admin/sections'),
  adminUpdateSection: (key, data) => request(`/admin/sections/${key}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Carousel
  getCarousel: () => request('/carousel'),
  adminCarousel: () => request('/admin/carousel'),
  adminAddCarousel: (data) => request('/admin/carousel', { method: 'POST', body: JSON.stringify(data) }),
  adminUpdateCarousel: (id, data) => request(`/admin/carousel/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminDeleteCarousel: (id) => request(`/admin/carousel/${id}`, { method: 'DELETE' }),

  // Upload
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/upload', {
      credentials: 'include',
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '上傳失敗');
    return data;
  },
};
