<script setup>
import { ClipboardList, Clock, Cog, CheckCircle2, Flame } from 'lucide-vue-next';

defineProps({
  summary: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <section aria-label="Production order metrics" class="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
    <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
      <div class="flex items-center justify-between text-slate-500 text-xs font-medium">
        <span>Total Orders</span>
        <ClipboardList class="w-4 h-4 text-slate-400" aria-hidden="true" />
      </div>
      <p class="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{{ summary.total }}</p>
    </div>

    <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
      <div class="flex items-center justify-between text-slate-500 text-xs font-medium">
        <span>Pending</span>
        <Clock class="w-4 h-4 text-amber-500" aria-hidden="true" />
      </div>
      <p class="mt-2 text-2xl font-bold text-amber-700 tabular-nums">{{ summary.pending }}</p>
    </div>

    <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
      <div class="flex items-center justify-between text-slate-500 text-xs font-medium">
        <span>In Progress</span>
        <Cog class="w-4 h-4 text-blue-500" aria-hidden="true" />
      </div>
      <p class="mt-2 text-2xl font-bold text-blue-700 tabular-nums">{{ summary.inProgress }}</p>
    </div>

    <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
      <div class="flex items-center justify-between text-slate-500 text-xs font-medium">
        <span>Completed</span>
        <CheckCircle2 class="w-4 h-4 text-emerald-500" aria-hidden="true" />
      </div>
      <p class="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">{{ summary.completed }}</p>
    </div>

    <div class="col-span-2 lg:col-span-1 bg-rose-50/70 rounded-xl border border-rose-200 p-4 shadow-xs">
      <div class="flex items-center justify-between text-rose-700 text-xs font-semibold">
        <span>Critical AI Priority</span>
        <Flame class="w-4 h-4 text-rose-600" aria-hidden="true" />
      </div>
      <p class="mt-2 text-2xl font-bold text-rose-700 tabular-nums">{{ summary.criticalPriority }}</p>
    </div>
  </section>
</template>
