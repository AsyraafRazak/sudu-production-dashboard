const express = require('express');
const { requireAuth } = require('../middleware/auth');

function createOrderRouter(orderController) {
  const router = express.Router();

  router.use(requireAuth);

  router.get('/', orderController.listOrders);
  router.post('/', orderController.createOrder);
  router.patch('/:id', orderController.updateOrderStatus);

  return router;
}

module.exports = {
  createOrderRouter,
};
