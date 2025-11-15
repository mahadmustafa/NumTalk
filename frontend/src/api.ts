import axios from 'axios';
import type { Calculation, AuthResponse, User } from './types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (username: string, password: string): Promise<AuthResponse> =>
    api.post('/register', { username, password }).then(res => res.data),
  
  login: (username: string, password: string): Promise<AuthResponse> =>
    api.post('/login', { username, password }).then(res => res.data),
};

export const calculationsAPI = {
  getAll: (): Promise<Calculation[]> =>
    api.get('/calculations/tree').then(res => res.data),
  
  createStartingNumber: (startingNumber: number): Promise<Calculation> =>
    api.post('/calculations', { parentId: null, startingNumber }).then(res => res.data),
  
  createOperation: (parentId: number, operation: string, operand: number): Promise<Calculation> =>
    api.post('/calculations', { parentId, operation, operand }).then(res => res.data),
};

export const setAuthToken = (token: string) => {
  localStorage.setItem('token', token);
};

export const removeAuthToken = () => {
  localStorage.removeItem('token');
};

export const getCurrentUser = (): User | null => {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};