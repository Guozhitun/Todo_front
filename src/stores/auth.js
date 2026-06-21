import { reactive } from 'vue'

const TOKEN_KEY = 'todo_access_token'
const USER_KEY = 'todo_user'

function createMemoryStorage() {
  const values = new Map()
  return {
    getItem: (key) => values.get(key) || null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  }
}

const sessionStore = typeof window !== 'undefined' ? window.sessionStorage : createMemoryStorage()
const localStore = typeof window !== 'undefined' ? window.localStorage : createMemoryStorage()

function readStoredValue(key) {
  return sessionStore.getItem(key) || localStore.getItem(key)
}

function clearStoredAuth() {
  sessionStore.removeItem(TOKEN_KEY)
  sessionStore.removeItem(USER_KEY)
  localStore.removeItem(TOKEN_KEY)
  localStore.removeItem(USER_KEY)
}

function readStoredUser() {
  const rawUser = readStoredValue(USER_KEY)
  if (!rawUser) return null
  try {
    return JSON.parse(rawUser)
  } catch {
    clearStoredAuth()
    return null
  }
}

export const authState = reactive({
  token: readStoredValue(TOKEN_KEY),
  user: readStoredUser(),
})

export function setAuth(loginData, rememberMe = false) {
  clearStoredAuth()
  const storage = rememberMe ? localStore : sessionStore
  storage.setItem(TOKEN_KEY, loginData.accessToken)
  storage.setItem(USER_KEY, JSON.stringify(loginData.user))
  authState.token = loginData.accessToken
  authState.user = loginData.user
}

export function updateCurrentUser(user) {
  const storage = localStore.getItem(TOKEN_KEY) ? localStore : sessionStore
  storage.setItem(USER_KEY, JSON.stringify(user))
  authState.user = user
}

export function clearAuth() {
  clearStoredAuth()
  authState.token = null
  authState.user = null
}

export function getAccessToken() {
  return authState.token || readStoredValue(TOKEN_KEY)
}

export function isAuthenticated() {
  return Boolean(getAccessToken())
}
