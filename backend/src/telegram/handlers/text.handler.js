const prisma = require('../../config/prisma');
const nlpParser = require('../nlp.parser');
const transactionService = require('../../modules/transaction/transaction.service');
const { formatRupiah } = require('../../utils/currency');

const handleTextMessage = async (bot, msg) => {
  const chatId = msg.chat.id;
  const text = msg.text ? msg.text.trim() : '';

  // Ignore commands starting with '/'
  if (text.startsWith('/')) return;

  try {
    // 1. Check if user is linked
    const user = await prisma.user.findUnique({
      where: { telegramId: String(chatId) },
    });

    if (!user) {
      return bot.sendMessage(
        chatId,
        '⚠️ Akun Anda belum terhubung. Silakan hubungkan melalui menu Pengaturan di Web Dashboard.'
      );
    }

    // 2. Fetch user's categories for keyword matching
    const categories = await prisma.category.findMany({
      where: {
        OR: [{ userId: user.id }, { isDefault: true }],
      },
    });

    // 3. Parse transaction details
    const parsedTx = nlpParser.parseTransactionText(text, categories);

    if (!parsedTx) {
      return bot.sendMessage(
        chatId,
        '🤷‍♂️ Pesan tidak dipahami. Pastikan mencantumkan deskripsi dan nominal.\n\nContoh:\n• `makan siang 25rb` (Pengeluaran)\n• `+5jt gaji bulanan` (Pemasukan)\n\nKetik /help untuk panduan.'
      );
    }

    // 4. Find user's default wallet
    const defaultWallet = await prisma.wallet.findFirst({
      where: { userId: user.id, isDefault: true },
    });

    if (!defaultWallet) {
      return bot.sendMessage(
        chatId,
        '❌ Anda belum memiliki Dompet Default. Silakan atur dompet default Anda di Web Dashboard.'
      );
    }

    // 5. Create transaction in DB
    const transaction = await transactionService.createTransaction(user.id, {
      amount: parsedTx.amount,
      type: parsedTx.type,
      description: parsedTx.description,
      note: `Dicatat via Telegram: "${text}"`,
      source: 'TELEGRAM_TEXT',
      walletId: defaultWallet.id,
      categoryId: parsedTx.categoryId,
    });

    // 6. Reply to user
    const typeLabel = transaction.type === 'INCOME' ? '📥 Pemasukan' : '📤 Pengeluaran';
    const responseMsg = `✅ *Berhasil dicatat!*\n\n` +
      `• *Tipe*: ${typeLabel}\n` +
      `• *Nominal*: ${formatRupiah(Number(transaction.amount))}\n` +
      `• *Deskripsi*: ${transaction.description}\n` +
      `• *Kategori*: ${transaction.category.name}\n` +
      `• *Dompet*: ${transaction.wallet.name}\n` +
      `• *Saldo Baru*: ${formatRupiah(Number(transaction.wallet.balance))}`;

    return bot.sendMessage(chatId, responseMsg, { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('Error processing telegram message:', error);
    return bot.sendMessage(
      chatId,
      `❌ Gagal menyimpan transaksi. Error: ${error.message || 'Internal Server Error'}`
    );
  }
};

module.exports = {
  handleTextMessage,
};
