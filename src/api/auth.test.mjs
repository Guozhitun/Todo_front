import test from 'node:test'
import assert from 'node:assert/strict'

import { fetchCurrentUser, login, logout, register } from './auth.js'
import { clearAuth, setAuth } from '../stores/auth.js'

function okAdapter(calls, data = true) {
  return async (config) => {
    calls.push(config)
    return {
      config,
      status: 200,
      statusText: 'OK',
      headers: {},
      data: { code: 200, message: 'success', data },
    }
  }
}

test('auth api maps register and login endpoints', async () => {
  const calls = []
  const options = { adapter: okAdapter(calls) }

  await register({ username: 'guozhi_01', nickname: 'Guozhi', password: 'Todo123456' }, options)
  await login({ username: 'guozhi_01', password: 'Todo123456', rememberMe: false }, options)

  assert.equal(calls[0].url, '/api/auth/register')
  assert.equal(calls[0].method, 'post')
  assert.equal(calls[1].url, '/api/auth/login')
  assert.equal(calls[1].method, 'post')
  assert.equal(calls[0].headers.get('Authorization'), undefined)
  assert.equal(calls[1].headers.get('Authorization'), undefined)
})

test('authenticated api automatically carries bearer token', async () => {
  const calls = []
  const options = { adapter: okAdapter(calls, { id: '1001', username: 'guozhi_01' }) }
  setAuth({ accessToken: 'test-token', user: { id: '1001', username: 'guozhi_01' } })

  await fetchCurrentUser(options)
  await logout(options)

  assert.equal(calls[0].headers.get('Authorization'), 'Bearer test-token')
  assert.equal(calls[1].headers.get('Authorization'), 'Bearer test-token')
  clearAuth()
})
