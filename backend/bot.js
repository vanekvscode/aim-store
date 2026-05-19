import dns from "dns";
dns.setDefaultResultOrder("ipv4first");
const BOT_TOKEN = "8227844495:AAGtKpcQxeCVkdIzr_y2jmbUgmmBQCABAV0";

export async function sendOrder(tgId, message) {
  const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
  console.log("BOT TOKEN:", process.env.BOT_TOKEN);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: tgId,
      text: message
    })
  });

  const data = await res.json();
  console.log("TG RESPONSE FULL:", data);

  if (!data.ok) {
    throw new Error(data.description || "Telegram error");
  }
}