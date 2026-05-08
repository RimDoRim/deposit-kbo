<script setup>
import { useRouter } from 'vue-router';

const props = defineProps({
  product: { type: Object, required: true },
});

const router = useRouter();

const typeLabel = { A: '승리 적립형', B: '승률 연동형', C: '연승 보너스형' };
const typeColor = { A: 'primary', B: 'success', C: 'warning' };

const descriptions = {
  A: `기본 ${props.product.baseRate}% + 승리 1회당 ${props.product.ratePerWin}% 추가. 최대 ${props.product.maxRate}%`,
  B: `만기 승률 60%↑→10%, 50~60%→6%, 40~50%→3%, 40%↓→1%`,
  C: `기본 ${props.product.baseRate}% + 3연승마다 +1%, 3연패마다 -0.5%. 최대 ${props.product.maxRate}%`,
};
</script>

<template>
  <div class="card h-100 border-0 shadow-sm">
    <div class="card-body d-flex flex-column">
      <span :class="`badge bg-${typeColor[product.type]} mb-2`">상품 {{ product.type }}</span>
      <h5 class="card-title fw-bold">{{ product.name }}</h5>
      <p class="card-text text-muted small flex-grow-1">{{ descriptions[product.type] }}</p>
      <div class="d-flex justify-content-between align-items-center mt-3">
        <span class="text-muted small">최저 {{ product.minRate }}% 보장</span>
        <button
          class="btn btn-primary btn-sm"
          @click="router.push({ path: '/subscribe', query: { productId: product.id } })"
        >
          가입하기
        </button>
      </div>
    </div>
  </div>
</template>
