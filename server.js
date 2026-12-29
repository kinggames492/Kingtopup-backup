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
