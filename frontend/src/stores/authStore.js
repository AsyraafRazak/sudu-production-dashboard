import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { apiRequest, setApiAuthToken, setUnauthorizedHandler } from '../api/client';

const TOKEN_STORAGE_KEY = 'sudu_auth_token';
const USER_STORAGE_KEY = 'sudu_auth_user';

export const DEMO_CREDENTIALS = {
  email: 'ops@sudu.ai',
  password: 'SuDuDemo2026!',
};

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const user = ref(readStoredUser());
  const loading = ref(false);
  const error = ref('');

  if (token.value) {
    setApiAuthToken(token.value);
  }

  function readStoredUser() {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  const isAuthenticated = computed(() => Boolean(token.value && user.value));

  function persistSession(newToken, newUser) {
    token.value = newToken;
    user.value = newUser;
    setApiAuthToken(newToken);
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
  }

  function clearSession() {
    token.value = '';
    user.value = null;
    setApiAuthToken(null);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  }

  setUnauthorizedHandler(() => {
    clearSession();
  });

  async function login(email, password) {
    loading.value = true;
    error.value = '';
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
        skipAuthReset: true,
      });
      persistSession(data.token, data.user);
      return true;
    } catch (err) {
      error.value = err.message || 'Unable to sign in.';
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function demoLogin() {
    return login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);
  }

  async function verifySession() {
    if (!token.value) return false;
    try {
      const data = await apiRequest('/auth/me');
      user.value = data.user;
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
      return true;
    } catch {
      clearSession();
      return false;
    }
  }

  function logout() {
    clearSession();
    error.value = '';
  }

  return {
    token,
    user,
    loading,
    error,
    isAuthenticated,
    login,
    demoLogin,
    verifySession,
    logout,
  };
});
