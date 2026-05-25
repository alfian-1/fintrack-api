const express = require('express');
const router = express.Router();
const transactionController = require('./transaction.controller');
const authMiddleware = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const {
  createTransactionSchema,
  updateTransactionSchema,
  getTransactionsQuerySchema,
  deleteTransactionSchema,
} = require('./transaction.schema');

router.use(authMiddleware);

router.get('/', validate(getTransactionsQuerySchema), transactionController.getAll);
router.get('/:id', transactionController.getById);
router.post('/', validate(createTransactionSchema), transactionController.create);
router.put('/:id', validate(updateTransactionSchema), transactionController.update);
router.delete('/:id', validate(deleteTransactionSchema), transactionController.remove);

module.exports = router;
