import axios from 'axios';
import { ApiResponse } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email: string, password: string) =>
    api.post<ApiResponse>('/auth/login', { email, password }),

  devLogin: (role: string) =>
    api.post<ApiResponse>('/auth/dev-login', { role }),

  getProfile: () =>
    api.get<ApiResponse>('/auth/profile'),

  logout: () =>
    api.post<ApiResponse>('/auth/logout'),

  forgotPassword: (email: string) =>
    api.post<ApiResponse>('/auth/forgot-password', { email }),

  verifyOTP: (email: string, otp: string) =>
    api.post<ApiResponse>('/auth/verify-otp', { email, otp }),

  resetPassword: (email: string, otp: string, newPassword: string) =>
    api.post<ApiResponse>('/auth/reset-password', { email, otp, newPassword }),
};

export const customersAPI = {
  createCustomer: (customerData: any) =>
    api.post<ApiResponse>('/customers', customerData),

  getCustomer: (id: number) =>
    api.get<ApiResponse>(`/customers/${id}`),

  updateCustomer: (id: number, data: any) =>
    api.put<ApiResponse>(`/customers/${id}`, data),

  getCustomerOrders: (id: number) =>
    api.get<ApiResponse>(`/customers/${id}/orders`),

  getCustomerRepairs: (id: number) =>
    api.get<ApiResponse>(`/customers/${id}/repairs`),
};

export const productsAPI = {
  getProducts: (params?: any) =>
    api.get<ApiResponse>('/erd/products', { params }),

  getProduct: (id: number) =>
    api.get<ApiResponse>(`/erd/products/${id}`),

  getCategories: () =>
    api.get<ApiResponse>('/erd/categories'),
};


export const ordersAPI = {
  getOrders: (params?: any) =>
    api.get<ApiResponse>('/erd/orders', { params }),

  getOrder: (id: number) =>
    api.get<ApiResponse>(`/erd/orders/${id}`),

  createOrder: (orderData: any) =>
    api.post<ApiResponse>('/erd/orders', orderData),

  updateOrderStatus: (id: number, status: string) =>
    api.put<ApiResponse>(`/erd/orders/${id}/status`, { status }),

  cancelOrder: (id: number) =>
    api.put<ApiResponse>(`/erd/orders/${id}/cancel`),
};

export const reviewsAPI = {
  getProductReviews: (productId: number) =>
    api.get<ApiResponse>(`/erd/products/${productId}/reviews`),
  createReview: (data: any) =>
    api.post<ApiResponse>('/erd/reviews', data),
};

export const repairsAPI = {
  getRepairs: (params?: any) =>
    api.get<ApiResponse>('/erd/repairs', { params }),

  getRepair: (id: number) =>
    api.get<ApiResponse>(`/repairorders/${id}`),

  createRepair: (repairData: any) =>
    api.post<ApiResponse>('/erd/repairs', repairData),
};

export const appointmentsAPI = {
  createAppointment: (data: any) =>
    api.post<ApiResponse>('/erd/appointments', data),
  getAppointments: () =>
    api.get<ApiResponse>('/erd/appointments'),
};

export default api;
