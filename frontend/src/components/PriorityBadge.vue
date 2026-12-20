<script setup>
import { ref, computed } from 'vue';
import { Sparkles, ChevronDown } from 'lucide-vue-next';

const props = defineProps({
  priority: {
    type: Object,
    required: true,
  },
  orderCode: {
    type: String,
    default: '',
  },
});

const expanded = ref(false);

const badgeClasses = computed(() => {
  switch (props.priority.level) {
    case 'Critical':
      return 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100';
    case 'High':
      return 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100';
    case 'Medium':
      return 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100';
    case 'Low':
      return 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200/70';
    case 'Done':
    default:
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100';
  }
});

const barColorClass = computed(() => {
  switch (props.priority.level) {
    case 'Critical':
      return 'bg-rose-500';
    case 'High':
      return 'bg-amber-500';
    case 'Medium':
      return 'bg-sky-500';
    case 'Low':
      return 'bg-slate-400';
    default:
      return 'bg-emerald-500';
  }
});
</script>

<template>
  <div class="relative inline-block text-left">
    <button
      type="button"
      :aria-expanded="expanded"
      :aria-label="`AI priority ${priority.level}, score ${priority.score} out of 100 for ${orderCode || 'order'}. Toggle breakdown`"
      class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition cursor-pointer"
      :class="badgeClasses"
      @click="expanded = !expanded"
    >
      <Sparkles class="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>{{ priority.level }}</span>
      <span class="tabular-nums font-bold">({{ priority.score }})</span>
      <ChevronDown
        class="w-3 h-3 transition-transform"
        :class="expanded ? 'rotate-180' : ''"
        aria-hidden="true"
      />
    </button>

    <div
      v-if="expanded"
      role="region"
      :aria-label="`Priority score breakdown for ${orderCode || 'order'}`"
      class="mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg text-xs text-slate-700 z-10 sm:absolute sm:left-0"
    >
      <div class="flex items-center justify-between mb-1.5">
        <span class="font-semibold text-slate-900">AI Priority Breakdown</span>
        <span class="font-bold tabular-nums text-slate-900">{{ priority.score }}/100</span>
      </div>

      <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2.5" aria-hidden="true">
        <div class="h-full rounded-full transition-all" :class="barColorClass" :style="{ width: `${priority.score}%` }"></div>
      </div>

      <dl class="space-y-1 text-[11px]">
        <div class="flex justify-between">
          <dt class="text-slate-500">Due Date Urgency</dt>
          <dd class="font-semibold tabular-nums">{{ priority.breakdown.urgencyScore }} / 65</dd>
        </div>
        <div class="flex justify-between">
          <dt class="text-slate-500">Batch Volume Load</dt>
          <dd class="font-semibold tabular-nums">{{ priority.breakdown.volumeScore }} / 25</dd>
        </div>
        <div class="flex justify-between">
          <dt class="text-slate-500">Execution Risk</dt>
          <dd class="font-semibold tabular-nums">{{ priority.breakdown.riskScore }} / 10</dd>
        </div>
      </dl>

      <p class="mt-2 pt-2 border-t border-slate-100 text-[11px] text-slate-600 leading-relaxed">
        {{ priority.breakdown.rationale }}
      </p>
    </div>
  </div>
</template>
