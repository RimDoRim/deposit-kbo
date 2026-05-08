<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);

async function handleLogin() {
  error.value = '';
  loading.value = true;
  try {
    await authStore.login(email.value, password.value);
    router.push('/dashboard');
  } catch (err) {
    error.value = err.response?.data?.message || '로그인에 실패했습니다.';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="min-vh-100 d-flex align-items-center justify-content-center bg-light">
    <div class="card border-0 shadow-sm p-4" style="width: 100%; max-width: 400px">
      <h4 class="fw-bold mb-4 text-center">로그인</h4>
      <form @submit.prevent="handleLogin">
        <div class="mb-3">
          <label class="form-label">이메일</label>
          <input v-model="email" type="email" class="form-control" required />
        </div>
        <div class="mb-3">
          <label class="form-label">비밀번호</label>
          <input v-model="password" type="password" class="form-control" required />
        </div>
        <div v-if="error" class="alert alert-danger py-2 small">{{ error }}</div>
        <button type="submit" class="btn btn-primary w-100" :disabled="loading">
          {{ loading ? '로그인 중...' : '로그인' }}
        </button>
      </form>
      <p class="text-center mt-3 small text-muted">
        계정이 없으신가요?
        <RouterLink to="/register">회원가입</RouterLink>
      </p>
    </div>
  </div>
</template>
