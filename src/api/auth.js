import { request } from '../utils/request.js'

export function register(data, options = {}) {
  return request('/api/auth/register', {
    method: 'POST', body: data, skipAuth: true, ...options,
  })
}

export function login(data, options = {}) {
  return request('/api/auth/login', {
    method: 'POST', body: data, skipAuth: true, ...options,
  })
}

export function fetchCurrentUser(options = {}) {
  return request('/api/auth/me', { method: 'GET', ...options })
}

export function logout(options = {}) {
  return request('/api/auth/logout', { method: 'POST', ...options })
}
