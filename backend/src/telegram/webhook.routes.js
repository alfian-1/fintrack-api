const express = require('express');
const router = express.Router();
const bot = require('./bot');

router.post('/', (req, res) => {
  if (bot && typeof bot.processUpdate === 'function') {
    try {
      bot.processUpdate(req.body);
      return res.sendStatus(200);
    } catch (err) {
      console.error('Error processing Telegram update webhook:', err);
      return res.sendStatus(500);
    }
  }
  return res.status(503).json({ success: false, message: 'Telegram Bot is disabled or offline' });
});

module.exports = router;
