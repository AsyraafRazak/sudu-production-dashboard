const {
  validateCreateOrder,
  validateUpdateOrderStatus,
} = require('../validators/orderValidator');

function createOrderController(orderService) {
  return {
    listOrders(req, res, next) {
      try {
        const { page, limit, search, status, sortBy, sortOrder } = req.query;
        const result = orderService.listOrders({
          page,
          limit,
          search,
          status,
          sortBy,
          sortOrder,
        });
        return res.status(200).json(result);
      } catch (err) {
        return next(err);
      }
    },

    createOrder(req, res, next) {
      try {
        const validation = validateCreateOrder(req.body);
        if (!validation.valid) {
          return res.status(400).json({
            error: 'Validation failed.',
            details: validation.errors,
          });
        }

        const created = orderService.createOrder(validation.data);
        return res.status(201).json({
          message: 'Production order created successfully.',
          data: created,
        });
      } catch (err) {
        return next(err);
      }
    },

    updateOrderStatus(req, res, next) {
      try {
        const { id } = req.params;
        if (!/^\d+$/.test(String(id))) {
          return res.status(400).json({
            error: 'Invalid order ID. Order ID must be a positive integer.',
          });
        }

        const validation = validateUpdateOrderStatus(req.body);
        if (!validation.valid) {
          return res.status(400).json({
            error: 'Validation failed.',
            details: validation.errors,
          });
        }

        const updated = orderService.updateOrderStatus(Number(id), validation.status);
        if (!updated) {
          return res.status(404).json({
            error: `Production order #${id} not found.`,
          });
        }

        return res.status(200).json({
          message: `Order ${updated.orderCode} status updated to ${updated.status}.`,
          data: updated,
        });
      } catch (err) {
        return next(err);
      }
    },
  };
}

module.exports = {
  createOrderController,
};
