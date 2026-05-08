<script setup>
import { ref, onMounted } from 'vue';
import { useAuthStore } from '../stores/authStore';
import api from '../lib/axios';

const authStore = useAuthStore();
const teams = ref([]);
const selectedTeamId = ref(null);
const success = ref('');
const error = ref('');
const loading = ref(false);

onMounted(async () => {
  await authStore.fetchMe();
  const { data } = await api.get('/api/kbo/teams');
  teams.value = data;
  selectedTeamId.value = authStore.user?.teamId || null;
});

async function handleUpdateTeam() {
  if (!selectedTeamId.value) return;
  error.value = '';
  success.value = '';
  loading.value = true;
  try {
    await authStore.updateTeam(selectedTeamId.value);
    success.value = '응원 팀이 변경되었습니다.';
  } catch (err) {
    error.value = err.response?.data?.message || '변경에 실패했습니다.';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="container py-4" style="max-width: 480px">
    <h5 class="fw-bold mb-4">마이페이지</h5>

    <div class="card border-0 shadow-sm p-4 mb-4">
      <h6 class="fw-semibold mb-3">내 정보</h6>
      <dl class="row mb-0 small">
        <dt class="col-4 text-muted">이름</dt>
        <dd class="col-8">{{ authStore.user?.name }}</dd>
        <dt class="col-4 text-muted">이메일</dt>
        <dd class="col-8">{{ authStore.user?.email }}</dd>
        <dt class="col-4 text-muted">현재 응원 팀</dt>
        <dd class="col-8 fw-semibold text-primary">
          {{ authStore.user?.team?.name || '미선택' }}
        </dd>
      </dl>
    </div>

    <div class="card border-0 shadow-sm p-4">
      <h6 class="fw-semibold mb-3">응원 팀 변경</h6>
      <select v-model="selectedTeamId" class="form-select mb-3">
        <option :value="null" disabled>팀 선택</option>
        <option v-for="team in teams" :key="team.id" :value="team.id">
          {{ team.name }}
        </option>
      </select>
      <div v-if="success" class="alert alert-success py-2 small">{{ success }}</div>
      <div v-if="error" class="alert alert-danger py-2 small">{{ error }}</div>
      <button class="btn btn-primary w-100" :disabled="loading" @click="handleUpdateTeam">
        {{ loading ? '변경 중...' : '팀 변경 저장' }}
      </button>
    </div>
  </div>
</template>
