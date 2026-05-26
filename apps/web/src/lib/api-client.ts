import axios from "axios"
import { useAuthStore } from "@/store/auth-store"
import { unwrapApiData } from "@/lib/api-response"

export const apiClient = axios.create({
  baseURL: "/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
})

apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

apiClient.interceptors.response.use(
  (response) => {
    response.data = unwrapApiData(response)
    return response
  },
  async (error) => {
    const originalRequest = error.config
    const url: string = originalRequest?.url || ""

    const isAuthAttempt =
      url.includes("/auth/login") || url.includes("/auth/signup")

    if (
      error.response?.status === 401 &&
      !originalRequest?._retry &&
      !isAuthAttempt
    ) {
      originalRequest._retry = true
      useAuthStore.getState().logout()
      if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
        window.location.href = "/login"
      }
    }

    return Promise.reject(error)
  }
)
