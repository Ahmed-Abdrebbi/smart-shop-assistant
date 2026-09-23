import axios from 'axios'
import { secureStorage } from './secureStorage'

const api = axios.create({ baseURL: process.env.EXPO_PUBLIC_API_URL })

let isRefreshing = false
let queue: { resolve: (token: string) => void; reject: (err: any) => void }[] = []

function processQueue(error: any, token: string | null = null) {
  queue.forEach(({ resolve, reject }) => (error ? reject(error) : resolve(token as string)))
  queue = []
}

api.interceptors.request.use(async (config) => {
  const token = await secureStorage.getItem('accessToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          queue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`
              resolve(api(originalRequest))
            },
            reject,
          })
        })
      }
      originalRequest._retry = true
      isRefreshing = true
      try {
        const refreshToken = await secureStorage.getItem('refreshToken')
        const { data } = await axios.post(`${process.env.EXPO_PUBLIC_API_URL}/api/auth/refresh`, { refreshToken })
        await secureStorage.setItem('accessToken', data.accessToken)
        await secureStorage.setItem('refreshToken', data.refreshToken)
        processQueue(null, data.accessToken)
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        await secureStorage.deleteItem('accessToken')
        await secureStorage.deleteItem('refreshToken')
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }
    return Promise.reject(error)
  }
)

export default api
