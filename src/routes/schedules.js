// src/routes/schedules.js
import express from "express";
import {
  addSchedule,
  getSchedules,
  getSchedulesByDate,
  deleteSchedule,
  getFreeSlots
} from "../db/schedule.js";

const router = express.Router();

/**
 * GET /schedules?user=xxx
 * GET /schedules?user=xxx&date=2025-02-03
 * GET /schedules?user=xxx&free=true&date=2025-02-03
 */
router.get("/", async (req, res) => {
  const { user, date, free } = req.query;

  if (!user) {
    return res.status(400).json({
      error: "User ID (WhatsApp number) wajib diisi."
    });
  }

  try {
    // ---------------------------
    // FREE TIME CHECKER
    // ---------------------------
    if (free === "true") {
      if (!date)
        return res.status(400).json({ error: "Parameter ?date= wajib untuk free slot" });

      const slots = await getFreeSlots(user, date);
      return res.json({ user, date, free_slots: slots });
    }

    // ---------------------------
    // GET SCHEDULE BY DATE
    // ---------------------------
    if (date) {
      const rows = await getSchedulesByDate(user, date);
      return res.json({ user, date, schedules: rows });
    }

    // ---------------------------
    // GET ALL SCHEDULES
    // ---------------------------
    const rows = await getSchedules(user);
    res.json({ user, schedules: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal mengambil data jadwal" });
  }
});

/**
 * POST /schedules
 * Body: { user, text, schedule_time }
 */
router.post("/", async (req, res) => {
  const { user, text, schedule_time } = req.body;

  if (!user || !text || !schedule_time) {
    return res.status(400).json({
      error: "Field user, text, schedule_time wajib diisi."
    });
  }

  try {
    const result = await addSchedule(user, text, schedule_time);
    res.json({
      message: "Jadwal berhasil ditambahkan",
      schedule: result
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal menambahkan jadwal" });
  }
});

/**
 * DELETE /schedules/:id?user=xxx
 */
router.delete("/:id", async (req, res) => {
  const scheduleId = req.params.id;
  const { user } = req.query;

  if (!user)
    return res.status(400).json({ error: "User ID wajib diisi." });

  try {
    const success = await deleteSchedule(user, scheduleId);

    if (!success)
      return res.status(404).json({ error: "Jadwal tidak ditemukan / bukan milik user ini." });

    res.json({ message: "Jadwal berhasil dihapus." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal menghapus jadwal" });
  }
});

export default router;
