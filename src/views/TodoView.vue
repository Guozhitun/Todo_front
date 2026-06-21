<script>
// 从 api/todo.js 模块中导入与后端交互的 API 函数
import {
  clearCompletedTodos,   // 清除所有已完成 todo 的接口
  createTodo,            // 创建新 todo 的接口
  deleteTodo,            // 根据 id 删除 todo 的接口
  fetchTodoStats,        // 获取 todo 统计信息（总数/待完成/已完成）的接口
  fetchTodos,            // 根据筛选条件获取 todo 列表的接口
  updateTodoCompleted,   // 更新 todo 完成状态的接口
} from '../api/todo.js'
import { fetchCurrentUser, logout } from '../api/auth.js'
import { authState, clearAuth, updateCurrentUser } from '../stores/auth.js'

// ==================== TIME RANGE FEATURE START ====================
import { Clock3, LogOut, UserRound } from 'lucide-vue-next'
import {
  buildTodoCreatePayload,
  formatTodoTimeRange,
} from '../utils/timeRange.js'
// ===================== TIME RANGE FEATURE END =====================

// 定义筛选器常量数组，用于切换 todo 列表的显示范围
const FILTERS = [
  { label: '全部', value: 'ALL' },           // 显示全部 todo
  { label: '待完成', value: 'ACTIVE' },      // 只显示未完成的 todo
  { label: '已完成', value: 'COMPLETED' },   // 只显示已完成的 todo
]

// 默认导出 Vue 组件选项对象
export default {
  name: 'TodoView',  // 组件名称，便于调试和递归组件

  // ==================== TIME RANGE FEATURE START ====================
  components: {
    Clock3,
    LogOut,
    UserRound,
  },
  // ===================== TIME RANGE FEATURE END =====================

  // data() 返回组件的响应式数据
  data() {
    return {
      authState,
      currentFilter: 'ALL',  // 当前选中的筛选条件，默认显示全部
      errorMessage: '',      // 错误提示信息，空字符串表示无错误
      filters: FILTERS,      // 将筛选器常量挂载到组件实例上，供模板使用
      loading: false,        // 加载状态标识，true 时禁用按钮和输入框
      newTodo: '',           // 输入框中绑定的新 todo 标题文本
      // ==================== TIME RANGE FEATURE START ====================
      hasTimeRange: false,
      startTime: '',
      endTime: '',
      // ===================== TIME RANGE FEATURE END =====================
      stats: {               // todo 统计数据对象
        total: 0,            // 总任务数
        active: 0,           // 待完成任务数
        completed: 0,        // 已完成任务数
      },
      todos: [],             // 当前显示的 todo 列表数组
    }
  },

  // 计算属性，根据当前状态动态生成文本
  computed: {
    emptyText() {
      // 如果有错误信息，优先显示错误文本
      if (this.errorMessage) {
        return this.errorMessage
      }

      // 当筛选条件为"待完成"且列表为空时
      if (this.currentFilter === 'ACTIVE') {
        return '没有待完成事项，今天很清爽。'
      }

      // 当筛选条件为"已完成"且列表为空时
      if (this.currentFilter === 'COMPLETED') {
        return '还没有完成事项，先从一个小任务开始。'
      }

      // 默认（全部）且列表为空时的提示文本
      return '还没有待办事项，写下第一件要做的事。'
    },
  },

  // 生命周期钩子：组件挂载到 DOM 后自动调用
  mounted() {
    this.loadPageData()  // 初始化时加载页面数据（todo 列表 + 统计）
  },

  // 组件方法定义
  methods: {

    // 添加新的 todo 项
    async addTodoItem() {
      const title = this.newTodo.trim()  // 去除输入文本首尾空格

      // 校验：标题不能为空
      if (!title) {
        this.errorMessage = 'Todo标题不能为空'
        return  // 提前返回，阻止后续请求
      }

      // 通过 runRequest 统一处理请求的加载状态和异常
      await this.runRequest(async () => {
        // ==================== TIME RANGE FEATURE START ====================
        const payload = buildTodoCreatePayload(
          title,
          this.hasTimeRange,
          this.startTime,
          this.endTime
        )
        await createTodo(payload)
        this.hasTimeRange = false
        this.startTime = ''
        this.endTime = ''
        // ===================== TIME RANGE FEATURE END =====================
        this.newTodo = ''              // 清空输入框
        await this.loadPageData()      // 重新加载页面数据以刷新列表
      })
    },

    // ==================== TIME RANGE FEATURE START ====================
    handleTimeRangeToggle() {
      if (!this.hasTimeRange) {
        this.startTime = ''
        this.endTime = ''
      }
    },

    formatTimeRange(todo) {
      return formatTodoTimeRange(todo.startTime, todo.endTime)
    },
    // ===================== TIME RANGE FEATURE END =====================

    // 清除所有已完成的 todo
    async clearCompletedItems() {
      await this.runRequest(async () => {
        await clearCompletedTodos()    // 调用 API 清除已完成项
        this.currentFilter = 'ALL'     // 重置筛选条件为"全部"
        await this.loadPageData()      // 重新加载页面数据
      })
    },

    // 根据 id 删除指定 todo
    async deleteTodoItem(id) {
      await this.runRequest(async () => {
        await deleteTodo(id)           // 调用 API 删除对应 todo
        await this.loadPageData()      // 重新加载页面数据
      })
    },

    // 加载页面所需数据（todo 列表 + 统计信息）
    async loadPageData() {
      await this.runRequest(async () => {
        // 并行请求：同时获取 todo 列表和统计数据，减少等待时间
        const currentUserRequest = this.authState.user
          ? Promise.resolve(this.authState.user)
          : fetchCurrentUser()
        const [todos, stats, currentUser] = await Promise.all([
          fetchTodos(this.currentFilter),  // 根据当前筛选条件获取列表
          fetchTodoStats(),                // 获取统计信息
          currentUserRequest,
        ])
        this.todos = todos  // 更新列表数据
        this.stats = stats  // 更新统计数据
        updateCurrentUser(currentUser)
      })
    },

    async logoutAccount() {
      this.loading = true
      try {
        await logout()
      } catch {
        // JWT 退出以清除客户端令牌为准，后端不可用时也允许退出。
      } finally {
        clearAuth()
        this.loading = false
        await this.$router.replace('/login')
      }
    },

    // 切换筛选条件
    async setFilter(filter) {
      this.currentFilter = filter  // 更新当前筛选条件
      await this.loadPageData()    // 按新条件重新加载数据
    },

    // 切换 todo 的完成状态
    async toggleTodoItem(todo) {
      await this.runRequest(async () => {
        // 调用 API 将完成状态取反（勾选 ↔ 取消勾选）
        await updateTodoCompleted(todo.id, !todo.completed)
        await this.loadPageData()  // 重新加载页面数据
      })
    },

    // 统一的请求包装器：处理加载状态和异常捕获
    async runRequest(task) {
      this.loading = true        // 开始加载，禁用交互元素
      this.errorMessage = ''     // 清除上一次的错误提示

      try {
        await task()             // 执行传入的异步任务
      } catch (error) {
        // 捕获异常，提取错误信息或使用默认提示
        this.errorMessage = error.message || '请求失败，请检查后端服务是否启动。'
      } finally {
        this.loading = false     // 无论成功失败，都结束加载状态
      }
    },
  },
}
</script>

<template>
  <!-- 根容器：设置全屏背景和全局字体 -->
  <div class="todo-app">
    <!-- 主面板：居中显示，白色半透明卡片 -->
    <main class="todo-panel">

      <!-- ==================== AUTH FEATURE START ==================== -->
      <div class="account-bar">
        <div class="account-user">
          <span class="account-avatar"><UserRound :size="17" aria-hidden="true" /></span>
          <span>{{ authState.user?.nickname || authState.user?.username || 'Todo 用户' }}</span>
        </div>
        <button class="logout-button" type="button" title="退出登录" :disabled="loading" @click="logoutAccount">
          <LogOut :size="17" aria-hidden="true" />
          <span>退出</span>
        </button>
      </div>
      <!-- ===================== AUTH FEATURE END ===================== -->

      <!-- 页面头部区域 -->
      <section class="todo-header">
        <p class="eyebrow">Daily Notes</p>  <!-- 顶部小标签 -->
        <h1>Todo List</h1>                   <!-- 主标题 -->
        <p class="subtitle">把零散的小事放进清单，今天就轻一点。</p>  <!-- 副标题/描述 -->
      </section>

      <!-- 新增 todo 表单区域 -->
      <section class="todo-form" aria-label="Add todo">
        <div class="todo-main-row">
          <!-- 输入框：双向绑定 newTodo，支持回车键提交 -->
          <input
            v-model="newTodo"
            class="todo-input"
            type="text"
            placeholder="写下新的待办事项"
            :disabled="loading"
            @keyup.enter="addTodoItem"
          >
          <!-- 添加按钮：点击触发 addTodoItem 方法 -->
          <button class="todo-button" type="button" :disabled="loading" @click="addTodoItem">Add</button>
        </div>

        <!-- ==================== TIME RANGE FEATURE START ==================== -->
        <div class="time-range-section">
          <label class="time-toggle">
            <input
              v-model="hasTimeRange"
              type="checkbox"
              :disabled="loading"
              @change="handleTimeRangeToggle"
            >
            <span>设置时间段</span>
          </label>

          <div v-if="hasTimeRange" class="time-range-fields">
            <label class="time-field">
              <span>开始时间</span>
              <input v-model="startTime" type="datetime-local" :disabled="loading">
            </label>
            <span class="time-separator">至</span>
            <label class="time-field">
              <span>结束时间</span>
              <input v-model="endTime" type="datetime-local" :disabled="loading">
            </label>
          </div>
        </div>
        <!-- ===================== TIME RANGE FEATURE END ===================== -->
      </section>

      <!-- 统计摘要区域：展示总任务/待完成/已完成数量 -->
      <section class="todo-summary" aria-label="Todo summary">
        <div class="summary-item">
          <span>{{ stats.total }}</span>         <!-- 总任务数 -->
          <small>总任务</small>
        </div>
        <div class="summary-item">
          <span>{{ stats.active }}</span>        <!-- 待完成任务数 -->
          <small>待完成</small>
        </div>
        <div class="summary-item">
          <span>{{ stats.completed }}</span>     <!-- 已完成任务数 -->
          <small>已完成</small>
        </div>
      </section>

      <!-- 工具栏区域：筛选按钮 + 清理已完成按钮 -->
      <section class="todo-toolbar" aria-label="Todo filters">
        <!-- 筛选按钮组：遍历 filters 数组动态渲染 -->
        <div class="filter-group">
          <button
            v-for="filter in filters"
            :key="filter.value"
            class="filter-button"
            :class="{ active: currentFilter === filter.value }"
            type="button"
            :disabled="loading"
            @click="setFilter(filter.value)"
          >
            {{ filter.label }}
          </button>
        </div>
        <!-- 清理已完成按钮：当没有已完成项时禁用 -->
        <button
          class="clear-button"
          type="button"
          :disabled="loading || stats.completed === 0"
          @click="clearCompletedItems"
        >
          清理已完成
        </button>
      </section>

      <!-- todo 列表区域 -->
      <section class="todo-list" aria-label="Todo items">
        <!-- todo 项：遍历 todos 数组动态渲染 -->
        <article v-for="todo in todos" :key="todo.id" class="item">
          <!-- 任务勾选框：点击切换 todo 的完成状态 -->
          <label class="task-check">
            <input
              type="checkbox"
              :checked="todo.completed"
              :disabled="loading"
              @change="toggleTodoItem(todo)"
            >
            <span class="checkmark"></span>
            <!-- ==================== TIME RANGE FEATURE START ==================== -->
            <span class="task-content">
              <span class="name">{{ todo.title }}</span>
              <span v-if="todo.startTime && todo.endTime" class="task-time">
                <Clock3 :size="15" :stroke-width="1.8" aria-hidden="true" />
                {{ formatTimeRange(todo) }}
              </span>
            </span>
            <!-- ===================== TIME RANGE FEATURE END ===================== -->
          </label>
          <!-- 删除按钮：点击触发 deleteTodoItem 方法 -->
          <button class="del" type="button" :disabled="loading" @click="deleteTodoItem(todo.id)">Del</button>
        </article>

        <!-- 空状态提示：当 todo 列表为空时显示 -->
        <div v-if="todos.length === 0" class="empty-state" :class="{ error: errorMessage }">
          {{ loading ? '加载中...' : emptyText }}
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.todo-app {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 64px 20px;
  color: #1f2937;
  background:
    radial-gradient(circle at top left, rgba(255, 214, 102, 0.28), transparent 32rem),
    linear-gradient(135deg, #f6f7fb 0%, #edf7f3 48%, #f9f1ff 100%);
  font-family: Inter, "Microsoft YaHei", "PingFang SC", Arial, sans-serif;
}

.todo-panel {
  width: min(920px, 100%);
  margin: 0 auto;
  padding: 42px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(255, 255, 255, 0.78);
  border-radius: 28px;
  box-shadow: 0 28px 70px rgba(31, 41, 55, 0.14);
  backdrop-filter: blur(18px);
}

.todo-header {
  text-align: center;
}

/* ==================== AUTH FEATURE START ==================== */
.account-bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-height: 36px;
  gap: 14px;
}

.account-user {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 8px;
  color: #475569;
  font-size: 13px;
  font-weight: 700;
}

.account-avatar {
  display: grid;
  width: 30px;
  height: 30px;
  color: #0f766e;
  background: #e3f5f1;
  border-radius: 50%;
  place-items: center;
}

.logout-button {
  display: flex;
  align-items: center;
  height: 34px;
  padding: 0 10px;
  gap: 6px;
  color: #64748b;
  background: transparent;
  border: 1px solid #dbe3ec;
  border-radius: 8px;
  cursor: pointer;
}

.logout-button:hover:not(:disabled) {
  color: #b42318;
  background: #fff5f4;
  border-color: #ffd5d2;
}
/* ===================== AUTH FEATURE END ===================== */

.eyebrow {
  margin: 0 0 10px;
  color: #14b8a6;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  color: #111827;
  font-size: 44px;
  line-height: 1.1;
  letter-spacing: 0;
}

.subtitle {
  max-width: 420px;
  margin: 14px auto 0;
  color: #64748b;
  font-size: 15px;
  line-height: 1.7;
}

.todo-form {
  display: grid;
  width: min(660px, 100%);
  margin: 34px auto 0;
  padding: 8px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  box-shadow: 0 14px 32px rgba(31, 41, 55, 0.08);
}

/* ==================== TIME RANGE FEATURE START ==================== */
.todo-main-row {
  display: flex;
  min-width: 0;
}

.time-range-section {
  display: grid;
  gap: 12px;
  padding: 12px 10px 8px;
  border-top: 1px solid #eef2f7;
}

.time-toggle {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  gap: 8px;
  color: #475569;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.time-toggle input {
  width: 16px;
  height: 16px;
  accent-color: #0f766e;
}

.time-range-fields {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: end;
  gap: 10px;
}

.time-field {
  display: grid;
  min-width: 0;
  gap: 6px;
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
}

.time-field input {
  width: 100%;
  min-width: 0;
  height: 42px;
  box-sizing: border-box;
  padding: 0 10px;
  color: #334155;
  background: #f8fafc;
  border: 1px solid #dbe3ee;
  border-radius: 8px;
  outline: none;
}

.time-field input:focus {
  border-color: #14b8a6;
  box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.12);
}

.time-separator {
  padding-bottom: 12px;
  color: #94a3b8;
  font-size: 12px;
}
/* ===================== TIME RANGE FEATURE END ===================== */

.todo-input {
  flex: 1;
  min-width: 0;
  height: 48px;
  padding: 0 16px;
  color: #111827;
  font-size: 15px;
  background: transparent;
  border: 0;
  outline: none;
}

.todo-input::placeholder {
  color: #94a3b8;
}

.todo-button {
  width: 92px;
  height: 48px;
  color: #ffffff;
  font-size: 15px;
  font-weight: 700;
  background: linear-gradient(135deg, #0f766e, #2563eb);
  border: 0;
  border-radius: 14px;
  box-shadow: 0 10px 22px rgba(37, 99, 235, 0.24);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.todo-button:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 14px 28px rgba(37, 99, 235, 0.3);
}

button:disabled,
input:disabled {
  cursor: not-allowed;
  opacity: 0.65;
}

.todo-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 28px;
}

.summary-item {
  display: grid;
  gap: 4px;
  padding: 16px;
  text-align: center;
  background: rgba(248, 250, 252, 0.88);
  border: 1px solid #eef2f7;
  border-radius: 18px;
}

.summary-item span {
  color: #0f766e;
  font-size: 24px;
  font-weight: 800;
  line-height: 1;
}

.summary-item small {
  color: #64748b;
  font-size: 13px;
}

.todo-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 24px;
}

.filter-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-button,
.clear-button {
  height: 38px;
  padding: 0 14px;
  color: #475569;
  font-weight: 700;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.filter-button.active {
  color: #ffffff;
  background: #0f766e;
  border-color: #0f766e;
}

.clear-button {
  color: #b91c1c;
  background: #fff1f2;
  border-color: #ffe4e6;
}

.todo-list {
  display: grid;
  gap: 16px;
  margin-top: 24px;
}

.item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 68px;
  padding: 0 18px;
  background: #ffffff;
  border: 1px solid #eef2f7;
  border-radius: 20px;
  box-shadow: 0 16px 34px rgba(15, 23, 42, 0.08);
  gap: 16px;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.item:hover {
  border-color: #c7d2fe;
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.12);
  transform: translateY(-2px);
}

.task-check {
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 0;
  cursor: pointer;
}

.task-check input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.checkmark {
  position: relative;
  flex: 0 0 22px;
  width: 22px;
  height: 22px;
  margin-right: 12px;
  border: 2px solid #cbd5e1;
  border-radius: 7px;
  transition: background 0.2s ease, border-color 0.2s ease;
}

.task-check input:checked + .checkmark {
  background: #14b8a6;
  border-color: #14b8a6;
}

.task-check input:checked + .checkmark::after {
  position: absolute;
  top: 2px;
  left: 6px;
  width: 6px;
  height: 12px;
  border: solid #ffffff;
  border-width: 0 2px 2px 0;
  content: "";
  transform: rotate(45deg);
}

.task-check input:checked ~ .task-content .name {
  color: #94a3b8;
  text-decoration: line-through;
  opacity: 0.75;
}

/* ==================== TIME RANGE FEATURE START ==================== */
.task-content {
  display: grid;
  flex: 1;
  min-width: 0;
  gap: 4px;
}

.task-time {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 6px;
  color: #0f766e;
  font-size: 13px;
  line-height: 1.4;
}

.task-time svg {
  flex: 0 0 auto;
}

.task-check input:checked ~ .task-content .task-time {
  color: #94a3b8;
  opacity: 0.7;
}
/* ===================== TIME RANGE FEATURE END ===================== */

.name {
  min-width: 0;
  overflow: hidden;
  color: #334155;
  font-size: 16px;
  font-weight: 650;
  line-height: 1.5;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.del {
  flex: 0 0 auto;
  height: 36px;
  padding: 0 14px;
  color: #b91c1c;
  font-weight: 700;
  background: #fff1f2;
  border: 0;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}

.del:hover:not(:disabled) {
  color: #ffffff;
  background: #ef4444;
}

.empty-state {
  padding: 34px 18px;
  color: #64748b;
  text-align: center;
  background: rgba(248, 250, 252, 0.9);
  border: 1px dashed #cbd5e1;
  border-radius: 20px;
}

.empty-state.error {
  color: #b91c1c;
  background: #fff1f2;
  border-color: #fecdd3;
}

@media (max-width: 640px) {
  .todo-app {
    padding: 28px 14px;
  }

  .todo-panel {
    padding: 28px 18px;
    border-radius: 22px;
  }

  h1 {
    font-size: 34px;
  }

  .todo-form {
    padding: 6px;
  }

  /* ==================== TIME RANGE FEATURE START ==================== */
  .time-range-fields {
    grid-template-columns: 1fr;
  }

  .time-separator {
    display: none;
  }
  /* ===================== TIME RANGE FEATURE END ===================== */

  .todo-button {
    width: 74px;
  }

  .todo-summary {
    grid-template-columns: 1fr;
  }

  .todo-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .filter-group,
  .clear-button {
    width: 100%;
  }

  .filter-button {
    flex: 1;
  }

  .item {
    min-height: 62px;
    padding: 0 12px;
    border-radius: 16px;
  }
}
</style>
