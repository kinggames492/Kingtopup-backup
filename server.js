const express = require('express');
const cors = require('cors');

const app = express();
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors()); // <-- paste right here (before routes)
app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).send('Backend is up');
});

// your app.post('/api/order', ...) stays below this

const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json());

app.get('/', (req, res) => {
  app.get('/api/tg-check', async (req, res) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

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
});

  res.status(200).send('Backend is up');
});

app.post('/api/order', async (req, res) => {
  try {
    const order = req.body;
    console.log('Received order:', order);

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (token && chatId) {
      const text = `New Order:\n${JSON.stringify(order, null, 2)}`;
      const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text }),
      });

      if (!tgRes.ok) {
        console.error('Telegram API error:', await tgRes.text());
      }
    }

    return res.status(200).json({ ok: true, message: 'Order received' });
  } catch (err) {
    console.error('Order handler error:', err);
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
