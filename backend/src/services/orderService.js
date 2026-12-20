const { calculatePriority } = require('./priorityService');

const STATUS_TRANSITION_CYCLE = {
  Pending: 'In Progress',
  'In Progress': 'Completed',
  Completed: 'Pending',
};

function formatOrderRow(row) {
  if (!row) return null;
  const order = {
    id: Number(row.id),
    orderCode: row.order_code,
    productName: row.product_name,
    quantity: Number(row.quantity),
    status: row.status,
    dueDate: row.due_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
  return {
    ...order,
    priority: calculatePriority(order),
  };
}

function createOrderService(db) {
  function getSummary() {
    const allRows = db.all('SELECT id, order_code, product_name, quantity, status, due_date, created_at, updated_at FROM production_orders');
    const summary = {
      total: allRows.length,
      pending: 0,
      inProgress: 0,
      completed: 0,
      criticalPriority: 0,
      highPriority: 0,
    };

    for (const row of allRows) {
      if (row.status === 'Pending') summary.pending += 1;
      else if (row.status === 'In Progress') summary.inProgress += 1;
      else if (row.status === 'Completed') summary.completed += 1;

      const priority = calculatePriority({
        status: row.status,
        quantity: Number(row.quantity),
        dueDate: row.due_date,
      });
      if (priority.level === 'Critical') summary.criticalPriority += 1;
      else if (priority.level === 'High') summary.highPriority += 1;
    }

    return summary;
  }

  function listOrders({
    page = 1,
    limit = 10,
    search = '',
    status = 'All',
    sortBy = 'priority',
    sortOrder = 'desc',
  } = {}) {
    const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 10));
    const trimmedSearch = String(search || '').trim();
    const normalizedOrder = String(sortOrder).toLowerCase() === 'asc' ? 'asc' : 'desc';

    const whereClauses = [];
    const params = [];

    if (status && status !== 'All') {
      whereClauses.push('status = ?');
      params.push(status);
    }

    if (trimmedSearch) {
      whereClauses.push('(LOWER(product_name) LIKE ? OR LOWER(order_code) LIKE ?)');
      const likePattern = `%${trimmedSearch.toLowerCase()}%`;
      params.push(likePattern, likePattern);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
    const rows = db.all(
      `SELECT id, order_code, product_name, quantity, status, due_date, created_at, updated_at
       FROM production_orders
       ${whereSql}`,
      params
    );

    const enriched = rows.map(formatOrderRow);

    const direction = normalizedOrder === 'asc' ? 1 : -1;
    enriched.sort((a, b) => {
      switch (sortBy) {
        case 'dueDate':
          return a.dueDate.localeCompare(b.dueDate) * direction;
        case 'quantity':
          return (a.quantity - b.quantity) * direction;
        case 'createdAt':
          return a.createdAt.localeCompare(b.createdAt) * direction;
        case 'orderCode':
          return a.orderCode.localeCompare(b.orderCode) * direction;
        case 'priority':
        default: {
          if (a.priority.score !== b.priority.score) {
            return (a.priority.score - b.priority.score) * direction;
          }
          return a.dueDate.localeCompare(b.dueDate);
        }
      }
    });

    const totalItems = enriched.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / safeLimit));
    const clampedPage = Math.min(safePage, totalPages);
    const offset = (clampedPage - 1) * safeLimit;
    const data = enriched.slice(offset, offset + safeLimit);

    return {
      data,
      pagination: {
        page: clampedPage,
        limit: safeLimit,
        totalItems,
        totalPages,
        hasNextPage: clampedPage < totalPages,
        hasPrevPage: clampedPage > 1,
      },
      summary: getSummary(),
    };
  }

  function getOrderById(id) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return null;
    }
    const row = db.get(
      `SELECT id, order_code, product_name, quantity, status, due_date, created_at, updated_at
       FROM production_orders WHERE id = ?`,
      [numericId]
    );
    return formatOrderRow(row);
  }

  function createOrder({ productName, quantity, dueDate, status = 'Pending' }) {
    const maxRow = db.get('SELECT MAX(id) AS maxId FROM production_orders');
    const nextNumber = (maxRow && maxRow.maxId ? Number(maxRow.maxId) : 0) + 1001;
    const orderCode = `ORD-${nextNumber}`;
    const now = new Date().toISOString();

    const result = db.run(
      `INSERT INTO production_orders (order_code, product_name, quantity, status, due_date, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [orderCode, productName, quantity, status, dueDate, now, now]
    );

    return getOrderById(result.lastInsertRowid);
  }

  function updateOrderStatus(id, requestedStatus) {
    const existing = getOrderById(id);
    if (!existing) {
      return null;
    }

    const nextStatus = requestedStatus || STATUS_TRANSITION_CYCLE[existing.status] || 'Pending';
    const now = new Date().toISOString();

    db.run(
      `UPDATE production_orders
       SET status = ?, updated_at = ?
       WHERE id = ?`,
      [nextStatus, now, existing.id]
    );

    return getOrderById(existing.id);
  }

  return {
    listOrders,
    getOrderById,
    createOrder,
    updateOrderStatus,
    getSummary,
  };
}

module.exports = {
  createOrderService,
  STATUS_TRANSITION_CYCLE,
};
