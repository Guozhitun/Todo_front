import test from 'node:test'
import assert from 'node:assert/strict'

import { request } from '../utils/request.js'
import {
  clearCompletedTodos,
  createTodo,
  deleteTodo,
  fetchTodoStats,
  fetchTodos,
  updateTodoCompleted,
} from './todo.js'

function okAdapter(calls, data = true) {
  return async (config) => {
    calls.push(config)
    return {
      config,
      status: 200,
      statusText: 'OK',
      headers: {},
      data: {
        code: 200,
        message: 'success',
        data,
      },
    }
  }
}

test('request uses axios and unwraps unified backend response data', async () => {
  const calls = []
  const adapter = okAdapter(calls, { id: '1', title: 'write docs' })

  const data = await request('/api/todos', {
    method: 'POST',
    body: { title: 'write docs' },
    baseURL: 'http://localhost:8080',
    adapter,
  })

  assert.deepEqual(data, { id: '1', title: 'write docs' })
  assert.equal(calls[0].baseURL, 'http://localhost:8080')
  assert.equal(calls[0].url, '/api/todos')
  assert.equal(calls[0].method, 'post')
  assert.equal(calls[0].headers.get('Content-Type'), 'application/json')
  assert.deepEqual(JSON.parse(calls[0].data), { title: 'write docs' })
})

test('request defaults to same-origin api calls for deployed frontend', async () => {
  const calls = []
  const adapter = okAdapter(calls)

  await request('/api/todos', { adapter })

  assert.equal(calls[0].baseURL, '')
  assert.equal(calls[0].url, '/api/todos')
})

test('request throws backend business errors', async () => {
  const adapter = async (config) => ({
    config,
    status: 200,
    statusText: 'OK',
    headers: {},
    data: {
      code: 40001,
      message: 'Todo title cannot be empty',
      data: null,
    },
  })

  await assert.rejects(
    () => request('/api/todos', { baseURL: 'http://localhost:8080', adapter }),
    (error) => {
      assert.equal(error.code, 40001)
      assert.equal(error.message, 'Todo title cannot be empty')
      return true
    }
  )
})

test('todo api maps page operations to backend endpoints through axios', async () => {
  const calls = []
  const options = {
    baseURL: 'http://localhost:8080',
    adapter: okAdapter(calls),
  }

  await fetchTodos('ACTIVE', options)
  // ==================== TIME RANGE FEATURE START ====================
  await createTodo({
    title: 'write docs',
    startTime: '2026-06-20T09:00',
    endTime: '2026-06-20T11:30',
  }, options)
  // ===================== TIME RANGE FEATURE END =====================
  await updateTodoCompleted('1001', true, options)
  await deleteTodo('1001', options)
  await clearCompletedTodos(options)
  await fetchTodoStats(options)

  assert.equal(calls[0].url, '/api/todos?status=ACTIVE')
  assert.equal(calls[0].method, 'get')
  assert.equal(calls[1].url, '/api/todos')
  assert.equal(calls[1].method, 'post')
  // ==================== TIME RANGE FEATURE START ====================
  assert.deepEqual(JSON.parse(calls[1].data), {
    title: 'write docs',
    startTime: '2026-06-20T09:00',
    endTime: '2026-06-20T11:30',
  })
  // ===================== TIME RANGE FEATURE END =====================
  assert.equal(calls[2].url, '/api/todos/1001/completed')
  assert.equal(calls[2].method, 'patch')
  assert.equal(calls[3].url, '/api/todos/1001')
  assert.equal(calls[3].method, 'delete')
  assert.equal(calls[4].url, '/api/todos/completed')
  assert.equal(calls[4].method, 'delete')
  assert.equal(calls[5].url, '/api/todos/stats')
  assert.equal(calls[5].method, 'get')
})
