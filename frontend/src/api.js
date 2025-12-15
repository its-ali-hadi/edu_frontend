import axios from 'axios'

// Vite exposes env vars prefixed with VITE_
export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000'

export const api = axios.create({
  baseURL: API_BASE,
  // Optionally set other axios defaults here
})

// Automatically include JWT from localStorage (if present) in Authorization header
api.interceptors.request.use(
  (config) => {
    try {
      // token may be stored directly under 'token' or inside a saved 'user' object
      const token = localStorage.getItem('token') || (localStorage.getItem('user') && JSON.parse(localStorage.getItem('user')).token)
      if (token) {
        config.headers = config.headers || {}
        config.headers['Authorization'] = `Bearer ${token}`
      }
    } catch (e) {
      // ignore JSON parse errors
    }
    return config
  },
  (err) => Promise.reject(err)
)

export default api
