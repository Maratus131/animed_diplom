import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios'
import { StatusCodes } from 'http-status-codes'
import {
  dropAuthData,
  getRefreshToken,
  getToken,
  saveRefreshToken,
  saveToken,
} from './token'

type RefreshResponse = {
  access_token: string
  refresh_token?: string
}

type RetryConfig = InternalAxiosRequestConfig & {
  _retry?: boolean
}

const API_URL = 'http://localhost:8080'
const REFRESH_URL = '/auth/refresh'

const isPublicAuthRoute = (url?: string) =>
  url?.includes('/auth/login') ||
  url?.includes('/auth/refresh') ||
  url?.includes('/clients/register')

export const createAPI = (): AxiosInstance => {
  const api = axios.create({
    baseURL: API_URL,
    timeout: 5000,
  })

  api.interceptors.request.use((config) => {
    const token = getToken()

    if (token && !isPublicAuthRoute(config.url)) {
      config.headers = config.headers ?? {}
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  })

  api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as RetryConfig | undefined

      if (!originalRequest) {
        return Promise.reject(error)
      }

      const isUnauthorized = error.response?.status === StatusCodes.UNAUTHORIZED
      const shouldSkipRefresh =
        isPublicAuthRoute(originalRequest.url) || originalRequest._retry

      if (isUnauthorized && !shouldSkipRefresh) {
        const refreshToken = getRefreshToken()

        if (!refreshToken) {
          dropAuthData()
          return Promise.reject(error)
        }

        originalRequest._retry = true

        try {
          const { data } = await axios.post<RefreshResponse>(
            `${API_URL}${REFRESH_URL}`,
            { refresh_token: refreshToken },
          )

          saveToken(data.access_token)

          if (data.refresh_token) {
            saveRefreshToken(data.refresh_token)
          }

          originalRequest.headers = originalRequest.headers ?? {}
          originalRequest.headers.Authorization = `Bearer ${data.access_token}`

          return api(originalRequest)
        } catch (refreshError) {
          dropAuthData()
          return Promise.reject(refreshError)
        }
      }

      const errorData = error.response?.data as { message?: string; detail?: string } | undefined

      return Promise.reject(
        new Error(
          errorData?.message || errorData?.detail || 'Ошибка запроса',
        ),
      )
    },
  )

  return api
}

export const api = createAPI()
