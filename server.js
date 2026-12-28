const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Health check route
app.get('/', (req, res) => {
  res.json({
    status: 'Kingtopup backend running',
    mode: process.env.TELEGRAM_TOKEN ? 'manual-telegram' : 'mock'
  });
});

// Order route
app.post('/api/topup', async (req, res) => {
  try {
    const { uid, pack, trxId, senderNote } = req.body;

    if (!uid || !pack) {
      return res.status(400).json({ error: 'UID and Pack are required.' });
    }

    const orderId = 'KT-' + Date.now();
    const token = process.env.TELEGRAM_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    // Send order alert to your private Telegram
    if (token && chatId) {
      const message =
        `🛒 New Kingtopup Order!\n` +
        `Order ID: ${orderId}\n` +
        `UID: ${uid}\n` +
        `Pack: ${pack}\n` +
        `TrxID: ${trxId || 'Not provided'}\n` +
        `Note: ${senderNote || 'None'}`;

      const tgRes = await fetch(
        `https://api.telegram.org/bot${token}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: message
          })
        }
      );

      const tgData = await tgRes.json();
      if (!tgData.ok) {
        console.error('Telegram error:', tgData.description);
      }
    } else {
      console.log('MOCK ORDER:', { orderId, uid, pack, trxId, senderNote });
    }

    return res.json({
      success: true,
      orderId,
      message: 'Order received! Check your Telegram/DM for payment details.'
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
