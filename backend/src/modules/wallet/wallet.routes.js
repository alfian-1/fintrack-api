const express = require('express');
const router = express.Router();
const walletController = require('./wallet.controller');
const authMiddleware = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { createWalletSchema, updateWalletSchema, deleteWalletSchema } = require('./wallet.schema');

router.use(authMiddleware);

router.get('/', walletController.getAll);
router.get('/:id', walletController.getById);
router.post('/', validate(createWalletSchema), walletController.create);
router.put('/:id', validate(updateWalletSchema), walletController.update);
router.delete('/:id', validate(deleteWalletSchema), walletController.remove);

module.exports = router;
