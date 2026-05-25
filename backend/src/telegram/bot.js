const TelegramBot = require('node-telegram-bot-api');
const { handleStart } = require('./handlers/start.handler');
const { handleSaldo, handleLaporan, handleHelp } = require('./handlers/info.handler');
const { handleTextMessage } = require('./handlers/text.handler');

const token = process.env.TELEGRAM_BOT_TOKEN;
let bot;

if (!token) {
  console.warn('Warning: TELEGRAM_BOT_TOKEN is not defined in environment variables. Telegram Bot features will be disabled.');
} else {
  const isProd = process.env.NODE_ENV === 'production' || process.env.TELEGRAM_WEBHOOK_URL;

  if (isProd) {
    // Webhook mode
    console.log('Telegram Bot: Initializing in Webhook Mode.');
    bot = new TelegramBot(token, { polling: false });
    
    // Set Webhook if URL is provided
    if (process.env.TELEGRAM_WEBHOOK_URL) {
      bot.setWebHook(process.env.TELEGRAM_WEBHOOK_URL)
        .then(() => console.log(`Telegram Bot: Webhook successfully set to ${process.env.TELEGRAM_WEBHOOK_URL}`))
        .catch((err) => console.error('Telegram Bot: Failed to set webhook:', err));
    }
  } else {
    // Polling mode (for local dev)
    console.log('Telegram Bot: Initializing in Polling Mode.');
    bot = new TelegramBot(token, { polling: true });
  }

  // Register command handlers
  bot.onText(/\/start(?:\s+(.+))?/, (msg, match) => handleStart(bot, msg, match));
  bot.onText(/\/saldo/, (msg) => handleSaldo(bot, msg));
  bot.onText(/\/laporan/, (msg) => handleLaporan(bot, msg));
  bot.onText(/\/help/, (msg) => handleHelp(bot, msg));

  // Handle standard transaction text messages
  bot.on('message', (msg) => {
    // Ensure it's not a command
    if (msg.text && !msg.text.startsWith('/')) {
      handleTextMessage(bot, msg);
    }
  });

  bot.on('polling_error', (error) => {
    console.error('Telegram Bot Polling Error:', error);
  });
}

module.exports = bot;
