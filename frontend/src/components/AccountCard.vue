<script setup>
defineProps({ balance: { type: [Number, String], default: 0 } });

function formatKRW(val) {
  return Number(val).toLocaleString('ko-KR') + '원';
}
</script>

<template>
  <div class="card border-0 shadow-sm">
    <div class="card-body">
      <p class="text-muted mb-1 small">내 잔액</p>
      <h3 class="fw-bold text-primary mb-0">{{ formatKRW(balance) }}</h3>
    </div>
  </div>
</template>
