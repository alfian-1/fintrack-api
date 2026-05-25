const prisma = require('../../config/prisma');

const getAllWallets = async (userId) => {
  return await prisma.wallet.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
  });
};

const getWalletById = async (id, userId) => {
  const wallet = await prisma.wallet.findFirst({
    where: { id, userId },
  });
  if (!wallet) {
    const err = new Error('Wallet not found');
    err.statusCode = 404;
    throw err;
  }
  return wallet;
};

const createWallet = async (userId, data) => {
  return await prisma.$transaction(async (tx) => {
    if (data.isDefault) {
      // Set all other user's wallets default status to false
      await tx.wallet.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    // Check if it's the first wallet, make it default regardless
    const count = await tx.wallet.count({ where: { userId } });
    const isDefault = count === 0 ? true : data.isDefault;

    return await tx.wallet.create({
      data: {
        ...data,
        isDefault,
        userId,
      },
    });
  });
};

const updateWallet = async (id, userId, data) => {
  // Ensure wallet exists
  await getWalletById(id, userId);

  return await prisma.$transaction(async (tx) => {
    if (data.isDefault) {
      await tx.wallet.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return await tx.wallet.update({
      where: { id },
      data,
    });
  });
};

const deleteWallet = async (id, userId) => {
  const wallet = await getWalletById(id, userId);

  return await prisma.$transaction(async (tx) => {
    // If it is default, try to make another wallet default first
    if (wallet.isDefault) {
      const otherWallet = await tx.wallet.findFirst({
        where: { userId, NOT: { id } },
      });
      if (otherWallet) {
        await tx.wallet.update({
          where: { id: otherWallet.id },
          data: { isDefault: true },
        });
      } else {
        const err = new Error('Cannot delete the only wallet. Please create another one first.');
        err.statusCode = 400;
        throw err;
      }
    }

    return await tx.wallet.delete({
      where: { id },
    });
  });
};

module.exports = {
  getAllWallets,
  getWalletById,
  createWallet,
  updateWallet,
  deleteWallet,
};
