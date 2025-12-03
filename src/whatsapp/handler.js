import { processUserMessage } from "../agent/llmAgent.js";
import {
  addSchedule,
  deleteSchedule,
  getSchedules,
} from "../db/schedule.js";
import { sendMessageWhatsApp } from "./client.js";

// -------------------------------------------------
// HANDLE INCOMING MESSAGE
// -------------------------------------------------
export async function handleIncomingMessage(sock, message) {
  try {
    const msg = message.messages[0];
    if (!msg.message) return;

    const from = msg.key.remoteJid;
    const sender = from.replace("@s.whatsapp.net", "");
    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      "";

    if (!text.trim()) return;

    console.log("📩 Pesan diterima dari", sender, ":", text);

    // ---------------------------------------------
    // STEP 1: Kirim ke LLM untuk diproses
    // ---------------------------------------------
    const llmResult = await processUserMessage(sender, text);

    // llmResult akan berupa:
    // {
    //   action: "add" | "delete" | "list" | "free" | "none"
    //   text: "rincian agenda"
    //   datetime: "2025-01-15T08:00:00"
    //   scheduleId: 1
    // }

    if (!llmResult || llmResult.action === "none") {
      return sendMessageWhatsApp(sender, llmResult.response ??
        "Maaf, aku tidak memahami maksudmu.");
    }

    // ---------------------------------------------
    // STEP 2: Jalankan perintah sesuai aksi
    // ---------------------------------------------
    switch (llmResult.action) {
      case "add": {
        const scheduleId = await addSchedule(
          sender,
          llmResult.text,
          llmResult.datetime
        );

        return sendMessageWhatsApp(
          sender,
          `📌 Jadwal berhasil ditambahkan!\n\n` +
            `📝 *${llmResult.text}*\n` +
            `⏰ ${new Date(llmResult.datetime).toLocaleString()}\n` +
            `🆔 ID: ${scheduleId}`
        );
      }

      case "delete": {
        const success = await deleteSchedule(sender, llmResult.scheduleId);

        if (!success) {
          return sendMessageWhatsApp(sender, "ID tersebut tidak ditemukan.");
        }

        return sendMessageWhatsApp(sender, "❌ Jadwal berhasil dihapus.");
      }

      case "list": {
        const schedules = await getSchedules(sender);

        if (schedules.length === 0) {
          return sendMessageWhatsApp(sender, "📭 Kamu tidak punya jadwal.");
        }

        let result = "📅 *Daftar Jadwalmu:*\n\n";

        schedules.forEach((s, i) => {
          result += `#${s.id}\n📝 ${s.text}\n⏰ ${new Date(
            s.datetime
          ).toLocaleString()}\n\n`;
        });

        return sendMessageWhatsApp(sender, result);
      }

      case "free": {
        const schedules = await getSchedules(sender);

        const targetDate = new Date(llmResult.date).toDateString();

        const items = schedules.filter(
          (s) => new Date(s.datetime).toDateString() === targetDate
        );

        if (items.length === 0) {
          return sendMessageWhatsApp(
            sender,
            `📌 Hari tersebut (*${targetDate}*) kosong.`
          );
        }

        let result = `📅 Jadwal pada *${targetDate}*:\n\n`;
        items.forEach((s) => {
          result += `- ${new Date(s.datetime).toLocaleTimeString()} → ${s.text}\n`;
        });

        return sendMessageWhatsApp(sender, result);
      }

      default:
        return sendMessageWhatsApp(
          sender,
          "Maaf, perintah tidak dimengerti."
        );
    }
  } catch (err) {
    console.error("❌ Handler error:", err);
  }
}
