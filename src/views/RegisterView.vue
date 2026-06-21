<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight, Eye, EyeOff, ListChecks, LockKeyhole, Signature, UserRound } from 'lucide-vue-next'
import { register } from '../api/auth.js'

const router = useRouter()
const username = ref('')
const nickname = ref('')
const password = ref('')
const confirmPassword = ref('')
const agreed = ref(false)
const showPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')

async function submitRegister() {
  errorMessage.value = ''
  if (password.value !== confirmPassword.value) {
    errorMessage.value = '两次输入的密码不一致。'
    return
  }
  if (!agreed.value) {
    errorMessage.value = '请先阅读并同意用户协议与隐私政策。'
    return
  }

  loading.value = true
  try {
    await register({
      username: username.value.trim(),
      nickname: nickname.value.trim(),
      password: password.value,
    })
    await router.replace({ name: 'login', query: { registered: '1', username: username.value.trim() } })
  } catch (error) {
    errorMessage.value = error.message || '注册失败，请稍后重试。'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="auth-page">
    <section class="auth-panel" aria-labelledby="register-title">
      <header class="auth-brand">
        <div class="brand-mark"><ListChecks :size="32" aria-hidden="true" /></div>
        <h1 id="register-title">创建 Todo 账号</h1>
        <p>从今天开始，把计划逐一完成</p>
      </header>

      <form class="auth-form" @submit.prevent="submitRegister">
        <p v-if="errorMessage" class="auth-error" role="alert">{{ errorMessage }}</p>
        <label class="auth-field"><UserRound :size="19" aria-hidden="true" /><input v-model="username" autocomplete="username" placeholder="用户名（4-20位）" :disabled="loading"></label>
        <label class="auth-field"><Signature :size="19" aria-hidden="true" /><input v-model="nickname" autocomplete="nickname" placeholder="昵称" :disabled="loading"></label>
        <label class="auth-field">
          <LockKeyhole :size="19" aria-hidden="true" />
          <input v-model="password" :type="showPassword ? 'text' : 'password'" autocomplete="new-password" placeholder="密码（至少8位，包含字母和数字）" :disabled="loading">
          <button class="password-toggle" type="button" :title="showPassword ? '隐藏密码' : '显示密码'" @click="showPassword = !showPassword">
            <EyeOff v-if="showPassword" :size="19" aria-hidden="true" /><Eye v-else :size="19" aria-hidden="true" />
          </button>
        </label>
        <label class="auth-field"><LockKeyhole :size="19" aria-hidden="true" /><input v-model="confirmPassword" :type="showPassword ? 'text' : 'password'" autocomplete="new-password" placeholder="确认密码" :disabled="loading"></label>
        <label class="agreement">
          <input v-model="agreed" type="checkbox">
          <span>我已阅读并同意 <a href="#" @click.prevent>用户协议</a> 与 <a href="#" @click.prevent>隐私政策</a></span>
        </label>
        <button class="auth-submit" type="submit" :disabled="loading">
          <span>{{ loading ? '正在创建...' : '创建账号' }}</span><ArrowRight v-if="!loading" :size="18" aria-hidden="true" />
        </button>
      </form>
      <p class="auth-switch">已有账号？<RouterLink to="/login">返回登录</RouterLink></p>
    </section>
  </main>
</template>

<style scoped src="../assets/auth.css"></style>
