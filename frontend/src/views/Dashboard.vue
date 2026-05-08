<script setup>
import { computed, onMounted } from 'vue';
import { useAuthStore } from '../stores/authStore';
import { useAccountStore } from '../stores/accountStore';
import { useSubscriptionStore } from '../stores/subscriptionStore';
import AccountCard from '../components/AccountCard.vue';
import SubscriptionCard from '../components/SubscriptionCard.vue';
import TransactionList from '../components/TransactionList.vue';
import { getTeamColor } from '../lib/teamColors';

const authStore = useAuthStore();
const accountStore = useAccountStore();
const subscriptionStore = useSubscriptionStore();

const teamColor = computed(() => getTeamColor(authStore.user?.team?.shortName));

onMounted(async () => {
  await Promise.all([
    authStore.fetchMe(),
    accountStore.fetchBalance(),
    accountStore.fetchHistory(),
    subscriptionStore.fetchMySubscriptions(),
  ]);
});
</script>

<template>
  <div class="container py-4">
    <h5 class="fw-bold mb-4">
      안녕하세요, {{ authStore.user?.name }}님
      <span
        v-if="authStore.user?.team"
        class="badge ms-2 fs-6"
        :style="{ backgroundColor: teamColor.bg, color: teamColor.text }"
      >
        {{ authStore.user.team.shortName }}
      </span>
    </h5>

    <div class="row g-4">
      <div class="col-md-4">
        <AccountCard :balance="accountStore.balance ?? 0" />
      </div>
    </div>

    <div class="mt-5">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h6 class="fw-bold mb-0">가입 중인 예금</h6>
        <RouterLink to="/products" class="btn btn-sm btn-outline-primary">+ 새 상품 가입</RouterLink>
      </div>
      <div v-if="subscriptionStore.subscriptions.length === 0" class="text-muted small">
        가입 중인 예금이 없습니다.
      </div>
      <SubscriptionCard
        v-for="sub in subscriptionStore.subscriptions"
        :key="sub.id"
        :subscription="sub"
      />
    </div>

    <div class="mt-5">
      <h6 class="fw-bold mb-3">최근 거래 내역</h6>
      <TransactionList :transactions="accountStore.transactions.slice(0, 10)" />
    </div>
  </div>
</template>
