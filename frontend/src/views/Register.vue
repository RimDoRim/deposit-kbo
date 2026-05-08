<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore';
import api from '../lib/axios';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const name = ref('');
const phone = ref('');
const selectedTeamId = ref('');
const teams = ref([]);
const error = ref('');
const loading = ref(false);

onMounted(async () => {
  const { data } = await api.get('/api/kbo/teams').catch(() => ({ data: [] }));
  teams.value = data;
});

async function handleRegister() {
  error.value = '';
  loading.value = true;
  try {
    await authStore.signup(email.value, password.value, name.value, phone.value);
    if (selectedTeamId.value) {
      await authStore.updateTeam(Number(selectedTeamId.value));
    }
    router.push('/dashboard');
  } catch (err) {
    error.value = err.response?.data?.message || '회원가입에 실패했습니다.';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="min-vh-100 d-flex align-items-center justify-content-center bg-light">
    <div class="card border-0 shadow-sm p-4" style="width: 100%; max-width: 440px">
      <h4 class="fw-bold mb-4 text-center">회원가입</h4>
      <form @submit.prevent="handleRegister">
        <div class="mb-3">
          <label class="form-label">이름 <span class="text-danger">*</span></label>
          <input v-model="name" type="text" class="form-control" required />
        </div>
        <div class="mb-3">
          <label class="form-label">이메일 <span class="text-danger">*</span></label>
          <input v-model="email" type="email" class="form-control" required />
        </div>
        <div class="mb-3">
          <label class="form-label">비밀번호 <span class="text-danger">*</span></label>
          <input v-model="password" type="password" class="form-control" required minlength="6" />
        </div>
        <div class="mb-3">
          <label class="form-label">전화번호</label>
          <input v-model="phone" type="tel" class="form-control" placeholder="010-0000-0000" />
        </div>
        <div class="mb-3">
          <label class="form-label">응원 팀 선택</label>
          <select v-model="selectedTeamId" class="form-select">
            <option value="">나중에 선택</option>
            <option v-for="team in teams" :key="team.id" :value="team.id">
              {{ team.name }}
            </option>
          </select>
        </div>
        <div v-if="error" class="alert alert-danger py-2 small">{{ error }}</div>
        <button type="submit" class="btn btn-primary w-100" :disabled="loading">
          {{ loading ? '가입 중...' : '회원가입 (가상머니 100만원 지급)' }}
        </button>
      </form>
      <p class="text-center mt-3 small text-muted">
        이미 계정이 있으신가요?
        <RouterLink to="/login">로그인</RouterLink>
      </p>
    </div>
  </div>
</template>
