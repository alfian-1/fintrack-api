const prisma = require('../../config/prisma');

const handleStart = async (bot, msg, match) => {
  const chatId = msg.chat.id;
  const token = match[1] ? match[1].trim() : null;
  const username = msg.from.username || msg.from.first_name || '';

  if (token) {
    try {
      // Find the token
      const linkToken = await prisma.linkToken.findFirst({
        where: {
          token,
          used: false,
          expiresAt: { gte: new Date() },
        },
        include: { user: true },
      });

      if (!linkToken) {
        return bot.sendMessage(
          chatId,
          '❌ Token penghubung tidak valid atau sudah kedaluwarsa. Silakan generate ulang dari Pengaturan di Web Dashboard.'
        );
      }

      // Link Telegram account to User
      await prisma.$transaction([
        prisma.user.update({
          where: { id: linkToken.userId },
          data: {
            telegramId: String(chatId),
            telegramUsername: username,
          },
        }),
        prisma.linkToken.update({
          where: { id: linkToken.id },
          data: { used: true },
        }),
      ]);

      return bot.sendMessage(
        chatId,
        `✅ Akun berhasil terhubung!\n\nHalo *${linkToken.user.name}*, sekarang Anda bisa mencatat transaksi keuangan langsung lewat chat ini.\n\nCobalah ketik:\n\`makan siang 25rb\`\natau\n\`gaji 5jt\`\n\nKetik /help untuk panduan lengkap.`,
        { parse_mode: 'Markdown' }
      );
    } catch (error) {
      console.error('Error linking telegram:', error);
      return bot.sendMessage(chatId, '❌ Terjadi kesalahan saat menghubungkan akun. Silakan coba lagi nanti.');
    }
  }

  // Check if already linked
  const user = await prisma.user.findUnique({
    where: { telegramId: String(chatId) },
  });

  if (user) {
    return bot.sendMessage(
      chatId,
      `Halo *${user.name}*! Akun Anda sudah terhubung.\n\nKetik transaksi Anda langsung di sini (contoh: \`makan siang 25rb\`) atau ketik /help untuk daftar perintah.`,
      { parse_mode: 'Markdown' }
    );
  }

  return bot.sendMessage(
    chatId,
    `👋 Selamat datang di *AFINKAH Finance Bot*!\n\nUntuk memulai pencatatan keuangan lewat Telegram, Anda harus menghubungkan akun Telegram Anda terlebih dahulu:\n\n1. Login ke Web Dashboard AFINKAH Finance.\n2. Buka menu *Pengaturan*.\n3. Klik tombol *Hubungkan ke Telegram*.\n4. Klik link yang diberikan untuk kembali ke bot ini.`,
    { parse_mode: 'Markdown' }
  );
};

module.exports = {
  handleStart,
};
