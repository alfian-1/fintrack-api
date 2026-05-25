const express = require('express');
const router = express.Router();
const reportController = require('./report.controller');
const authMiddleware = require('../../middleware/auth');

router.use(authMiddleware);

router.get('/summary', reportController.getSummary);
router.get('/cashflow', reportController.getCashflow);
router.get('/by-category', reportController.getByCategory);

module.exports = router;
