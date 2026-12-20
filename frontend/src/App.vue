<script setup>
import { ref, watch, onMounted } from 'vue';
import { CheckCircle2, AlertCircle } from 'lucide-vue-next';
import { useAuthStore } from './stores/authStore';
import { useOrderStore } from './stores/orderStore';
import LoginView from './components/LoginView.vue';
import AppHeader from './components/AppHeader.vue';
import KpiSummaryBar from './components/KpiSummaryBar.vue';
import OrderFilters from './components/OrderFilters.vue';
import OrderTable from './components/OrderTable.vue';
import PaginationBar from './components/PaginationBar.vue';
import CreateOrderModal from './components/CreateOrderModal.vue';

const authStore = useAuthStore();
const orderStore = useOrderStore();

const isCreateModalOpen = ref(false);

onMounted(async () => {
  if (authStore.isAuthenticated) {
    const valid = await authStore.verifySession();
    if (valid) {
      await orderStore.fetchOrders(1);
    }
  }
});

watch(
  () => authStore.isAuthenticated,
  async (loggedIn) => {
    if (loggedIn) {
      await orderStore.fetchOrders(1);
    } else {
      orderStore.resetState();
      isCreateModalOpen.value = false;
    }
  }
);

function handleSearchUpdate(searchValue) {
  orderStore.setSearch(searchValue);
  orderStore.fetchOrders(1);
}

function handleStatusFilter(status) {
  orderStore.setStatusFilter(status);
}

function handleSortUpdate({ sortBy, sortOrder }) {
  orderStore.setSort(sortBy, sortOrder);
}

async function handleCreateSubmit({ payload, onError }) {
  const result = await orderStore.createOrder(payload);
  if (result.ok) {
    isCreateModalOpen.value = false;
  } else {
    onError(result.error, result.details);
  }
}

async function handleAdvanceStatus(order) {
  await orderStore.updateOrderStatus(order.id);
}

async function handleChangeStatus({ order, status }) {
  if (status === order.status) return;
  await orderStore.updateOrderStatus(order.id, status);
}

function handleLogout() {
  authStore.logout();
}
</script>

<template>
  <LoginView v-if="!authStore.isAuthenticated" />

  <div v-else class="min-h-screen flex flex-col bg-slate-50">
    <AppHeader
      :user="authStore.user"
      @open-create="isCreateModalOpen = true"
      @logout="handleLogout"
    />

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      <div
        v-if="orderStore.toastMessage"
        role="status"
        aria-live="polite"
        class="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800 shadow-xs"
      >
        <CheckCircle2 class="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
        <span>{{ orderStore.toastMessage }}</span>
      </div>

      <div
        v-if="orderStore.error"
        role="alert"
        aria-live="assertive"
        class="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-medium text-rose-800 shadow-xs"
      >
        <AlertCircle class="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
        <span>{{ orderStore.error }}</span>
      </div>

      <KpiSummaryBar :summary="orderStore.summary" />

      <OrderFilters
        :search="orderStore.filters.search"
        :status="orderStore.filters.status"
        :sort-by="orderStore.filters.sortBy"
        :sort-order="orderStore.filters.sortOrder"
        @update:search="handleSearchUpdate"
        @update:status="handleStatusFilter"
        @update:sort="handleSortUpdate"
      />

      <OrderTable
        :orders="orderStore.orders"
        :loading="orderStore.loading"
        :updating-ids="orderStore.updatingIds"
        @advance-status="handleAdvanceStatus"
        @change-status="handleChangeStatus"
      />

      <PaginationBar
        :pagination="orderStore.pagination"
        @page-change="orderStore.fetchOrders"
        @limit-change="orderStore.setPageSize"
      />
    </main>

    <CreateOrderModal
      v-if="isCreateModalOpen"
      :submitting="orderStore.submitting"
      @close="isCreateModalOpen = false"
      @submit="handleCreateSubmit"
    />
  </div>
</template>
