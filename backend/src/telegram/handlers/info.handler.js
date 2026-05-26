const prisma = require('../../config/prisma');
const { formatRupiah } = require('../../utils/currency');
const reportService = require('../../modules/report/report.service');

const checkLinkedUser = async (chatId) => {
  const user = await prisma.user.findUnique({
    where: { telegramId: String(chatId) },
  });
  return user;
};

const handleSaldo = async (bot, msg) => {
  const chatId = msg.chat.id;
  const user = await checkLinkedUser(chatId);
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  if (!user) {
    return bot.sendMessage(
      chatId,
      `⚠️ Akun Anda belum terhubung. Silakan hubungkan melalui menu Pengaturan di [Web Dashboard](${frontendUrl}).`,
      { parse_mode: 'Markdown' }
    );
  }

  try {
    const wallets = await prisma.wallet.findMany({
      where: { userId: user.id },
      orderBy: { isDefault: 'desc' },
    });

    if (wallets.length === 0) {
      return bot.sendMessage(
        chatId,
        `👛 Anda belum memiliki dompet. Buat dompet baru di [Web Dashboard](${frontendUrl}).`,
        { parse_mode: 'Markdown' }
      );
    }

    let message = '👛 *SALDO DOMPET ANDA*\n\n';
    let totalBalance = 0;

    wallets.forEach((w) => {
      const balance = Number(w.balance);
      totalBalance += balance;
      message += `${w.isDefault ? '⭐ ' : '• '} *${w.name}*: ${formatRupiah(balance)}\n`;
    });

    message += `\n💰 *Total Saldo*: ${formatRupiah(totalBalance)}\n\n`;
    message += `🔗 [Buka Web Dashboard](${frontendUrl})`;
    return bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('Error fetching saldo:', error);
    return bot.sendMessage(chatId, '❌ Terjadi kesalahan saat mengambil data saldo.');
  }
};

const handleLaporan = async (bot, msg) => {
  const chatId = msg.chat.id;
  const user = await checkLinkedUser(chatId);
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  if (!user) {
    return bot.sendMessage(
      chatId,
      `⚠️ Akun Anda belum terhubung. Silakan hubungkan melalui menu Pengaturan di [Web Dashboard](${frontendUrl}).`,
      { parse_mode: 'Markdown' }
    );
  }

  try {
    const summary = await reportService.getSummary(user.id);
    const now = new Date();
    const monthName = now.toLocaleString('id-ID', { month: 'long', year: 'numeric' });

    let message = `📊 *RINGKASAN KEUANGAN (${monthName})*\n\n`;
    message += `📈 *Pemasukan*: ${formatRupiah(summary.totalIncome)}\n`;
    message += `📉 *Pengeluaran*: ${formatRupiah(summary.totalExpense)}\n`;
    message += `───────────────────\n`;
    
    const balanceSign = summary.netBalance >= 0 ? '🟢' : '🔴';
    message += `${balanceSign} *Saldo Bersih*: ${formatRupiah(summary.netBalance)}\n\n`;
    message += `📝 *Total Transaksi*: ${summary.totalTransactions} transaksi\n\n`;
    message += `🔗 [Buka Web Dashboard untuk detail](${frontendUrl})`;

    return bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('Error fetching report:', error);
    return bot.sendMessage(chatId, '❌ Terjadi kesalahan saat mengambil data laporan.');
  }
};

const handleHelp = async (bot, msg) => {
  const chatId = msg.chat.id;
  const user = await checkLinkedUser(chatId);

  let message = '💡 *PANDUAN AFINKAH FINANCE BOT*\n\n';
  message += 'Anda dapat mencatat keuangan secara instan hanya dengan mengirim pesan teks ke bot ini.\n\n';
  message += '📝 *Format Pencatatan (Teks)*:\n';
  message += '• `[deskripsi] [nominal]`\n';
  message += '  Contoh: `makan siang 25rb` atau `kopi susu 15k`\n';
  message += '• `[nominal] [deskripsi]`\n';
  message += '  Contoh: `50000 bensin motor`\n';
  message += '• `+[nominal] [deskripsi]` (Untuk Pemasukan)\n';
  message += '  Contoh: `+5jt gaji bulanan` atau `+200k freelance`\n\n';
  message += '🤖 *Daftar Perintah (Command)*:\n';
  message += '• /saldo - Tampilkan saldo semua dompet\n';
  message += '• /laporan - Tampilkan ringkasan keuangan bulan ini\n';
  message += '• /help - Tampilkan panduan ini\n\n';
  message += '_Catatan: nominal mendukung singkatan rb/ribu/k (ribuan) dan jt/juta (jutaan)._\n\n';

  try {
    let categories = [];
    if (user) {
      // Fetch custom user categories + system default categories
      categories = await prisma.category.findMany({
        where: {
          OR: [{ userId: user.id }, { isDefault: true }],
        },
        orderBy: { name: 'asc' },
      });
    } else {
      // Fetch system default categories only
      categories = await prisma.category.findMany({
        where: { isDefault: true },
        orderBy: { name: 'asc' },
      });
    }

    if (categories.length > 0) {
      message += '🗂️ *KATEGORI & KATA KUNCI PEMICU*:\n';
      categories.forEach((cat) => {
        const typeLabel = cat.type === 'INCOME' ? '🟢' : '🔴';
        const keywordsList = cat.keywords && cat.keywords.length > 0
          ? cat.keywords.join(', ')
          : '-';
        message += `${typeLabel} *${cat.name}*: _${keywordsList}_\n`;
      });
      message += '\n_Ketik transaksi Anda dengan menyertakan kata kunci di atas untuk pencatatan otomatis._';
      if (!user) {
        message += '\n_Hubungkan akun Anda di Web Dashboard untuk menyesuaikan kata kunci Anda sendiri._';
      }
    }
  } catch (error) {
    console.error('Error fetching categories for help:', error);
  }

  return bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
};

module.exports = {
  handleSaldo,
  handleLaporan,
  handleHelp,
};
