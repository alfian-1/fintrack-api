const transactionService = require('./transaction.service');
const { successResponse } = require('../../utils/response');

const getAll = async (req, res, next) => {
  try {
    const filters = req.query;
    const result = await transactionService.getAllTransactions(req.user.id, filters);
    return successResponse(res, 'Transactions retrieved successfully', result);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const transaction = await transactionService.getTransactionById(req.params.id, req.user.id);
    return successResponse(res, 'Transaction retrieved successfully', transaction);
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const transaction = await transactionService.createTransaction(req.user.id, req.body);
    return successResponse(res, 'Transaction created successfully', transaction, 201);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const transaction = await transactionService.updateTransaction(req.params.id, req.user.id, req.body);
    return successResponse(res, 'Transaction updated successfully', transaction);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const transaction = await transactionService.deleteTransaction(req.params.id, req.user.id);
    return successResponse(res, 'Transaction deleted successfully', transaction);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
