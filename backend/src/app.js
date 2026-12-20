const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const { createOrderService } = require('./services/orderService');
const { createOrderController } = require('./controllers/orderController');
const { createAuthRouter } = require('./routes/authRoutes');
const { createOrderRouter } = require('./routes/orderRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

function createApp(db) {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigin.split(',').map((o) => o.trim()),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'sudu-production-order-api',
      timestamp: new Date().toISOString(),
    });
  });

  const orderService = createOrderService(db);
  const orderController = createOrderController(orderService);

  app.use('/api/auth', createAuthRouter());
  app.use('/api/orders', createOrderRouter(orderController));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = {
  createApp,
};
