import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('chefezy_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Redirect to login on auth failure
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem('chefezy_token');
      localStorage.removeItem('chefezy_user');
    }
    return Promise.reject(err);
  }
);

// Auth
export const loginUser = (credentials) => API.post('/auth/login', credentials);
export const registerUser = (userData) => API.post('/auth/register', userData);
export const fetchCurrentUser = () => API.get('/auth/me');

// Chefs
export const fetchNearbyChefs = (params) => API.get('/chefs/nearby', { params });
export const upsertChefProfile = (data) => API.post('/chefs/profile', data);
export const updateChefAvailability = (status) => API.patch('/chefs/availability', { status });

// Bookings
export const createBooking = (data) => API.post('/bookings', data);
export const fetchUserBookings = () => API.get('/bookings');
export const fetchChefBookings = () => API.get('/bookings/chef');
export const updateBookingStatus = (id, status, cancelReason) =>
  API.patch(`/bookings/${id}/status`, { status, cancelReason });

// Admin
export const fetchAllBookings = (status) => API.get('/bookings/admin/all', { params: { status } });
export const assignChefToBooking = (id, chefId) => API.patch(`/bookings/${id}/assign`, { chefId });
export const fetchAllUsers = (role) => API.get('/users', { params: { role } });

export default API;
