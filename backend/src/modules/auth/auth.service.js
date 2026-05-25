const bcrypt = require('bcryptjs');
const prisma = require('../../config/prisma');
const { generateAccessToken, generateRefreshToken } = require('../../config/jwt');

const defaultCategories = [
  { name: 'Makanan', type: 'EXPENSE', icon: 'utensils', color: '#ef4444', keywords: ['makan', 'siang', 'malam', 'pagi', 'warteg', 'baso', 'bakso', 'mie', 'kopi', 'cemilan', 'jajan'] },
  { name: 'Transportasi', type: 'EXPENSE', icon: 'car', color: '#3b82f6', keywords: ['bensin', 'gojek', 'grab', 'ojek', 'mrt', 'krl', 'busway', 'parkir', 'tol', 'travel'] },
  { name: 'Belanja', type: 'EXPENSE', icon: 'shopping-bag', color: '#ec4899', keywords: ['belanja', 'indomaret', 'alfamart', 'tokopedia', 'shopee', 'baju', 'kaos', 'sepatu', 'supermarket'] },
  { name: 'Hiburan', type: 'EXPENSE', icon: 'film', color: '#8b5cf6', keywords: ['nonton', 'bioskop', 'netflix', 'spotify', 'game', 'gaming', 'liburan', 'rekreasi'] },
  { name: 'Tagihan', type: 'EXPENSE', icon: 'credit-card', color: '#f59e0b', keywords: ['listrik', 'air', 'pdam', 'internet', 'wifi', 'pulsa', 'kuota', 'kontrakan', 'kosan', 'kost'] },
  { name: 'Kesehatan', type: 'EXPENSE', icon: 'heart', color: '#10b981', keywords: ['obat', 'dokter', 'rumahsakit', 'rs', 'klinik', 'apotek', 'vitamin'] },
  { name: 'Gaji', type: 'INCOME', icon: 'briefcase', color: '#10b981', keywords: ['gaji', 'salary', 'bulanan', 'upah', 'transferan'] },
  { name: 'Investasi', type: 'INCOME', icon: 'trending-up', color: '#3b82f6', keywords: ['saham', 'reksadana', 'crypto', 'dividen', 'bunga'] },
  { name: 'Lainnya', type: 'EXPENSE', icon: 'help-circle', color: '#6b7280', keywords: ['lainnya', 'random', 'nyasar', 'tidakdiketahui'] },
  { name: 'Lainnya (Pemasukan)', type: 'INCOME', icon: 'plus-circle', color: '#10b981', keywords: ['freelance', 'sampingan', 'bonus', 'hibah', 'saku', 'kasih'] }
];

const register = async (email, password, name) => {
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    const err = new Error('Email is already registered');
    err.statusCode = 400;
    throw err;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  // Use transaction to create user, default wallets, and default categories
  const user = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
      },
    });

    // Create default wallets
    await tx.wallet.createMany({
      data: [
        {
          name: 'Dompet Utama',
          type: 'CASH',
          balance: 0,
          color: '#6366f1',
          icon: 'wallet',
          isDefault: true,
          userId: newUser.id,
        },
        {
          name: 'BCA',
          type: 'BANK',
          balance: 0,
          color: '#3b82f6',
          icon: 'landmark',
          isDefault: false,
          userId: newUser.id,
        },
      ],
    });

    // Create default categories
    await tx.category.createMany({
      data: defaultCategories.map((cat) => ({
        ...cat,
        userId: newUser.id,
      })),
    });

    return newUser;
  });

  return { id: user.id, email: user.email, name: user.name };
};

const login = async (email, password) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // Save refresh token
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30); // 30 days

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt,
    },
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      telegramId: user.telegramId,
      telegramUsername: user.telegramUsername,
    },
  };
};

const refresh = async (token) => {
  const savedToken = await prisma.refreshToken.findUnique({
    where: { token },
    include: { user: true },
  });

  if (!savedToken || savedToken.expiresAt < new Date()) {
    if (savedToken) {
      await prisma.refreshToken.delete({ where: { id: savedToken.id } });
    }
    const err = new Error('Refresh token is invalid or expired');
    err.statusCode = 401;
    throw err;
  }

  const accessToken = generateAccessToken(savedToken.user);
  return { accessToken };
};

const logout = async (token) => {
  try {
    await prisma.refreshToken.delete({ where: { token } });
  } catch (error) {
    // Ignore if already deleted/not found
  }
  return true;
};

const getMe = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      telegramId: true,
      telegramUsername: true,
      createdAt: true,
    },
  });

  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  return user;
};

const generateLinkToken = async (userId) => {
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + 10); // 10 minutes expiry

  const linkToken = await prisma.linkToken.create({
    data: {
      userId,
      expiresAt,
    },
  });

  return linkToken.token;
};

const unlinkTelegram = async (userId) => {
  return await prisma.user.update({
    where: { id: userId },
    data: {
      telegramId: null,
      telegramUsername: null,
    },
  });
};

module.exports = {
  register,
  login,
  refresh,
  logout,
  getMe,
  generateLinkToken,
  unlinkTelegram,
};
