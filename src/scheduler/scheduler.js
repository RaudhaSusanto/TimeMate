import { startReminderWorker } from "./reminder.js";

export function initScheduler() {
  startReminderWorker();
}
