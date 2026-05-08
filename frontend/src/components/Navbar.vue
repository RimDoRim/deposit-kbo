<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore';
import { getTeamColor } from '../lib/teamColors';

const router = useRouter();
const authStore = useAuthStore();

const navStyle = computed(() => {
  const color = getTeamColor(authStore.user?.team?.shortName);
  return { backgroundColor: color.bg };
});

async function handleLogout() {
  await authStore.logout();
  router.push('/login');
}
</script>

<template>
  <nav class="navbar navbar-expand-lg navbar-dark" :style="navStyle">
    <div class="container">
      <RouterLink class="navbar-brand fw-bold" to="/dashboard">
        ⚾ KBO 예금
        <span v-if="authStore.user?.team" class="ms-1 opacity-75 small">
          {{ authStore.user.team.shortName }}
        </span>
      </RouterLink>
      <div class="navbar-nav ms-auto d-flex flex-row gap-3">
        <RouterLink class="nav-link" to="/dashboard">대시보드</RouterLink>
        <RouterLink class="nav-link" to="/products">상품</RouterLink>
        <RouterLink class="nav-link" to="/profile">마이페이지</RouterLink>
        <button class="btn btn-outline-light btn-sm" @click="handleLogout">로그아웃</button>
      </div>
    </div>
  </nav>
</template>
