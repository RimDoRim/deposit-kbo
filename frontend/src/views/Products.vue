<script setup>
import { onMounted } from 'vue';
import { useSubscriptionStore } from '../stores/subscriptionStore';
import ProductCard from '../components/ProductCard.vue';

const subscriptionStore = useSubscriptionStore();

onMounted(() => subscriptionStore.fetchProducts());
</script>

<template>
  <div class="container py-4">
    <h5 class="fw-bold mb-4">예금 상품 선택</h5>
    <div class="row g-4">
      <div
        v-for="product in subscriptionStore.products"
        :key="product.id"
        class="col-md-4"
      >
        <ProductCard :product="product" />
      </div>
    </div>

    <div class="mt-4 p-3 bg-light rounded small text-muted">
      <strong>공통 조건</strong>: 원금 손실 없음 · 이자는 만기 시 단리 계산 · 중도 해지 시 최저 이율(1%) 적용<br />
      <strong>기간 선택지</strong>: 4주 / 8주 / 12주 / 28주
    </div>
  </div>
</template>
