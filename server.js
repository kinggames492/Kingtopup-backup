const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors({ origin: '*' }));

const PORT = process.env.PORT || 3000;

// Allow your GitHub Pages frontend to call this server
app.use(cors({
  origin: ['https://smmasrur.github.io', 'http://localhost:3000', 'http://127.0.0.1:5500'],
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json());

// Quick health check route
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Kingtopup backend is live' });
});

// Order route that sends to Telegram
app.get('/', (req, res) => {
  res.status(200).send('Backend is up');
});

app.post('/api/order', async (req, res) => {
  try {
    const body = req.body || {};
const uid = body.uid || body.playerUid;
const phone = body.phone || body.senderNumber || body.whatsapp;
const pkg = body.package || body.pkg;
const price = body.price;
const method = body.method || body.paymentMethod;
const trxId = body.trxId || body.transactionId;

    

    if (!uid || !phone || !pkg) {
      return res.status(400).json({ error: 'Missing required order fields.' });
    }

    const token = process.env.TELEGRAM_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
      return res.status(500).json({ error: 'Telegram credentials are missing on Render.' });
    }

    const message =
      `🔥 New Kingtopup Order!\n` +
      `• UID: ${uid}\n` +
      `• WhatsApp: ${phone}\n` +
      `• Package: ${pkg} (৳${price || '?'})\n` +
      `• Method: ${method || 'Not selected'}\n` +
      `• TrxID: ${trxId || 'Pending (WhatsApp)'}`;

    const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: message })
    });

    const tgData = await tgRes.json();
    if (!tgRes.ok || !tgData.ok) {
      return res.status(502).json({ error: tgData.description || 'Telegram API failed.' });
    }

    res.json({ ok: true, message: 'Order sent to Telegram!' });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Server error.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
