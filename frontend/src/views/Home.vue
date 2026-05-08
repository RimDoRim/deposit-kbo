<script setup>
import { useRouter } from 'vue-router';
const router = useRouter();
</script>

<template>
  <div class="min-vh-100 d-flex flex-column justify-content-center align-items-center bg-light">
    <div class="text-center px-4">
      <h1 class="display-5 fw-bold text-primary mb-3">⚾ KBO 연동 예금</h1>
      <p class="lead text-muted mb-4">
        응원하는 KBO 팀의 성적에 따라 이자가 달라지는<br />
        특별한 단기 예금 서비스입니다.
      </p>
      <div class="d-flex gap-3 justify-content-center">
        <button class="btn btn-primary btn-lg" @click="router.push('/login')">시작하기</button>
      </div>
    </div>
  </div>
</template>
