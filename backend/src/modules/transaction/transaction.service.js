const prisma = require('../../config/prisma');

const getAllTransactions = async (userId, filters) => {
  const { page = 1, limit = 20, type, walletId, categoryId, startDate, endDate, search } = filters;
  
  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 20;
  const skip = (pageNum - 1) * limitNum;

  const where = {
    userId,
  };

  if (type) where.type = type;
  if (walletId) where.walletId = walletId;
  if (categoryId) where.categoryId = categoryId;

  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date.gte = new Date(startDate);
    if (endDate) where.date.lte = new Date(endDate);
  }

  if (search) {
    where.OR = [
      { description: { contains: search, mode: 'insensitive' } },
      { note: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [transactions, total] = await prisma.$transaction([
    prisma.transaction.findMany({
      where,
      include: {
        wallet: { select: { id: true, name: true, color: true, icon: true } },
        category: { select: { id: true, name: true, color: true, icon: true } },
      },
      orderBy: { date: 'desc' },
      skip,
      take: limitNum,
    }),
    prisma.transaction.count({ where }),
  ]);

  return {
    transactions,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  };
};

const getTransactionById = async (id, userId) => {
  const transaction = await prisma.transaction.findFirst({
    where: { id, userId },
    include: {
      wallet: true,
      category: true,
    },
  });

  if (!transaction) {
    const err = new Error('Transaction not found');
    err.statusCode = 404;
    throw err;
  }

  return transaction;
};

const createTransaction = async (userId, data) => {
  const { amount, type, description, note, date, source, walletId, categoryId } = data;

  // Validate wallet and category belong to user
  const wallet = await prisma.wallet.findFirst({ where: { id: walletId, userId } });
  if (!wallet) {
    const err = new Error('Wallet not found or access denied');
    err.statusCode = 400;
    throw err;
  }

  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      OR: [{ userId }, { isDefault: true }],
    },
  });
  if (!category) {
    const err = new Error('Category not found or access denied');
    err.statusCode = 400;
    throw err;
  }

  return await prisma.$transaction(async (tx) => {
    // Create transaction
    const newTx = await tx.transaction.create({
      data: {
        amount,
        type,
        description,
        note,
        date: date ? new Date(date) : new Date(),
        source,
        userId,
        walletId,
        categoryId,
      },
      include: {
        wallet: true,
        category: true,
      },
    });

    // Update wallet balance
    const adjustment = type === 'INCOME' ? amount : -amount;
    await tx.wallet.update({
      where: { id: walletId },
      data: {
        balance: { increment: adjustment },
      },
    });

    return newTx;
  });
};

const updateTransaction = async (id, userId, data) => {
  const oldTx = await getTransactionById(id, userId);

  const walletId = data.walletId || oldTx.walletId;
  const categoryId = data.categoryId || oldTx.categoryId;

  // Validate new wallet/category if changed
  if (data.walletId && data.walletId !== oldTx.walletId) {
    const walletExists = await prisma.wallet.findFirst({ where: { id: data.walletId, userId } });
    if (!walletExists) {
      const err = new Error('New wallet not found or access denied');
      err.statusCode = 400;
      throw err;
    }
  }

  if (data.categoryId && data.categoryId !== oldTx.categoryId) {
    const categoryExists = await prisma.category.findFirst({
      where: { id: data.categoryId, OR: [{ userId }, { isDefault: true }] },
    });
    if (!categoryExists) {
      const err = new Error('New category not found or access denied');
      err.statusCode = 400;
      throw err;
    }
  }

  return await prisma.$transaction(async (tx) => {
    // Revert old transaction's wallet balance change
    const oldAdjustment = oldTx.type === 'INCOME' ? -oldTx.amount : oldTx.amount;
    await tx.wallet.update({
      where: { id: oldTx.walletId },
      data: { balance: { increment: oldAdjustment } },
    });

    // Update the transaction
    const updatedTx = await tx.transaction.update({
      where: { id },
      data: {
        amount: data.amount !== undefined ? data.amount : oldTx.amount,
        type: data.type || oldTx.type,
        description: data.description || oldTx.description,
        note: data.note !== undefined ? data.note : oldTx.note,
        date: data.date ? new Date(data.date) : oldTx.date,
        source: data.source || oldTx.source,
        walletId,
        categoryId,
      },
      include: {
        wallet: true,
        category: true,
      },
    });

    // Apply new transaction's wallet balance change
    const newAdjustment = updatedTx.type === 'INCOME' ? updatedTx.amount : -updatedTx.amount;
    await tx.wallet.update({
      where: { id: walletId },
      data: { balance: { increment: newAdjustment } },
    });

    return updatedTx;
  });
};

const deleteTransaction = async (id, userId) => {
  const oldTx = await getTransactionById(id, userId);

  return await prisma.$transaction(async (tx) => {
    // Revert old transaction's wallet balance change
    const adjustment = oldTx.type === 'INCOME' ? -oldTx.amount : oldTx.amount;
    await tx.wallet.update({
      where: { id: oldTx.walletId },
      data: { balance: { increment: adjustment } },
    });

    // Delete the transaction
    return await tx.transaction.delete({
      where: { id },
    });
  });
};

module.exports = {
  getAllTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
