// 从工具层引入统一的 request 请求函数
import { request } from '../utils/request.js'

// 获取 todo 列表（支持按状态筛选）
// @param {string} status - 筛选条件：'ALL' | 'ACTIVE' | 'COMPLETED'
// @param {object} options - 可覆盖的 axios 配置项
export function fetchTodos(status = 'ALL', options = {}) {
  const query = new URLSearchParams({ status }).toString()  // 将状态参数构建为查询字符串，如 "status=ACTIVE"
  return request(`/api/todos?${query}`, {
    method: 'GET',          // GET 请求，读取资源
    ...options,             // 允许调用方传入额外配置（如 timeout、signal 等）
  })
}

// 创建新 todo
// @param {object} data - todo 数据（至少包含 title 字段）
export function createTodo(data, options = {}) {
  return request('/api/todos', {
    method: 'POST',         // POST 请求，创建新资源
    body: data,             // 请求体：todo 数据对象
    ...options,
  })
}

// 更新 todo 完成状态（勾选/取消勾选）
// @param {string|number} id - todo 的唯一标识
// @param {boolean} completed - 新的完成状态
export function updateTodoCompleted(id, completed, options = {}) {
  return request(`/api/todos/${id}/completed`, {
    method: 'PATCH',            // PATCH 请求，部分更新资源
    body: { completed },         // 请求体：仅包含要更新的完成状态字段
    ...options,
  })
}

// 删除单个 todo
// @param {string|number} id - 待删除的 todo ID
export function deleteTodo(id, options = {}) {
  return request(`/api/todos/${id}`, {
    method: 'DELETE',       // DELETE 请求，删除指定资源
    ...options,
  })
}

// 清除所有已完成的 todo（批量删除）
export function clearCompletedTodos(options = {}) {
  return request('/api/todos/completed', {
    method: 'DELETE',       // DELETE 请求，删除所有已完成项
    ...options,
  })
}

// 获取 todo 统计数据（总数、待完成数、已完成数）
export function fetchTodoStats(options = {}) {
  return request('/api/todos/stats', {
    method: 'GET',          // GET 请求，读取统计数据
    ...options,
  })
}
