const prisma = require('../../config/prisma');

const getAllCategories = async (userId) => {
  return await prisma.category.findMany({
    where: {
      OR: [
        { userId },
        { isDefault: true } // just in case there are global system categories
      ]
    },
    orderBy: { name: 'asc' },
  });
};

const getCategoryById = async (id, userId) => {
  const category = await prisma.category.findFirst({
    where: {
      id,
      OR: [
        { userId },
        { isDefault: true }
      ]
    },
  });
  if (!category) {
    const err = new Error('Category not found');
    err.statusCode = 404;
    throw err;
  }
  return category;
};

const createCategory = async (userId, data) => {
  return await prisma.category.create({
    data: {
      ...data,
      userId,
      isDefault: false,
    },
  });
};

const updateCategory = async (id, userId, data) => {
  // Ensure it exists and belongs to the user
  const category = await getCategoryById(id, userId);
  if (category.isDefault) {
    const err = new Error('Cannot modify system default categories');
    err.statusCode = 400;
    throw err;
  }

  return await prisma.category.update({
    where: { id },
    data,
  });
};

const deleteCategory = async (id, userId) => {
  // Ensure it exists and belongs to the user
  const category = await getCategoryById(id, userId);
  if (category.isDefault) {
    const err = new Error('Cannot delete system default categories');
    err.statusCode = 400;
    throw err;
  }

  return await prisma.category.delete({
    where: { id },
  });
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
