<script setup>
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue';
import { X, Plus, Loader2 } from 'lucide-vue-next';

const props = defineProps({
  submitting: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close', 'submit']);

function getDefaultDueDate() {
  const d = new Date();
  d.setDate(d.getDate() + 5);
  return d.toISOString().slice(0, 10);
}

const form = reactive({
  productName: '',
  quantity: '',
  dueDate: getDefaultDueDate(),
});

const fieldErrors = reactive({
  productName: '',
  quantity: '',
  dueDate: '',
});

const serverError = ref('');
const productInputRef = ref(null);

function handleKeydown(event) {
  if (event.key === 'Escape' && !props.submitting) {
    emit('close');
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
  productInputRef.value?.focus();
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown);
});

function validateForm() {
  fieldErrors.productName = '';
  fieldErrors.quantity = '';
  fieldErrors.dueDate = '';
  serverError.value = '';

  let valid = true;

  const name = form.productName.trim();
  if (!name) {
    fieldErrors.productName = 'Product name is required.';
    valid = false;
  } else if (name.length < 2) {
    fieldErrors.productName = 'Product name must be at least 2 characters.';
    valid = false;
  }

  const qty = Number(form.quantity);
  if (form.quantity === '' || !Number.isInteger(qty) || qty <= 0) {
    fieldErrors.quantity = 'Enter a positive whole number greater than 0.';
    valid = false;
  }

  if (!form.dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(form.dueDate)) {
    fieldErrors.dueDate = 'Select a valid due date.';
    valid = false;
  }

  return valid;
}

async function handleSubmit() {
  if (!validateForm()) return;

  emit('submit', {
    payload: {
      productName: form.productName.trim(),
      quantity: Number(form.quantity),
      dueDate: form.dueDate,
    },
    onError: (errMsg, details) => {
      serverError.value = errMsg || 'Unable to create order.';
      if (Array.isArray(details)) {
        for (const item of details) {
          if (item.field && item.field in fieldErrors) {
            fieldErrors[item.field] = item.message;
          }
        }
      }
    },
  });
}
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="create-order-title"
    @click.self="!submitting && emit('close')"
  >
    <div class="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
      <div class="flex items-center justify-between px-6 py-4 border-b border-slate-200">
        <div>
          <h2 id="create-order-title" class="text-base font-bold text-slate-900">
            Create Production Order
          </h2>
          <p class="text-xs text-slate-500 mt-0.5">
            AI Priority Score will be calculated automatically upon creation.
          </p>
        </div>
        <button
          type="button"
          aria-label="Close modal"
          :disabled="submitting"
          class="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          @click="emit('close')"
        >
          <X class="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <form class="p-6 space-y-4" novalidate @submit.prevent="handleSubmit">
        <div>
          <label for="new-product-name" class="block text-sm font-medium text-slate-700 mb-1">
            Product Name <span class="text-rose-500" aria-hidden="true">*</span>
          </label>
          <input
            id="new-product-name"
            ref="productInputRef"
            v-model="form.productName"
            type="text"
            required
            placeholder="e.g. CNC Precision Servo Housing"
            :aria-invalid="Boolean(fieldErrors.productName)"
            :aria-describedby="fieldErrors.productName ? 'err-product-name' : undefined"
            class="w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/20"
            :class="fieldErrors.productName ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-indigo-500'"
          />
          <p v-if="fieldErrors.productName" id="err-product-name" role="alert" class="mt-1 text-xs text-rose-600">
            {{ fieldErrors.productName }}
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="new-quantity" class="block text-sm font-medium text-slate-700 mb-1">
              Quantity (Units) <span class="text-rose-500" aria-hidden="true">*</span>
            </label>
            <input
              id="new-quantity"
              v-model="form.quantity"
              type="number"
              min="1"
              step="1"
              required
              placeholder="e.g. 500"
              :aria-invalid="Boolean(fieldErrors.quantity)"
              :aria-describedby="fieldErrors.quantity ? 'err-quantity' : undefined"
              class="w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/20"
              :class="fieldErrors.quantity ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-indigo-500'"
            />
            <p v-if="fieldErrors.quantity" id="err-quantity" role="alert" class="mt-1 text-xs text-rose-600">
              {{ fieldErrors.quantity }}
            </p>
          </div>

          <div>
            <label for="new-due-date" class="block text-sm font-medium text-slate-700 mb-1">
              Due Date <span class="text-rose-500" aria-hidden="true">*</span>
            </label>
            <input
              id="new-due-date"
              v-model="form.dueDate"
              type="date"
              required
              :aria-invalid="Boolean(fieldErrors.dueDate)"
              :aria-describedby="fieldErrors.dueDate ? 'err-due-date' : undefined"
              class="w-full rounded-lg border px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500/20"
              :class="fieldErrors.dueDate ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-indigo-500'"
            />
            <p v-if="fieldErrors.dueDate" id="err-due-date" role="alert" class="mt-1 text-xs text-rose-600">
              {{ fieldErrors.dueDate }}
            </p>
          </div>
        </div>

        <p
          v-if="serverError"
          role="alert"
          aria-live="assertive"
          class="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2"
        >
          {{ serverError }}
        </p>

        <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            :disabled="submitting"
            class="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 transition cursor-pointer"
            @click="emit('close')"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="submitting"
            class="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white shadow-xs transition cursor-pointer"
          >
            <Loader2 v-if="submitting" class="w-4 h-4 animate-spin" aria-hidden="true" />
            <Plus v-else class="w-4 h-4" aria-hidden="true" />
            <span>{{ submitting ? 'Creating...' : 'Create Order' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
