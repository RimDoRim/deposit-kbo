import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '../lib/axios';

export const useAccountStore = defineStore('account', () => {
  const balance = ref(null);
  const transactions = ref([]);

  async function fetchBalance() {
    const { data } = await api.get('/api/accounts/me');
    balance.value = data.balance;
  }

  async function fetchHistory() {
    const { data } = await api.get('/api/accounts/me/history');
    transactions.value = data;
  }

  return { balance, transactions, fetchBalance, fetchHistory };
});
