import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: () => import('../views/Home.vue') },
    { path: '/login', component: () => import('../views/Login.vue') },
    { path: '/register', component: () => import('../views/Register.vue') },
    {
      path: '/dashboard',
      component: () => import('../views/Dashboard.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/products',
      component: () => import('../views/Products.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/subscribe',
      component: () => import('../views/Subscribe.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/subscriptions/:id',
      component: () => import('../views/SubscriptionDetail.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/profile',
      component: () => import('../views/Profile.vue'),
      meta: { requiresAuth: true },
    },
  ],
});

router.beforeEach((to) => {
  const token = localStorage.getItem('accessToken');
  if (to.meta.requiresAuth && !token) return '/login';
  if ((to.path === '/login' || to.path === '/register') && token) return '/dashboard';
  if (to.path === '/' && token) return '/dashboard';
});

export default router;
