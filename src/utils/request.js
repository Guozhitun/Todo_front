import axios from 'axios'
import { clearAuth, getAccessToken } from '../stores/auth.js'

const viteEnv = import.meta.env || {}
const DEFAULT_BASE_URL = viteEnv.VITE_API_BASE_URL || ''

const httpClient = axios.create({
  baseURL: DEFAULT_BASE_URL,
})

httpClient.interceptors.request.use((config) => {
  if (!config.skipAuth) {
    const accessToken = getAccessToken()
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }
  }
  delete config.skipAuth
  return config
})

httpClient.interceptors.response.use(
  (response) => {
    if (response.data?.code === 40101) redirectToLogin()
    return response
  },
  (error) => {
    if (error.response?.status === 401 || error.response?.data?.code === 40101) {
      redirectToLogin()
    }
    return Promise.reject(error)
  }
)

function redirectToLogin() {
  clearAuth()
  if (typeof window === 'undefined' || window.location.pathname === '/login') return
  const redirect = `${window.location.pathname}${window.location.search}`
  window.location.assign(`/login?redirect=${encodeURIComponent(redirect)}`)
}

export class RequestError extends Error {
  constructor(message, code, data) {
    super(message)
    this.name = 'RequestError'
    this.code = code
    this.data = data
  }
}

export async function request(url, options = {}) {
  const {
    baseURL = DEFAULT_BASE_URL,
    body,
    headers = {},
    method = 'GET',
    skipAuth = false,
    ...restOptions
  } = options

  try {
    const response = await httpClient.request({
      baseURL,
      url,
      method,
      data: body,
      skipAuth,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      ...restOptions,
    })

    const payload = response.data
    if (payload?.code !== 200) {
      throw new RequestError(payload?.message || '请求失败', payload?.code, payload?.data)
    }
    return payload.data
  } catch (error) {
    if (error instanceof RequestError) throw error

    if (axios.isAxiosError(error)) {
      const responsePayload = error.response?.data
      throw new RequestError(
        responsePayload?.message || error.message || '网络请求失败',
        responsePayload?.code || error.response?.status || error.code || 0,
        responsePayload?.data || null
      )
    }
    throw error
  }
}
