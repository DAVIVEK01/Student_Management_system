import axios from 'axios'
import toast from 'react-hot-toast'

// Create axios instance
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — attach JWT
api.interceptors.request.use(config => {
  const token = localStorage.getItem('sms_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor — handle auth errors globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401 || err.response?.status === 403) {
      localStorage.removeItem('sms_token')
      localStorage.removeItem('sms_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ─── Auth ─────────────────────────────────────────────────
export const authApi = {
  login: (username, password) =>
    api.post('/auth/login', { username, password }),
  logout: () => api.post('/auth/logout'),
  verify: () => api.get('/auth/verify'),
}

// ─── Students ──────────────────────────────────────────────
export const studentsApi = {
  getAll: (params) => api.get('/students', { params }),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
}

// ─── Dashboard ─────────────────────────────────────────────
export const dashboardApi = {
  getStats: () => api.get('/dashboard'),
}

// ─── Courses ───────────────────────────────────────────────
export const coursesApi = {
  getAll: () => api.get('/courses'),
}

// ─── Error extractor ───────────────────────────────────────
export const getErrorMessage = (err) => {
  if (err.response?.data?.message) return err.response.data.message
  if (err.response?.data?.data && typeof err.response.data.data === 'object') {
    return Object.values(err.response.data.data).join(', ')
  }
  if (err.message) return err.message
  return 'An unexpected error occurred'
}

export default api
