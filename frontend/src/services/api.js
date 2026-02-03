/**
 * API Service
 * Centralized API calls with axios
 */

import axios from 'axios';

// Create axios instance
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor - Add auth token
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

// Response interceptor - Handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            // Redirect to login if not already there
            if (!window.location.pathname.includes('/login')) {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// ============ Auth API ============
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getProfile: () => api.get('/auth/profile'),
    updateProfile: (data) => api.put('/auth/profile', data),
    changePassword: (data) => api.put('/auth/password', data),
};

// ============ Admin API ============
export const adminAPI = {
    login: (data) => api.post('/admin/login', data),
    getDashboard: () => api.get('/admin/dashboard'),
    getUsers: (params) => api.get('/admin/users', { params }),
    getUserById: (id) => api.get(`/admin/users/${id}`),
    updateUserSubscription: (id, data) => api.put(`/admin/users/${id}/subscription`, data),
    getPurchases: (params) => api.get('/admin/purchases', { params }),
    getComics: (params) => api.get('/admin/comics', { params }),
    createComic: (data) => {
        const formData = new FormData();
        Object.keys(data).forEach(key => {
            formData.append(key, data[key]);
        });
        return api.post('/admin/comics', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
    uploadPages: (id, files) => {
        const formData = new FormData();
        files.forEach(file => {
            formData.append('pages', file);
        });
        return api.post(`/admin/comics/${id}/pages`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
    updateComic: (id, data) => api.put(`/admin/comics/${id}`, data),
    deleteComic: (id) => api.delete(`/admin/comics/${id}`),
};

// ============ Comics API ============
export const comicsAPI = {
    getAll: (params) => api.get('/comics', { params }),
    getById: (id) => api.get(`/comics/${id}`),
    read: (id) => api.get(`/comics/${id}/read`),
};

// ============ Payment API ============
export const paymentAPI = {
    createRentOrder: (comicId) => api.post(`/payment/rent/${comicId}`),
    createSubscriptionOrder: () => api.post('/payment/subscribe'),
    verifyPayment: (data) => api.post('/payment/verify', data),
    getHistory: () => api.get('/payment/history'),
    checkAccess: (comicId) => api.get(`/payment/access/${comicId}`),
};

export default api;
