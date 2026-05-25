const prisma = require('../../config/prisma');

const getSummary = async (userId) => {
  const transactions = await prisma.transaction.findMany({
    where: { userId },
  });

  let totalIncome = 0;
  let totalExpense = 0;

  transactions.forEach((tx) => {
    const amount = Number(tx.amount);
    if (tx.type === 'INCOME') {
      totalIncome += amount;
    } else if (tx.type === 'EXPENSE') {
      totalExpense += amount;
    }
  });

  return {
    totalIncome,
    totalExpense,
    netBalance: totalIncome - totalExpense,
    totalTransactions: transactions.length,
  };
};

const getCashflow = async (userId, year, month) => {
  const now = new Date();
  const targetYear = year ? parseInt(year) : now.getFullYear();
  const targetMonth = month ? parseInt(month) : now.getMonth() + 1; // 1-indexed

  const startDate = new Date(targetYear, targetMonth - 1, 1);
  const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);

  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
      date: {
        gte: startDate,
        lte: endDate,
      },
    },
    orderBy: { date: 'asc' },
  });

  // Group by day
  const daysInMonth = endDate.getDate();
  const dailyData = {};

  for (let i = 1; i <= daysInMonth; i++) {
    const dateStr = `${targetYear}-${String(targetMonth).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
    dailyData[dateStr] = { date: dateStr, day: i, income: 0, expense: 0 };
  }

  transactions.forEach((tx) => {
    const date = new Date(tx.date);
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

    if (dailyData[dateStr]) {
      const amount = Number(tx.amount);
      if (tx.type === 'INCOME') {
        dailyData[dateStr].income += amount;
      } else if (tx.type === 'EXPENSE') {
        dailyData[dateStr].expense += amount;
      }
    }
  });

  return Object.values(dailyData);
};

const getByCategory = async (userId, year, month) => {
  const now = new Date();
  const targetYear = year ? parseInt(year) : now.getFullYear();
  const targetMonth = month ? parseInt(month) : now.getMonth() + 1;

  const startDate = new Date(targetYear, targetMonth - 1, 1);
  const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);

  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
      type: 'EXPENSE',
      date: {
        gte: startDate,
        lte: endDate,
      },
    },
    include: {
      category: true,
    },
  });

  const categoryTotals = {};
  let totalExpense = 0;

  transactions.forEach((tx) => {
    const amount = Number(tx.amount);
    totalExpense += amount;
    const catId = tx.category.id;
    const catName = tx.category.name;
    const catColor = tx.category.color;

    if (!categoryTotals[catId]) {
      categoryTotals[catId] = {
        id: catId,
        name: catName,
        value: 0,
        color: catColor,
      };
    }
    categoryTotals[catId].value += amount;
  });

  const result = Object.values(categoryTotals).map((item) => ({
    ...item,
    percentage: totalExpense > 0 ? Math.round((item.value / totalExpense) * 100) : 0,
  }));

  // Sort by value descending
  result.sort((a, b) => b.value - a.value);

  return {
    totalExpense,
    categories: result,
  };
};

module.exports = {
  getSummary,
  getCashflow,
  getByCategory,
};
