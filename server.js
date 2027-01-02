const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Health check so https://kingtopup-backup.onrender.com/ doesn't 404
app.get("/", (req, res) => {
  res.status(200).json({ status: "ok", service: "King Topup Backend" });
});

// Matches BACKEND_URL = "https://kingtopup-backup.onrender.com/api/orders"
app.post("/api/orders", async (req, res) => {
  const {
    store = "King Topup",
    game,
    card,
    pack,
    price,
    playerId,
    method,
    trxId
  } = req.body || {};

  if (!game || !pack || !playerId || !method || !trxId) {
    return res.status(400).json({ error: "Missing required order fields." });
  }

  const order = {
    id: `KT-${Date.now().toString(36).toUpperCase()}`,
    store,
    game,
    card,
    pack,
    price,
    playerId,
    method,
    trxId,
    createdAt: new Date().toISOString()
  };

  console.log("NEW ORDER:", order);

  // Optional Telegram notification (set TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID in Render Env Vars)
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (botToken && chatId) {
    const message = [
      `👑 *${order.store} — New Order*`,
      `• Order ID: \`${order.id}\``,
      `• Game: ${order.game} (${order.card || "Topup"})`,
      `• Pack: ${order.pack} — ৳${order.price}`,
      `• Player ID: \`${order.playerId}\``,
      `• Method: ${order.method}`,
      `• TrxID: \`${order.trxId}\``
    ].join("\n");

    try {
      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: "Markdown"
        })
      });
    } catch (err) {
      console.error("Telegram notify failed:", err.message);
    }
  }

  return res.status(201).json({ ok: true, orderId: order.id });
});

app.listen(PORT, () => {
  console.log(`King Topup backend listening on port ${PORT}`);
});
