import express from "express";
import { sendOrder } from "./bot.js";
import dotenv from "dotenv";
import fs from "fs";
import { fileURLToPath } from "url";
import path from "path";
dotenv.config();
const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  next();
});

app.post("/order", async (req, res) => {
  const { tgId, message } = req.body;

  if (!tgId || !message) {
    return res.status(400).json({ error: "Invalid data" });
  }

  const newOrder = {
    id: Date.now(),
    tgId,
    message,
    createdAt: new Date().toISOString()
  };

  try {
    // читаем старые заказы
    let orders = [];
    if (fs.existsSync(ordersPath)) {
      const data = fs.readFileSync(ordersPath, "utf-8");
      orders = JSON.parse(data || "[]");
    }

    // добавляем новый
    orders.push(newOrder);

    // сохраняем
    fs.writeFileSync(ordersPath, JSON.stringify(orders, null, 2));

    // отправляем в Telegram
    await sendOrder(tgId, message);

    res.json({ ok: true });
  } catch (err) {
    console.error("ORDER ERROR:", err);
    res.status(500).json({ error: "Order failed" });
  }
});

app.listen(3000, () => {
  console.log("✅ Backend running on http://localhost:3000");
});
// Путь к файлу заказов
const ordersPath = path.join(__dirname, "orders.json");

// Получение всех заказов
app.get("/admin/orders", (req, res) => {
  fs.readFile(ordersPath, "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Failed to load orders" });
    }

    const orders = JSON.parse(data);
    res.json(orders);
  });
});