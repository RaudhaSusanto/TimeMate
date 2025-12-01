import { processMessage } from "../agent/llmAgent.js";
import { addSchedule, getSchedules, deleteSchedule } from "../db/schedule.js";

export async function handleIncomingMessage(sock, msg) {
  try {
    const from = msg.key.remoteJid; 
    const userMessage = msg.message.conversation || msg.message.extendedTextMessage?.text;

    console.log("📩 Pesan diterima:", userMessage);

    // Analisis pesan dengan LLM
    const result = await processMessage(userMessage);

    console.log("🤖 Intent:", result.intent, result);

    let replyText = "";

    // HANDLE INTENT
    if (result.intent === "add_schedule") {
      if (!result.datetime) {
        replyText = "Maaf, aku tidak bisa memahami tanggal atau jamnya. Coba format lain ya!";
      } else {
        const newId = await addSchedule(from, result.text, result.datetime);
        replyText = `✨ Jadwal berhasil ditambahkan!\n\n📝 *${result.text}*\n📅 ${result.datetime}\n🆔 ID: ${newId}`;
      }
    }

    else if (result.intent === "get_schedule") {
      const rows = await getSchedules(from);

      if (rows.length === 0) {
        replyText = "Kamu belum punya jadwal apa pun 😊";
      } else {
        replyText = "📅 *Jadwalmu:*\n\n";
        rows.forEach(item => {
          replyText += `• ${item.text}\n  ⏰ ${item.datetime}\n  🆔 ${item.id}\n\n`;
        });
      }
    }

    else if (result.intent === "delete_schedule") {
      const success = await deleteSchedule(from, result.delete_id);

      replyText = success
        ? `Jadwal dengan ID ${result.delete_id} berhasil dihapus!`
        : `ID tidak ditemukan!`;
    }

    else {
      replyText = "Halo! Aku TimeMate 👋\nAku bisa bantu kamu mengatur jadwal.\n\nContoh perintah:\n• “Ingatkan aku besok kelas jam 7 pagi”\n• “Lihat jadwalku”\n• “Hapus jadwal 3”";
    }

    // KIRIM BALASAN
    await sock.sendMessage(from, { text: replyText });

  } catch (err) {
    console.error("Handler Error:", err);
  }
}
