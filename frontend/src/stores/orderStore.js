import { defineStore } from 'pinia';
import { ref, reactive } from 'vue';
import { apiRequest } from '../api/client';

export const useOrderStore = defineStore('orders', () => {
  const orders = ref([]);
  const loading = ref(false);
  const submitting = ref(false);
  const updatingIds = ref(new Set());
  const error = ref('');
  const toastMessage = ref('');

  const pagination = reactive({
    page: 1,
    limit: 10,
    totalItems: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const summary = reactive({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    criticalPriority: 0,
    highPriority: 0,
  });

  const filters = reactive({
    search: '',
    status: 'All',
    sortBy: 'priority',
    sortOrder: 'desc',
  });

  let toastTimer = null;
  function showToast(message) {
    toastMessage.value = message;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastMessage.value = '';
    }, 3500);
  }

  async function fetchOrders(pageOverride) {
    if (pageOverride !== undefined) {
      pagination.page = pageOverride;
    }
    loading.value = true;
    error.value = '';
    try {
      const params = new URLSearchParams({
        page: String(pagination.page),
        limit: String(pagination.limit),
        status: filters.status,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      });

      if (filters.search.trim()) {
        params.set('search', filters.search.trim());
      }

      const res = await apiRequest(`/orders?${params.toString()}`);
      orders.value = res.data || [];
      Object.assign(pagination, res.pagination);
      Object.assign(summary, res.summary);
    } catch (err) {
      error.value = err.message || 'Failed to load production orders.';
    } finally {
      loading.value = false;
    }
  }

  async function createOrder(payload) {
    submitting.value = true;
    error.value = '';
    try {
      const res = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      showToast(`Created ${res.data.orderCode} — ${res.data.productName}`);
      await fetchOrders(1);
      return { ok: true, data: res.data };
    } catch (err) {
      return {
        ok: false,
        error: err.message || 'Failed to create production order.',
        details: err.details || [],
      };
    } finally {
      submitting.value = false;
    }
  }

  async function updateOrderStatus(orderId, targetStatus) {
    const nextSet = new Set(updatingIds.value);
    nextSet.add(orderId);
    updatingIds.value = nextSet;
    error.value = '';

    try {
      const body = targetStatus ? { status: targetStatus } : {};
      const res = await apiRequest(`/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
      showToast(res.message || 'Order status updated.');
      await fetchOrders();
      return { ok: true, data: res.data };
    } catch (err) {
      error.value = err.message || 'Failed to update order status.';
      return { ok: false, error: err.message };
    } finally {
      const cleaned = new Set(updatingIds.value);
      cleaned.delete(orderId);
      updatingIds.value = cleaned;
    }
  }

  function setSearch(value) {
    filters.search = value;
    pagination.page = 1;
  }

  function setStatusFilter(status) {
    filters.status = status;
    pagination.page = 1;
    fetchOrders(1);
  }

  function setSort(sortBy, sortOrder = 'desc') {
    filters.sortBy = sortBy;
    filters.sortOrder = sortOrder;
    pagination.page = 1;
    fetchOrders(1);
  }

  function setPageSize(limit) {
    pagination.limit = Number(limit) || 10;
    pagination.page = 1;
    fetchOrders(1);
  }

  function resetState() {
    orders.value = [];
    error.value = '';
    toastMessage.value = '';
  }

  return {
    orders,
    loading,
    submitting,
    updatingIds,
    error,
    toastMessage,
    pagination,
    summary,
    filters,
    fetchOrders,
    createOrder,
    updateOrderStatus,
    setSearch,
    setStatusFilter,
    setSort,
    setPageSize,
    resetState,
  };
});
