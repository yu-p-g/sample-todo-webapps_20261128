const express = require('express');
const { rateLimit } = require('express-rate-limit');

module.exports = (controller) => {
  const router = express.Router();

  router.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false
  }));

  router.get('/', controller.index);
  router.post('/todos', controller.create);
  router.get('/todos/:id/edit', controller.edit);
  router.post('/todos/:id', controller.update);
  router.post('/todos/:id/delete', controller.delete);

  return router;
};
