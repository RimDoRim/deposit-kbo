<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore';
import { useAccountStore } from '../stores/accountStore';
import { useSubscriptionStore } from '../stores/subscriptionStore';
import api from '../lib/axios';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const accountStore = useAccountStore();
const subscriptionStore = useSubscriptionStore();

const step = ref(1);
const selectedProductId = ref(Number(route.query.productId) || null);
const selectedTeamId = ref(authStore.user?.teamId || null);
const principal = ref('');
const selectedTerm = ref(8);
const teams = ref([]);
const productDetail = ref(null);
const error = ref('');
const loading = ref(false);

const TERMS = [4, 8, 12, 28];

const estimatedInterest = computed(() => {
  if (!principal.value || !productDetail.value?.estimatedRate) return null;
  const p = Number(principal.value);
  const r = productDetail.value.estimatedRate;
  const days = selectedTerm.value * 7;
  return Math.floor(p * (r / 100) * (days / 365));
});

onMounted(async () => {
  await authStore.fetchMe();
  await accountStore.fetchBalance();
  selectedTeamId.value = authStore.user?.teamId || null;
  const { data } = await api.get('/api/kbo/teams');
  teams.value = data;
  await subscriptionStore.fetchProducts();
  if (selectedProductId.value) {
    await loadProductDetail();
  }
});

async function loadProductDetail() {
  if (!selectedProductId.value) return;
  try {
    productDetail.value = await subscriptionStore.fetchProductDetail(selectedProductId.value);
  } catch {}
}

watch(selectedProductId, loadProductDetail);

async function handleSubmit() {
  error.value = '';
  if (!selectedProductId.value || !selectedTeamId.value || !principal.value || !selectedTerm.value) {
    error.value = '모든 항목을 입력해주세요.';
    return;
  }
  if (Number(principal.value) > Number(accountStore.balance)) {
    error.value = '잔액이 부족합니다.';
    return;
  }
  loading.value = true;
  try {
    const sub = await subscriptionStore.subscribe(
      selectedProductId.value,
      selectedTeamId.value,
      Number(principal.value),
      selectedTerm.value,
    );
    router.push(`/subscriptions/${sub.id}`);
  } catch (err) {
    error.value = err.response?.data?.message || '가입 중 오류가 발생했습니다.';
  } finally {
    loading.value = false;
  }
}

function formatKRW(val) {
  return Number(val).toLocaleString('ko-KR') + '원';
}
</script>

<template>
  <div class="container py-4" style="max-width: 560px">
    <h5 class="fw-bold mb-4">예금 가입</h5>

    <div class="card border-0 shadow-sm p-4">
      <form @submit.prevent="handleSubmit">
        <!-- 상품 선택 -->
        <div class="mb-3">
          <label class="form-label fw-semibold">상품 선택</label>
          <select v-model="selectedProductId" class="form-select" required>
            <option :value="null" disabled>상품을 선택하세요</option>
            <option v-for="p in subscriptionStore.products" :key="p.id" :value="p.id">
              [상품 {{ p.type }}] {{ p.name }}
            </option>
          </select>
        </div>

        <!-- 팀 선택 -->
        <div class="mb-3">
          <label class="form-label fw-semibold">응원 팀</label>
          <select v-model="selectedTeamId" class="form-select" required>
            <option :value="null" disabled>팀을 선택하세요</option>
            <option v-for="team in teams" :key="team.id" :value="team.id">
              {{ team.name }}
            </option>
          </select>
        </div>

        <!-- 기간 선택 -->
        <div class="mb-3">
          <label class="form-label fw-semibold">기간 선택</label>
          <div class="d-flex gap-2">
            <button
              v-for="term in TERMS"
              :key="term"
              type="button"
              :class="['btn btn-sm', selectedTerm === term ? 'btn-primary' : 'btn-outline-primary']"
              @click="selectedTerm = term"
            >
              {{ term }}주
            </button>
          </div>
        </div>

        <!-- 원금 입력 -->
        <div class="mb-3">
          <label class="form-label fw-semibold">원금 입력</label>
          <div class="input-group">
            <input
              v-model="principal"
              type="number"
              class="form-control"
              min="1"
              :max="accountStore.balance"
              placeholder="가입할 금액"
              required
            />
            <span class="input-group-text">원</span>
          </div>
          <div class="form-text">가용 잔액: {{ formatKRW(accountStore.balance ?? 0) }}</div>
        </div>

        <!-- 예상 이자 미리보기 -->
        <div v-if="estimatedInterest !== null" class="alert alert-info py-2 small mb-3">
          현재 팀 성적 기준 예상 이율: <strong>{{ productDetail?.estimatedRate }}%</strong><br />
          예상 이자: <strong>{{ formatKRW(estimatedInterest) }}</strong>
          (만기 수령 예상: {{ formatKRW(Number(principal) + estimatedInterest) }})
        </div>

        <div v-if="error" class="alert alert-danger py-2 small">{{ error }}</div>

        <div class="d-flex gap-2">
          <button type="button" class="btn btn-outline-secondary flex-fill" @click="router.back()">
            취소
          </button>
          <button type="submit" class="btn btn-primary flex-fill" :disabled="loading">
            {{ loading ? '처리 중...' : '가입 확인' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
