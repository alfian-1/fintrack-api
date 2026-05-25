const walletService = require('./wallet.service');
const { successResponse } = require('../../utils/response');

const getAll = async (req, res, next) => {
  try {
    const wallets = await walletService.getAllWallets(req.user.id);
    return successResponse(res, 'Wallets retrieved successfully', wallets);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const wallet = await walletService.getWalletById(req.params.id, req.user.id);
    return successResponse(res, 'Wallet retrieved successfully', wallet);
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const wallet = await walletService.createWallet(req.user.id, req.body);
    return successResponse(res, 'Wallet created successfully', wallet, 201);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const wallet = await walletService.updateWallet(req.params.id, req.user.id, req.body);
    return successResponse(res, 'Wallet updated successfully', wallet);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const wallet = await walletService.deleteWallet(req.params.id, req.user.id);
    return successResponse(res, 'Wallet deleted successfully', wallet);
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
