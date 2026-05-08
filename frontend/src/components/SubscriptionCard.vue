<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { getTeamColor } from '../lib/teamColors';

const props = defineProps({ subscription: { type: Object, required: true } });
const router = useRouter();

const statusLabel = { ACTIVE: '진행 중', MATURED: '만기', CANCELLED: '해지' };
const statusColor = { ACTIVE: 'success', MATURED: 'primary', CANCELLED: 'secondary' };

const teamColor = computed(() => getTeamColor(props.subscription.team?.shortName));

function formatKRW(val) {
  return Number(val).toLocaleString('ko-KR') + '원';
}
function formatDate(d) {
  return new Date(d).toLocaleDateString('ko-KR');
}
</script>

<template>
  <div
    class="card border-0 shadow-sm mb-3"
    :style="{ cursor: 'pointer', borderLeft: `4px solid ${teamColor.bg} !important` }"
    @click="router.push(`/subscriptions/${subscription.id}`)"
  >
    <div class="card-body">
      <div class="d-flex justify-content-between align-items-start">
        <div>
          <span :class="`badge bg-${statusColor[subscription.status]} me-2`">
            {{ statusLabel[subscription.status] }}
          </span>
          <span class="fw-semibold">{{ subscription.product?.name }}</span>
          <span
            class="badge ms-2"
            :style="{ backgroundColor: teamColor.bg, color: teamColor.text }"
          >
            {{ subscription.team?.shortName }}
          </span>
        </div>
        <span class="fw-bold" :style="{ color: teamColor.bg }">
          {{ formatKRW(subscription.principal) }}
        </span>
      </div>
      <div class="mt-2 small text-muted">
        {{ formatDate(subscription.startDate) }} ~ {{ formatDate(subscription.endDate) }}
        ({{ subscription.termWeeks }}주)
        <span v-if="subscription.currentRate !== null" class="ms-2 fw-semibold" :style="{ color: teamColor.bg }">
          현재 {{ subscription.currentRate }}%
        </span>
      </div>
    </div>
  </div>
</template>
