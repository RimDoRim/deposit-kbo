<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useSubscriptionStore } from '../stores/subscriptionStore';

const route = useRoute();
const router = useRouter();
const subscriptionStore = useSubscriptionStore();

const subscription = ref(null);
const loading = ref(true);
const cancelling = ref(false);
const error = ref('');

const statusLabel = { ACTIVE: '진행 중', MATURED: '만기', CANCELLED: '해지' };
const statusColor = { ACTIVE: 'success', MATURED: 'primary', CANCELLED: 'secondary' };

onMounted(async () => {
  try {
    subscription.value = await subscriptionStore.fetchSubscriptionDetail(route.params.id);
  } catch {
    error.value = '가입 내역을 불러올 수 없습니다.';
  } finally {
    loading.value = false;
  }
});

async function handleCancel() {
  if (!confirm('중도 해지 시 최저 이율(1%)이 적용됩니다. 해지하시겠습니까?')) return;
  cancelling.value = true;
  try {
    await subscriptionStore.cancel(subscription.value.id);
    router.push('/dashboard');
  } catch (err) {
    error.value = err.response?.data?.message || '해지 중 오류가 발생했습니다.';
  } finally {
    cancelling.value = false;
  }
}

function formatKRW(val) {
  return Number(val).toLocaleString('ko-KR') + '원';
}
function formatDate(d) {
  return new Date(d).toLocaleDateString('ko-KR');
}
</script>

<template>
  <div class="container py-4" style="max-width: 560px">
    <button class="btn btn-link ps-0 mb-3" @click="router.back()">← 뒤로</button>

    <div v-if="loading" class="text-center py-5 text-muted">불러오는 중...</div>
    <div v-else-if="error" class="alert alert-danger">{{ error }}</div>
    <div v-else-if="subscription">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold mb-0">{{ subscription.product.name }}</h5>
        <span :class="`badge bg-${statusColor[subscription.status]}`">
          {{ statusLabel[subscription.status] }}
        </span>
      </div>

      <div class="card border-0 shadow-sm p-4 mb-3">
        <dl class="row mb-0 small">
          <dt class="col-5 text-muted">응원 팀</dt>
          <dd class="col-7 fw-semibold">{{ subscription.team.name }}</dd>

          <dt class="col-5 text-muted">원금</dt>
          <dd class="col-7 fw-semibold">{{ formatKRW(subscription.principal) }}</dd>

          <dt class="col-5 text-muted">기간</dt>
          <dd class="col-7">{{ subscription.termWeeks }}주</dd>

          <dt class="col-5 text-muted">가입일</dt>
          <dd class="col-7">{{ formatDate(subscription.startDate) }}</dd>

          <dt class="col-5 text-muted">만기일</dt>
          <dd class="col-7">{{ formatDate(subscription.endDate) }}</dd>

          <dt class="col-5 text-muted">현재 이율</dt>
          <dd class="col-7 text-success fw-bold">
            {{ subscription.currentRate !== null ? subscription.currentRate + '%' : '-' }}
          </dd>

          <dt v-if="subscription.estimatedInterest !== null" class="col-5 text-muted">예상 이자</dt>
          <dd v-if="subscription.estimatedInterest !== null" class="col-7 text-primary fw-bold">
            {{ formatKRW(subscription.estimatedInterest) }}
          </dd>
        </dl>
      </div>

      <div v-if="subscription.status === 'ACTIVE'" class="text-end">
        <button
          class="btn btn-outline-danger btn-sm"
          :disabled="cancelling"
          @click="handleCancel"
        >
          {{ cancelling ? '처리 중...' : '중도 해지' }}
        </button>
      </div>

      <div v-if="error" class="alert alert-danger mt-3 small">{{ error }}</div>
    </div>
  </div>
</template>
