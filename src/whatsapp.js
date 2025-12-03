// src/whatsapp.js
import pkg from "whatsapp-web.js";
import qrcode from "qrcode-terminal";
import db from "./db/index.js";
import { handleSchedule } from "./whatsapp/client.js";

const { Client, LocalAuth } = pkg;

let WA_CLIENT = null;

export function initWhatsApp() {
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

  client.on("ready", () => {
    console.log("WhatsApp Bot Connected!");
  });

  client.on("message", async (msg) => {
    const raw = (msg.body || "").trim();
    const text = raw.toLowerCase();

    try {
      // Command sederhana
      if (text === "halo" || text === "hi") {
        msg.reply("Halo! Aku TimeMate. Mau bantu simpan jadwal atau lihat jadwal?");
        return;
      }

      if (text.startsWith("lihat jadwal")) {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        const res = await db.query(
          "SELECT * FROM schedules WHERE user_id=$1 AND datetime BETWEEN $2 AND $3 ORDER BY datetime",
          [msg.from, todayStart.toISOString(), todayEnd.toISOString()]
        );

        if (res.rows.length === 0) {
          msg.reply("Tidak ada jadwal hari ini.");
        } else {
          const list = res.rows
            .map((r) => `- ${new Date(r.datetime).toLocaleString()} : ${r.text}`)
            .join("\n");
          msg.reply(`Jadwal hari ini:\n${list}`);
        }
        return;
      }

      if (text.startsWith("hapus jadwal")) {
        if (text.includes("semua")) {
          await db.query("DELETE FROM schedules WHERE user_id=$1", [msg.from]);
          msg.reply("Semua jadwal dihapus.");
          return;
        }
        const m = raw.match(/\d+/);
        if (m) {
          const id = parseInt(m[0], 10);
          await db.query("DELETE FROM schedules WHERE user_id=$1 AND id=$2", [msg.from, id]);
          msg.reply(`Jadwal ${id} dihapus.`);
          return;
        }
      }

      // Parsing otomatis jika ada kata kunci
      const keywords = ["besok", "hari ini", "jam", "pukul", "meeting", "kelas", "kuliah", "presentasi", "janji"];
      if (keywords.some((k) => text.includes(k))) {
        await handleSchedule(msg, raw);
        return;
      }

      // fallback
      msg.reply(
        "Maaf, saya tidak paham. Contoh masukan yang bisa:\n- 'Besok jam 7 pagi ada kuliah'\n- 'lihat jadwal'\n- 'hapus jadwal 3'"
      );
    } catch (err) {
      console.error("Message handler error:", err);
      msg.reply("Terjadi kesalahan saat memproses pesan.");
    }
  });

  client.initialize();

  return client;
}

// Fungsi util untuk scheduler/reminder
export function sendWhatsAppMessage(to, text) {
  if (!WA_CLIENT) {
    console.error("WA client belum inisialisasi");
    return;
  }
  WA_CLIENT.sendMessage(to, text).catch((err) => console.error("Gagal kirim WA:", err));
}
