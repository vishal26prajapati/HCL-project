import axios from 'axios'

import { AUTH_STORAGE_KEY } from '../utils/constants.js'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
})

api.interceptors.request.use((config) => {
  const session = localStorage.getItem(AUTH_STORAGE_KEY)

  if (session) {
    try {
      const { token } = JSON.parse(session)

      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch {
      localStorage.removeItem(AUTH_STORAGE_KEY)
    }
  }

  return config
})

export const getErrorMessage = (error) =>
  error?.response?.data?.message || error?.message || 'Something went wrong.'

const unwrap = (response) => response.data.data

export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then(unwrap),
  register: (payload) => api.post('/auth/register', payload).then(unwrap),
}

export const userApi = {
  getProfile: () => api.get('/users/profile').then(unwrap),
  updateProfile: (payload) => api.put('/users/profile', payload).then(unwrap),
}

export const researchApi = {
  list: (params = {}) => api.get('/research', { params }).then(unwrap),
  getById: (id) => api.get(`/research/${id}`).then(unwrap),
  generate: (payload) => api.post('/research/generate', payload).then(unwrap),
  upload: (formData) =>
    api
      .post('/research/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      .then(unwrap),
  remove: (id) => api.delete(`/research/${id}`),
  exportFile: (id, format) =>
    api.get(`/research/${id}/export`, {
      params: { format },
      responseType: 'blob',
    }),
}

export const notesApi = {
  list: (params = {}) => api.get('/notes', { params }).then(unwrap),
  create: (payload) => api.post('/notes', payload).then(unwrap),
  update: (id, payload) => api.put(`/notes/${id}`, payload).then(unwrap),
  remove: (id) => api.delete(`/notes/${id}`),
}
