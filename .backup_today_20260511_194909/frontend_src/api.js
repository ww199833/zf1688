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
  // Member auth
  register: (name, email, password) => request('/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  login: (email, password) => request('/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => request('/logout', { method: 'POST' }),
  getCurrentUser: () => request('/me'),

  // Public
  getCategories: () => request('/categories'),
  getGoods: (cid, categorySlug) => {
    if (categorySlug) return request(`/goods?category=${categorySlug}`);
    if (cid) return request(`/goods?cid=${cid}`);
    return request('/goods');
  },
  getGoodsDetail: (id) => request(`/goods/${id}`),
  createOrder: (data) => request('/orders', { method: 'POST', body: JSON.stringify(data) }),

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

  // Banner
  getBanner: () => request('/banner'),
  adminGetBanner: () => request('/admin/banner'),
  adminUpdateBanner: (data) => request('/admin/banner', { method: 'PUT', body: JSON.stringify(data) }),

  // Scrollbar
  getScrollbar: () => request('/scrollbar'),
  adminGetScrollbar: () => request('/admin/scrollbar'),
  adminUpdateScrollbar: (data) => request('/admin/scrollbar', { method: 'PUT', body: JSON.stringify(data) }),

  // Home Ticker
  getHomeTicker: () => request('/home-ticker'),
  adminGetHomeTicker: () => request('/admin/home-ticker'),
  adminUpdateHomeTicker: (data) => request('/admin/home-ticker', { method: 'PUT', body: JSON.stringify(data) }),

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
