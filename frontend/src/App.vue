<script setup>
import { RouterView } from 'vue-router';
import Navbar from './components/Navbar.vue';
import { useAuthStore } from './stores/authStore';

const authStore = useAuthStore();
</script>

<template>
  <Navbar v-if="authStore.isLoggedIn" />
  <RouterView />
</template>
