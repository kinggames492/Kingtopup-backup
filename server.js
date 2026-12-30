const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
}));
app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).send('Backend is up');
});

app.get('/api/tg-check', async (req, res) => {
  try {
    const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

    if (!token || !chatId) {
      return res.status(400).json({
        ok: false,
        hasToken: Boolean(token),
        hasChatId: Boolean(chatId),
      });
    }

    const tgRes = await fetch(`https://api.telegram.org/bot${token}/getMe`);
    const data = await tgRes.json();
    return res.status(tgRes.status).json({
      botCheck: data,
      chatIdPreview: String(chatId).slice(0, 3) + '...',
    });
  } catch (err) {
    console.error('TG check error:', err);
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/order', async (req, res) => {
  try {
    const order = req.body;
    console.log('ORDER HIT:', order);

    const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

    if (!token || !chatId) {
      console.error('Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID');
      return res.status(500).json({
        ok: false,
        error: 'Telegram env vars are missing on the server',
      });
    }

    const text = `New Order:\n${JSON.stringify(order, null, 2)}`;
    const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    });

    const tgData = await tgRes.text();
    if (!tgRes.ok) {
      console.error('Telegram API error:', tgRes.status, tgData);
      return res.status(502).json({
        ok: false,
        error: `Telegram rejected message (${tgRes.status})`,
        details: tgData,
      });
    }

    return res.status(200).json({ ok: true, message: 'Order sent to Telegram' });
  } catch (err) {
    console.error('Order handler error:', err);
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
