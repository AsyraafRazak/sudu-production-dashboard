const VALID_STATUSES = ['Pending', 'In Progress', 'Completed'];
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidCalendarDate(dateStr) {
  if (typeof dateStr !== 'string' || !ISO_DATE_REGEX.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function validateCreateOrder(payload) {
  const errors = [];

  const productName = typeof payload?.productName === 'string' ? payload.productName.trim() : '';
  if (!productName) {
    errors.push({ field: 'productName', message: 'Product name is required.' });
  } else if (productName.length < 2 || productName.length > 120) {
    errors.push({
      field: 'productName',
      message: 'Product name must be between 2 and 120 characters.',
    });
  }

  const rawQuantity = payload?.quantity;
  const quantity = Number(rawQuantity);
  if (
    rawQuantity === undefined ||
    rawQuantity === null ||
    rawQuantity === '' ||
    !Number.isInteger(quantity) ||
    quantity <= 0
  ) {
    errors.push({
      field: 'quantity',
      message: 'Quantity must be a positive whole number greater than 0.',
    });
  } else if (quantity > 1000000) {
    errors.push({
      field: 'quantity',
      message: 'Quantity cannot exceed 1,000,000 units per production order.',
    });
  }

  const dueDate = typeof payload?.dueDate === 'string' ? payload.dueDate.trim() : '';
  if (!isValidCalendarDate(dueDate)) {
    errors.push({
      field: 'dueDate',
      message: 'Due date must be a valid date in YYYY-MM-DD format.',
    });
  }

  let status = 'Pending';
  if (payload?.status !== undefined && payload?.status !== '') {
    if (!VALID_STATUSES.includes(payload.status)) {
      errors.push({
        field: 'status',
        message: `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
      });
    } else {
      status = payload.status;
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    data: {
      productName,
      quantity,
      dueDate,
      status,
    },
  };
}

function validateUpdateOrderStatus(payload) {
  const errors = [];
  const status = payload?.status;

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    errors.push({
      field: 'status',
      message: `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    status,
  };
}

module.exports = {
  VALID_STATUSES,
  isValidCalendarDate,
  validateCreateOrder,
  validateUpdateOrderStatus,
};
