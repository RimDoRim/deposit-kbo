import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import api from '../lib/axios';

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null);
  const accessToken = ref(localStorage.getItem('accessToken') || null);
  const refreshToken = ref(localStorage.getItem('refreshToken') || null);

  const isLoggedIn = computed(() => !!accessToken.value);

  async function signup(email, password, name, phone) {
    const { data } = await api.post('/api/auth/signup', { email, password, name, phone });
    _setTokens(data.accessToken, data.refreshToken);
    user.value = data.user;
  }

  async function login(email, password) {
    const { data } = await api.post('/api/auth/login', { email, password });
    _setTokens(data.accessToken, data.refreshToken);
    user.value = data.user;
  }

  async function logout() {
    try {
      await api.post('/api/auth/logout', { refreshToken: refreshToken.value });
    } catch {}
    _clearTokens();
    user.value = null;
  }

  async function fetchMe() {
    const { data } = await api.get('/api/users/me');
    user.value = data;
  }

  async function updateTeam(teamId) {
    const { data } = await api.patch('/api/users/me/team', { teamId });
    user.value = data;
  }

  function _setTokens(access, refresh) {
    accessToken.value = access;
    refreshToken.value = refresh;
    localStorage.setItem('accessToken', access);
    localStorage.setItem('refreshToken', refresh);
  }

  function _clearTokens() {
    accessToken.value = null;
    refreshToken.value = null;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  return { user, isLoggedIn, signup, login, logout, fetchMe, updateTeam };
});
