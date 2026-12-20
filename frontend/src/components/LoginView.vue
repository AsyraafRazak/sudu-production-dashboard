<script setup>
import { ref } from 'vue';
import { Factory, Lock, Mail, Sparkles, ArrowRight, ShieldCheck } from 'lucide-vue-next';
import { useAuthStore, DEMO_CREDENTIALS } from '../stores/authStore';

const authStore = useAuthStore();

const email = ref(DEMO_CREDENTIALS.email);
const password = ref(DEMO_CREDENTIALS.password);

async function handleSubmit() {
  await authStore.login(email.value, password.value);
}

async function handleDemoLogin() {
  email.value = DEMO_CREDENTIALS.email;
  password.value = DEMO_CREDENTIALS.password;
  await authStore.demoLogin();
}
</script>

<template>
  <main class="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center p-4">
    <div class="w-full max-w-md">
      <div class="text-center mb-6">
        <div class="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 mb-3">
          <Factory class="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 class="text-2xl font-bold tracking-tight text-white">
          SuDu AI Operations Hub
        </h1>
        <p class="text-sm text-slate-300 mt-1">
          AI-Prioritized Production Order Dashboard
        </p>
      </div>

      <section
        class="bg-white rounded-2xl shadow-2xl border border-slate-200/80 p-6 sm:p-8"
        aria-labelledby="login-heading"
      >
        <div class="flex items-center justify-between mb-5">
          <h2 id="login-heading" class="text-lg font-semibold text-slate-900">
            Operator Sign In
          </h2>
          <span class="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
            <ShieldCheck class="w-3.5 h-3.5" aria-hidden="true" />
            JWT Secured
          </span>
        </div>

        <button
          type="button"
          :disabled="authStore.loading"
          class="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-60 text-white font-semibold py-3 px-4 text-sm shadow-sm transition cursor-pointer"
          @click="handleDemoLogin"
        >
          <Sparkles class="w-4 h-4" aria-hidden="true" />
          <span>{{ authStore.loading ? 'Signing in...' : '1-Click Demo Login (Operations Manager)' }}</span>
          <ArrowRight class="w-4 h-4" aria-hidden="true" />
        </button>

        <div class="relative my-5" aria-hidden="true">
          <div class="absolute inset-0 flex items-center">
            <div class="w-full border-t border-slate-200"></div>
          </div>
          <div class="relative flex justify-center text-xs uppercase">
            <span class="bg-white px-2 text-slate-400 font-medium">or sign in with credentials</span>
          </div>
        </div>

        <form class="space-y-4" @submit.prevent="handleSubmit" novalidate>
          <div>
            <label for="login-email" class="block text-sm font-medium text-slate-700 mb-1">
              Work Email
            </label>
            <div class="relative">
              <Mail class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                id="login-email"
                v-model="email"
                type="email"
                autocomplete="username"
                required
                class="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                placeholder="ops@sudu.ai"
              />
            </div>
          </div>

          <div>
            <label for="login-password" class="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <div class="relative">
              <Lock class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                id="login-password"
                v-model="password"
                type="password"
                autocomplete="current-password"
                required
                class="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                placeholder="••••••••••••"
              />
            </div>
          </div>

          <p
            v-if="authStore.error"
            role="alert"
            aria-live="assertive"
            class="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2"
          >
            {{ authStore.error }}
          </p>

          <button
            type="submit"
            :disabled="authStore.loading"
            class="w-full rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium py-2.5 px-4 text-sm transition cursor-pointer disabled:opacity-60"
          >
            Sign In
          </button>
        </form>

        <div class="mt-5 rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 space-y-1">
          <p class="font-semibold text-slate-700">Pre-filled Demo Account</p>
          <p>Email: <code class="font-mono text-slate-900">ops@sudu.ai</code></p>
          <p>Password: <code class="font-mono text-slate-900">SuDuDemo2026!</code></p>
        </div>
      </section>
    </div>
  </main>
</template>
