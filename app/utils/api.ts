import axios from 'axios';

const BASE_URL = 'http://localhost:3001';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

  api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

export function registerUser(data: { username: string; email: string; password: string }) {
  return api.post('/users/register', data);
}

export function loginUser(data: { email: string; password: string }) {
  return api.post('/users/login', data);
}

export function getProfile() {
  return api.get('/users/profile');
}

export function updateProfile(data: { email?: string; password?: string }) {
  return api.put('/users/profile', data);
}

export function getProducts() {
  return api.get('/products');
}

// 从前端本地 catalog 暴露的接口（用于后台同步）
export function getFrontCatalog() {
  return fetch('/api/front-products').then(r => r.json());
}

export function getProduct(id: number) {
  return api.get(`/products/${id}`);
}

export function createProduct(data: any) {
  return api.post('/products', data);
}

export function updateProduct(id: number, data: any) {
  return api.put(`/products/${id}`, data);
}

export function deleteProduct(id: number) {
  return api.delete(`/products/${id}`);
}

export function createOrder(data: { items: { product_id: number; quantity: number }[] }) {
  return api.post('/orders', data);
}

export function getOrders() {
  return api.get('/orders');
}

export function getOrder(id: number) {
  return api.get(`/orders/${id}`);
} 