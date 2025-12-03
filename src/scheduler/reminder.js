import { getSchedulesForReminder, markNotified } from "../db/schedule.js";
import { sendWhatsAppMessage } from "../whatsapp.js";

const CHECK_INTERVAL_MS = 60 * 1000;

export function startReminderWorker() {
  console.log("Reminder worker started.");

  setInterval(async () => {
    const now = new Date();

    try {
      // 30 menit
      const t30 = new Date(now.getTime() + 30 * 60 * 1000);
      const rows30 = await getSchedulesForReminder(now, t30, "30min");
      for (const row of rows30) {
        sendWhatsAppMessage(row.user_id, `⏰ Jadwal 30 menit lagi:\n${new Date(row.datetime).toLocaleString()}\n${row.text}`);
        await markNotified(row.id, "30min");
      }

      // 10 menit
      const t10 = new Date(now.getTime() + 10 * 60 * 1000);
      const rows10 = await getSchedulesForReminder(now, t10, "10min");
      for (const row of rows10) {
        sendWhatsAppMessage(row.user_id, `⏰ Jadwal 10 menit lagi:\n${new Date(row.datetime).toLocaleString()}\n${row.text}`);
        await markNotified(row.id, "10min");
      }

      // On-time
      const tNow = new Date(now.getTime() + 60 * 1000);
      const rowsNow = await getSchedulesForReminder(now, tNow, "on_time");
      for (const row of rowsNow) {
        sendWhatsAppMessage(row.user_id, `📣 Waktunya sekarang:\n${new Date(row.datetime).toLocaleString()}\n${row.text}`);
        await markNotified(row.id, "on_time");
      }

    } catch (err) {
      console.error("Reminder error:", err);
    }
  }, CHECK_INTERVAL_MS);
}
