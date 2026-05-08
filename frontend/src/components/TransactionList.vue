<script setup>
defineProps({ transactions: { type: Array, default: () => [] } });

const typeLabel = {
  DEPOSIT: '입금',
  WITHDRAWAL: '출금',
  INTEREST: '이자',
  INITIAL: '초기 지급',
};
const typeColor = {
  DEPOSIT: 'text-success',
  WITHDRAWAL: 'text-danger',
  INTEREST: 'text-primary',
  INITIAL: 'text-info',
};

function formatKRW(val) {
  return Number(val).toLocaleString('ko-KR') + '원';
}
function formatDate(d) {
  return new Date(d).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
</script>

<template>
  <div>
    <div v-if="transactions.length === 0" class="text-muted text-center py-3 small">
      거래 내역이 없습니다.
    </div>
    <ul class="list-group list-group-flush">
      <li
        v-for="tx in transactions"
        :key="tx.id"
        class="list-group-item d-flex justify-content-between align-items-center px-0"
      >
        <div>
          <span :class="`fw-semibold ${typeColor[tx.type]}`">{{ typeLabel[tx.type] }}</span>
          <span v-if="tx.memo" class="text-muted small ms-2">{{ tx.memo }}</span>
          <div class="text-muted small">{{ formatDate(tx.createdAt) }}</div>
        </div>
        <span :class="`fw-bold ${typeColor[tx.type]}`">{{ formatKRW(tx.amount) }}</span>
      </li>
    </ul>
  </div>
</template>
