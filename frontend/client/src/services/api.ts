import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios'
import { StatusCodes } from 'http-status-codes'
import {
  dropAuthData,
} from './token'
import { toSnakeCaseDeep, toSnakeCaseParams } from '../utils/case'

type RetryConfig = InternalAxiosRequestConfig & {
  _retry?: boolean
}

const API_URL = 'http://localhost:8080'
const REFRESH_URL = '/auth/refresh'

const isPublicAuthRoute = (url?: string) =>
  url?.includes('/auth/login') ||
  url?.includes('/auth/refresh') ||
  url?.includes('/clients/register')

const isPublicApiRoute = (url?: string) =>
  url?.includes('/services')

export const createAPI = (): AxiosInstance => {
  const api = axios.create({
    baseURL: API_URL,
    timeout: 5000,
    withCredentials: true,
  })

  api.interceptors.request.use((config) => {
    if (config.params) {
      config.params = toSnakeCaseParams(config.params) as InternalAxiosRequestConfig['params']
    }

    if (config.data && typeof config.data === 'object' && !(config.data instanceof FormData)) {
      config.data = toSnakeCaseDeep(config.data)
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
        isPublicAuthRoute(originalRequest.url) ||
        isPublicApiRoute(originalRequest.url) ||
        originalRequest._retry

      if (isUnauthorized && !shouldSkipRefresh) {
        originalRequest._retry = true

        try {
          await axios.post(
            `${API_URL}${REFRESH_URL}`,
            {},
            { withCredentials: true },
          )

          return api(originalRequest)
        } catch (refreshError) {
          dropAuthData()
          return Promise.reject(refreshError)
        }
      }

      const errorData = error.response?.data as { message?: string; detail?: string } | undefined

      const apiError = new Error(
        errorData?.message || errorData?.detail || 'Ошибка запроса',
      ) as Error & { status?: number }
      apiError.status = error.response?.status

      return Promise.reject(apiError)
    },
  )

  return api
}

export const api = createAPI()

