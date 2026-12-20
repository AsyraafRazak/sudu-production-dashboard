<script setup>
import { ref, watch } from 'vue';
import { Search, X, ArrowUpDown } from 'lucide-vue-next';

const props = defineProps({
  search: { type: String, default: '' },
  status: { type: String, default: 'All' },
  sortBy: { type: String, default: 'priority' },
  sortOrder: { type: String, default: 'desc' },
});

const emit = defineEmits(['update:search', 'update:status', 'update:sort']);

const STATUS_OPTIONS = ['All', 'Pending', 'In Progress', 'Completed'];
const localSearch = ref(props.search);
let debounceTimer = null;

watch(
  () => props.search,
  (val) => {
    if (val !== localSearch.value) {
      localSearch.value = val;
    }
  }
);

function handleSearchInput(event) {
  localSearch.value = event.target.value;
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    emit('update:search', localSearch.value);
  }, 250);
}

function clearSearch() {
  localSearch.value = '';
  if (debounceTimer) clearTimeout(debounceTimer);
  emit('update:search', '');
}

function handleSortChange(event) {
  const [field, order] = event.target.value.split(':');
  emit('update:sort', { sortBy: field, sortOrder: order });
}
</script>

<template>
  <section
    aria-label="Filter and sort production orders"
    class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3"
  >
    <div class="relative flex-1 max-w-md">
      <label for="order-search" class="sr-only">Search orders by product name or order ID</label>
      <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
      <input
        id="order-search"
        :value="localSearch"
        type="search"
        placeholder="Search by product name or order ID (e.g. ORD-1001)..."
        class="w-full rounded-lg border border-slate-300 pl-9 pr-8 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
        @input="handleSearchInput"
      />
      <button
        v-if="localSearch"
        type="button"
        aria-label="Clear search"
        class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
        @click="clearSearch"
      >
        <X class="w-4 h-4" aria-hidden="true" />
      </button>
    </div>

    <div class="flex flex-wrap items-center gap-2 sm:gap-3">
      <div role="group" aria-label="Filter by order status" class="inline-flex rounded-lg bg-slate-100 p-1">
        <button
          v-for="option in STATUS_OPTIONS"
          :key="option"
          type="button"
          :aria-pressed="status === option"
          class="px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer"
          :class="
            status === option
              ? 'bg-white text-indigo-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          "
          @click="emit('update:status', option)"
        >
          {{ option }}
        </button>
      </div>

      <div class="flex items-center gap-1.5">
        <ArrowUpDown class="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
        <label for="order-sort" class="sr-only">Sort orders</label>
        <select
          id="order-sort"
          :value="`${sortBy}:${sortOrder}`"
          class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          @change="handleSortChange"
        >
          <option value="priority:desc">AI Priority (Highest First)</option>
          <option value="dueDate:asc">Due Date (Soonest First)</option>
          <option value="dueDate:desc">Due Date (Latest First)</option>
          <option value="quantity:desc">Quantity (Largest Batch)</option>
          <option value="createdAt:desc">Recently Created</option>
        </select>
      </div>
    </div>
  </section>
</template>
