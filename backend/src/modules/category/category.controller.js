const categoryService = require('./category.service');
const { successResponse } = require('../../utils/response');

const getAll = async (req, res, next) => {
  try {
    const categories = await categoryService.getAllCategories(req.user.id);
    return successResponse(res, 'Categories retrieved successfully', categories);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const category = await categoryService.getCategoryById(req.params.id, req.user.id);
    return successResponse(res, 'Category retrieved successfully', category);
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const category = await categoryService.createCategory(req.user.id, req.body);
    return successResponse(res, 'Category created successfully', category, 201);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const category = await categoryService.updateCategory(req.params.id, req.user.id, req.body);
    return successResponse(res, 'Category updated successfully', category);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const category = await categoryService.deleteCategory(req.params.id, req.user.id);
    return successResponse(res, 'Category deleted successfully', category);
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
