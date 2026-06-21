<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowRight, Eye, EyeOff, ListChecks, LockKeyhole, UserRound } from 'lucide-vue-next'
import { login } from '../api/auth.js'
import { setAuth } from '../stores/auth.js'

const route = useRoute()
const router = useRouter()
const username = ref(typeof route.query.username === 'string' ? route.query.username : '')
const password = ref('')
const rememberMe = ref(false)
const agreed = ref(false)
const showPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref(route.query.registered ? '注册成功，请使用新账号登录。' : '')

async function submitLogin() {
  errorMessage.value = ''
  successMessage.value = ''
  if (!username.value.trim() || !password.value) {
    errorMessage.value = '请输入用户名和密码。'
    return
  }
  if (!agreed.value) {
    errorMessage.value = '请先阅读并同意用户协议与隐私政策。'
    return
  }

  loading.value = true
  try {
    const loginData = await login({
      username: username.value.trim(),
      password: password.value,
      rememberMe: rememberMe.value,
    })
    setAuth(loginData, rememberMe.value)
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
      ? route.query.redirect
      : '/todos'
    await router.replace(redirect)
  } catch (error) {
    errorMessage.value = error.message || '登录失败，请稍后重试。'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="auth-page">
    <section class="auth-panel" aria-labelledby="login-title">
      <header class="auth-brand">
        <div class="brand-mark"><ListChecks :size="32" aria-hidden="true" /></div>
        <h1 id="login-title">Todo Notes</h1>
        <p>记录计划，专注完成</p>
      </header>

      <form class="auth-form" @submit.prevent="submitLogin">
        <p v-if="successMessage" class="auth-success">{{ successMessage }}</p>
        <p v-if="errorMessage" class="auth-error" role="alert">{{ errorMessage }}</p>

        <label class="auth-field">
          <UserRound :size="19" aria-hidden="true" />
          <input v-model="username" autocomplete="username" placeholder="用户名" :disabled="loading">
        </label>
        <label class="auth-field">
          <LockKeyhole :size="19" aria-hidden="true" />
          <input v-model="password" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" placeholder="密码" :disabled="loading">
          <button class="password-toggle" type="button" :title="showPassword ? '隐藏密码' : '显示密码'" @click="showPassword = !showPassword">
            <EyeOff v-if="showPassword" :size="19" aria-hidden="true" />
            <Eye v-else :size="19" aria-hidden="true" />
          </button>
        </label>

        <label class="auth-options"><input v-model="rememberMe" type="checkbox"><span>7天内免登录</span></label>
        <label class="agreement">
          <input v-model="agreed" type="checkbox">
          <span>我已阅读并同意 <a href="#" @click.prevent>用户协议</a> 与 <a href="#" @click.prevent>隐私政策</a></span>
        </label>

        <button class="auth-submit" type="submit" :disabled="loading">
          <span>{{ loading ? '正在登录...' : '登录' }}</span>
          <ArrowRight v-if="!loading" :size="18" aria-hidden="true" />
        </button>
      </form>
      <p class="auth-switch">还没有账号？<RouterLink to="/register">注册账号</RouterLink></p>
    </section>
  </main>
</template>

<style scoped src="../assets/auth.css"></style>
