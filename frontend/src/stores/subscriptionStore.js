import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '../lib/axios';

export const useSubscriptionStore = defineStore('subscription', () => {
  const products = ref([]);
  const subscriptions = ref([]);

  async function fetchProducts() {
    const { data } = await api.get('/api/products');
    products.value = data;
  }

  async function fetchProductDetail(id) {
    const { data } = await api.get(`/api/products/${id}`);
    return data;
  }

  async function fetchMySubscriptions() {
    const { data } = await api.get('/api/subscriptions/me');
    subscriptions.value = data;
  }

  async function fetchSubscriptionDetail(id) {
    const { data } = await api.get(`/api/subscriptions/${id}`);
    return data;
  }

  async function subscribe(productId, teamId, principal, termWeeks) {
    const { data } = await api.post('/api/subscriptions', {
      productId,
      teamId,
      principal,
      termWeeks,
    });
    subscriptions.value.unshift(data);
    return data;
  }

  async function cancel(id) {
    const { data } = await api.delete(`/api/subscriptions/${id}`);
    const idx = subscriptions.value.findIndex((s) => s.id === id);
    if (idx !== -1) subscriptions.value[idx].status = 'CANCELLED';
    return data;
  }

  return {
    products,
    subscriptions,
    fetchProducts,
    fetchProductDetail,
    fetchMySubscriptions,
    fetchSubscriptionDetail,
    subscribe,
    cancel,
  };
});
