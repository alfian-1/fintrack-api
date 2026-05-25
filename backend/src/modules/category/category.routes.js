const express = require('express');
const router = express.Router();
const categoryController = require('./category.controller');
const authMiddleware = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { createCategorySchema, updateCategorySchema, deleteCategorySchema } = require('./category.schema');

router.use(authMiddleware);

router.get('/', categoryController.getAll);
router.get('/:id', categoryController.getById);
router.post('/', validate(createCategorySchema), categoryController.create);
router.put('/:id', validate(updateCategorySchema), categoryController.update);
router.delete('/:id', validate(deleteCategorySchema), categoryController.remove);

module.exports = router;
