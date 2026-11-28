const express = require('express');

module.exports = (controller) => {
  const router = express.Router();

  router.get('/', controller.index);
  router.post('/todos', controller.create);
  router.get('/todos/:id/edit', controller.edit);
  router.post('/todos/:id', controller.update);
  router.post('/todos/:id/delete', controller.delete);

  return router;
};
