const reportService = require('./report.service');
const { successResponse } = require('../../utils/response');

const getSummary = async (req, res, next) => {
  try {
    const summary = await reportService.getSummary(req.user.id);
    return successResponse(res, 'Summary retrieved successfully', summary);
  } catch (error) {
    next(error);
  }
};

const getCashflow = async (req, res, next) => {
  try {
    const { year, month } = req.query;
    const cashflow = await reportService.getCashflow(req.user.id, year, month);
    return successResponse(res, 'Cashflow data retrieved successfully', cashflow);
  } catch (error) {
    next(error);
  }
};

const getByCategory = async (req, res, next) => {
  try {
    const { year, month } = req.query;
    const categoryData = await reportService.getByCategory(req.user.id, year, month);
    return successResponse(res, 'Category breakdown retrieved successfully', categoryData);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSummary,
  getCashflow,
  getByCategory,
};
