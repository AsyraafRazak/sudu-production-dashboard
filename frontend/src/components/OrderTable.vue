<script setup>
import { Play, CheckCircle2, RotateCcw, Calendar, Package, Loader2 } from 'lucide-vue-next';
import PriorityBadge from './PriorityBadge.vue';

const props = defineProps({
  orders: {
    type: Array,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  updatingIds: {
    type: Object,
    default: () => new Set(),
  },
});

const emit = defineEmits(['advance-status', 'change-status']);

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Completed'];

function isUpdating(orderId) {
  return props.updatingIds instanceof Set && props.updatingIds.has(orderId);
}

function getStatusPillClass(status) {
  switch (status) {
    case 'Pending':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'In Progress':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Completed':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

function getAdvanceButtonMeta(status) {
  if (status === 'Pending') {
    return {
      label: 'Start',
      nextStatus: 'In Progress',
      icon: Play,
      classes: 'bg-indigo-600 hover:bg-indigo-700 text-white border-transparent',
    };
  }
  if (status === 'In Progress') {
    return {
      label: 'Complete',
      nextStatus: 'Completed',
      icon: CheckCircle2,
      classes: 'bg-emerald-600 hover:bg-emerald-700 text-white border-transparent',
    };
  }
  return {
    label: 'Reopen',
    nextStatus: 'Pending',
    icon: RotateCcw,
    classes: 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300',
  };
}

function formatDueDate(dateStr, daysUntilDue, status) {
  const formatted = new Date(`${dateStr}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

  if (status === 'Completed') {
    return { formatted, subtext: 'Fulfilled', urgent: false };
  }
  if (daysUntilDue < 0) {
    return { formatted, subtext: `${Math.abs(daysUntilDue)}d overdue`, urgent: true };
  }
  if (daysUntilDue === 0) {
    return { formatted, subtext: 'Due today', urgent: true };
  }
  if (daysUntilDue <= 3) {
    return { formatted, subtext: `In ${daysUntilDue}d`, urgent: true };
  }
  return { formatted, subtext: `In ${daysUntilDue}d`, urgent: false };
}
</script>

<template>
  <section
    aria-label="Production orders list"
    class="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden"
  >
    <div v-if="loading && orders.length === 0" class="p-12 text-center text-slate-500">
      <Loader2 class="w-6 h-6 animate-spin mx-auto text-indigo-600 mb-2" aria-hidden="true" />
      <p class="text-sm font-medium">Loading production orders...</p>
    </div>

    <div v-else-if="orders.length === 0" class="p-12 text-center">
      <Package class="w-8 h-8 text-slate-300 mx-auto mb-2" aria-hidden="true" />
      <h3 class="text-sm font-semibold text-slate-800">No production orders match your filters</h3>
      <p class="text-xs text-slate-500 mt-1">
        Try clearing the search query or switching the status filter.
      </p>
    </div>

    <template v-else>
      <!-- Desktop / Tablet Table -->
      <div class="hidden md:block overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th scope="col" class="py-3 pl-5 pr-3">Order ID</th>
              <th scope="col" class="py-3 px-3">Product Name</th>
              <th scope="col" class="py-3 px-3 text-right">Quantity</th>
              <th scope="col" class="py-3 px-3">AI Priority</th>
              <th scope="col" class="py-3 px-3">Status</th>
              <th scope="col" class="py-3 px-3">Due Date</th>
              <th scope="col" class="py-3 pl-3 pr-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-sm">
            <tr
              v-for="order in orders"
              :key="order.id"
              class="hover:bg-slate-50/80 transition-colors"
            >
              <td class="py-3.5 pl-5 pr-3 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap">
                {{ order.orderCode }}
              </td>
              <td class="py-3.5 px-3 font-medium text-slate-900">
                {{ order.productName }}
              </td>
              <td class="py-3.5 px-3 text-right tabular-nums font-medium text-slate-700 whitespace-nowrap">
                {{ order.quantity.toLocaleString('en-US') }}
                <span class="text-xs text-slate-400 font-normal">units</span>
              </td>
              <td class="py-3.5 px-3 whitespace-nowrap">
                <PriorityBadge :priority="order.priority" :order-code="order.orderCode" />
              </td>
              <td class="py-3.5 px-3 whitespace-nowrap">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border"
                  :class="getStatusPillClass(order.status)"
                >
                  {{ order.status }}
                </span>
              </td>
              <td class="py-3.5 px-3 whitespace-nowrap">
                <div class="text-xs font-medium text-slate-800">
                  {{ formatDueDate(order.dueDate, order.priority.breakdown.daysUntilDue, order.status).formatted }}
                </div>
                <div
                  class="text-[11px]"
                  :class="
                    formatDueDate(order.dueDate, order.priority.breakdown.daysUntilDue, order.status).urgent
                      ? 'text-rose-600 font-semibold'
                      : 'text-slate-500'
                  "
                >
                  {{ formatDueDate(order.dueDate, order.priority.breakdown.daysUntilDue, order.status).subtext }}
                </div>
              </td>
              <td class="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                <div class="inline-flex items-center gap-2">
                  <button
                    type="button"
                    :disabled="isUpdating(order.id)"
                    :aria-label="`Advance ${order.orderCode} status to ${getAdvanceButtonMeta(order.status).nextStatus}`"
                    class="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                    :class="getAdvanceButtonMeta(order.status).classes"
                    @click="emit('advance-status', order)"
                  >
                    <Loader2 v-if="isUpdating(order.id)" class="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    <component
                      :is="getAdvanceButtonMeta(order.status).icon"
                      v-else
                      class="w-3.5 h-3.5"
                      aria-hidden="true"
                    />
                    <span>{{ getAdvanceButtonMeta(order.status).label }}</span>
                  </button>

                  <label :for="`status-select-${order.id}`" class="sr-only">
                    Change status for {{ order.orderCode }}
                  </label>
                  <select
                    :id="`status-select-${order.id}`"
                    :value="order.status"
                    :disabled="isUpdating(order.id)"
                    class="rounded-lg border border-slate-200 bg-slate-50 hover:bg-white px-2 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
                    @change="emit('change-status', { order, status: $event.target.value })"
                  >
                    <option v-for="statusOpt in STATUS_OPTIONS" :key="statusOpt" :value="statusOpt">
                      {{ statusOpt }}
                    </option>
                  </select>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Mobile Card Layout -->
      <ul class="md:hidden divide-y divide-slate-200" aria-label="Production orders">
        <li v-for="order in orders" :key="order.id" class="p-4 space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="font-mono text-xs font-semibold text-indigo-700">{{ order.orderCode }}</span>
              <h3 class="text-sm font-semibold text-slate-900 mt-0.5">{{ order.productName }}</h3>
            </div>
            <span
              class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border shrink-0"
              :class="getStatusPillClass(order.status)"
            >
              {{ order.status }}
            </span>
          </div>

          <div class="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span class="inline-flex items-center gap-1 tabular-nums">
              <Package class="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              {{ order.quantity.toLocaleString('en-US') }} units
            </span>
            <span class="inline-flex items-center gap-1">
              <Calendar class="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              {{ formatDueDate(order.dueDate, order.priority.breakdown.daysUntilDue, order.status).formatted }}
              ({{ formatDueDate(order.dueDate, order.priority.breakdown.daysUntilDue, order.status).subtext }})
            </span>
          </div>

          <div>
            <PriorityBadge :priority="order.priority" :order-code="order.orderCode" />
          </div>

          <div class="flex items-center gap-2 pt-1">
            <button
              type="button"
              :disabled="isUpdating(order.id)"
              class="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              :class="getAdvanceButtonMeta(order.status).classes"
              @click="emit('advance-status', order)"
            >
              <component :is="getAdvanceButtonMeta(order.status).icon" class="w-3.5 h-3.5" aria-hidden="true" />
              <span>{{ getAdvanceButtonMeta(order.status).label }}</span>
            </button>

            <label :for="`mobile-status-${order.id}`" class="sr-only">
              Change status for {{ order.orderCode }}
            </label>
            <select
              :id="`mobile-status-${order.id}`"
              :value="order.status"
              :disabled="isUpdating(order.id)"
              class="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-700"
              @change="emit('change-status', { order, status: $event.target.value })"
            >
              <option v-for="statusOpt in STATUS_OPTIONS" :key="statusOpt" :value="statusOpt">
                {{ statusOpt }}
              </option>
            </select>
          </div>
        </li>
      </ul>
    </template>
  </section>
</template>
