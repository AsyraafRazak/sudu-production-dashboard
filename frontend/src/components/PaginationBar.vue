<script setup>
import { computed } from 'vue';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';

const props = defineProps({
  pagination: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['page-change', 'limit-change']);

const rangeText = computed(() => {
  if (props.pagination.totalItems === 0) return 'Showing 0 orders';
  const start = (props.pagination.page - 1) * props.pagination.limit + 1;
  const end = Math.min(props.pagination.page * props.pagination.limit, props.pagination.totalItems);
  return `Showing ${start}–${end} of ${props.pagination.totalItems} orders`;
});
</script>

<template>
  <nav
    aria-label="Pagination"
    class="bg-white rounded-xl border border-slate-200 px-4 py-3 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600"
  >
    <div class="flex items-center gap-3">
      <span class="font-medium text-slate-700">{{ rangeText }}</span>
      <div class="flex items-center gap-1.5">
        <label for="page-size-select" class="text-slate-500">Rows:</label>
        <select
          id="page-size-select"
          :value="pagination.limit"
          class="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700"
          @change="emit('limit-change', Number($event.target.value))"
        >
          <option :value="10">10</option>
          <option :value="20">20</option>
          <option :value="50">50</option>
        </select>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <button
        type="button"
        :disabled="!pagination.hasPrevPage"
        aria-label="Previous page"
        class="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed px-3 py-1.5 font-medium text-slate-700 transition cursor-pointer"
        @click="emit('page-change', pagination.page - 1)"
      >
        <ChevronLeft class="w-4 h-4" aria-hidden="true" />
        <span>Prev</span>
      </button>

      <span class="px-2 font-semibold text-slate-700 tabular-nums">
        Page {{ pagination.page }} of {{ pagination.totalPages }}
      </span>

      <button
        type="button"
        :disabled="!pagination.hasNextPage"
        aria-label="Next page"
        class="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed px-3 py-1.5 font-medium text-slate-700 transition cursor-pointer"
        @click="emit('page-change', pagination.page + 1)"
      >
        <span>Next</span>
        <ChevronRight class="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  </nav>
</template>
