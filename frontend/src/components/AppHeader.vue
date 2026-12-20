<script setup>
import { Factory, Plus, LogOut, UserCircle2 } from 'lucide-vue-next';

defineProps({
  user: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['open-create', 'logout']);
</script>

<template>
  <header class="bg-white border-b border-slate-200 sticky top-0 z-20">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
      <div class="flex items-center gap-3 min-w-0">
        <div class="flex items-center justify-center w-9 h-9 rounded-xl bg-indigo-600 text-white shrink-0 shadow-sm">
          <Factory class="w-5 h-5" aria-hidden="true" />
        </div>
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <h1 class="text-base sm:text-lg font-bold text-slate-900 truncate">
              SuDu Production Control
            </h1>
            <span class="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
              AI Priority Engine
            </span>
          </div>
          <p class="text-xs text-slate-500 truncate hidden sm:block">
            {{ user.plant || 'Smart Manufacturing Floor' }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-semibold px-3.5 py-2 shadow-sm transition cursor-pointer"
          @click="emit('open-create')"
        >
          <Plus class="w-4 h-4" aria-hidden="true" />
          <span>New Order</span>
        </button>

        <div class="hidden md:flex items-center gap-2 pl-3 border-l border-slate-200">
          <UserCircle2 class="w-5 h-5 text-slate-400" aria-hidden="true" />
          <div class="leading-tight">
            <p class="text-xs font-semibold text-slate-800">{{ user.name }}</p>
            <p class="text-[11px] text-slate-500">{{ user.role }}</p>
          </div>
        </div>

        <button
          type="button"
          aria-label="Sign out"
          title="Sign out"
          class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-slate-900 text-sm font-medium px-2.5 py-2 transition cursor-pointer"
          @click="emit('logout')"
        >
          <LogOut class="w-4 h-4" aria-hidden="true" />
          <span class="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </div>
  </header>
</template>
