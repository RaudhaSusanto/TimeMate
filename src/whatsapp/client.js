// src/whatsapp/client.js
import pkg from "whatsapp-web.js";
const { Client, LocalAuth } = pkg;
import qrcode from "qrcode-terminal";
import * as chrono from "chrono-node";
import pool from "../db/index.js";

let WA_CLIENT = null;

export function initWhatsAppClient() {
  const client = new Client({
    authStrategy: new LocalAuth({ clientId: "timemate" }),
    puppeteer: { headless: true },
  });

  WA_CLIENT = client;

  // QR code untuk login
  client.on("qr", (qr) => {
    console.log("QR code generated, scan dengan WhatsApp:");
    qrcode.generate(qr, { small: true });
  });

  client.on("ready", () => console.log("WhatsApp Bot Connected!"));

  // Handler pesan
  client.on("message", async (msg) => {
    const raw = (msg.body || "").trim();
    const text = raw.toLowerCase();

    try {
      // Command "lihat jadwal"
      if (text.startsWith("lihat jadwal")) {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        const res = await pool.query(
          "SELECT id, text, datetime FROM schedules WHERE user_text_id=$1 AND datetime BETWEEN $2 AND $3 ORDER BY datetime",
          [msg.from, todayStart.toISOString(), todayEnd.toISOString()]
        );

        if (res.rows.length === 0) {
          msg.reply("Tidak ada jadwal hari ini.");
        } else {
          const list = res.rows
            .map((r) => `- ${new Date(r.datetime).toLocaleString()}: ${r.text}`)
            .join("\n");
          msg.reply(`Jadwal hari ini:\n${list}`);
        }
        return;
      }

      // Command "hapus jadwal"
      if (text.startsWith("hapus jadwal")) {
        if (text.includes("semua")) {
          await pool.query("DELETE FROM schedules WHERE user_text_id=$1", [msg.from]);
          msg.reply("Semua jadwal dihapus.");
          return;
        }
        const m = raw.match(/\d+/);
        if (m) {
          const id = parseInt(m[0], 10);
          await pool.query("DELETE FROM schedules WHERE user_text_id=$1 AND id=$2", [msg.from, id]);
          msg.reply(`Jadwal ${id} dihapus.`);
          return;
        }
      }

      // Auto-parse jadwal berdasarkan kata kunci
      const keywords = ["besok","hari ini","jam","pukul","meeting","kelas","kuliah","presentasi","janji"];
      if (keywords.some((k) => text.includes(k))) {
        await handleSchedule(msg, raw);
        return;
      }

      // Fallback
      msg.reply(
        "Contoh perintah yang bisa digunakan:\n" +
        "- 'besok jam 7 pagi ada kuliah'\n" +
        "- 'lihat jadwal'\n" +
        "- 'hapus jadwal 3'"
      );
    } catch (err) {
      console.error("Message handler error:", err);
      msg.reply("Terjadi kesalahan saat memproses pesan.");
    }
  });

  client.initialize();
  return client;
}

// Fungsi untuk reminder/kirim WA
export function sendWhatsAppMessage(to, text) {
  if (!WA_CLIENT) return console.error("WA client belum siap");
  WA_CLIENT.sendMessage(to, text).catch((err) => console.error(err));
}

// Parse jadwal otomatis & simpan ke database
export async function handleSchedule(msg, text) {
  try {
    const results = chrono.parse(text);
    if (!results.length) {
      msg.reply("Tidak mengerti tanggal/jamnya.");
      return;
    }

    const dt = results[0].start.date();
    const description = text;

    await pool.query(
      "INSERT INTO schedules (user_text_id, text, datetime) VALUES ($1, $2, $3)",
      [msg.from, description, dt.toISOString()]
    );

    msg.reply(`Jadwal tersimpan: ${dt.toLocaleString()} - ${description}`);
  } catch (err) {
    console.error("handleSchedule error:", err);
    msg.reply("Gagal menyimpan jadwal.");
  }
}
