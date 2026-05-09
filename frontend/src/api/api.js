import axios from 'axios'

const BASE_URL = 'http://localhost:8000'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach auth token on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('eventrix_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth
export const signup = (data) => api.post('/auth/signup', data)
export const login  = (data) => api.post('/auth/login', data)
export const getMe  = ()     => api.get('/auth/me')

// Events
export const getEvents    = ()       => api.get('/events/')
export const getEvent     = (slug)   => api.get(`/events/${slug}`)

// Plans
export const generatePlan = (data)   => api.post('/plans/generate', data)
export const savePlan     = (data)   => api.post('/plans/save', data)
export const getMyPlans   = ()       => api.get('/plans/my')
export const getPlan      = (id)     => api.get(`/plans/${id}`)
export const deletePlan   = (id)     => api.delete(`/plans/${id}`)

// PDF
export const generatePDF  = (plan, meta) =>
  api.post('/pdf/generate', { plan, meta }, { responseType: 'blob' })

export const downloadSavedPDF = (planId) =>
  api.get(`/pdf/saved/${planId}`, { responseType: 'blob' })

export default api
