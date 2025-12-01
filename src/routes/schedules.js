const express = require('express');
const router = express.Router();
const db = require('../db/index');

// GET all schedules
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM schedules');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).send('Server error');
  }
});

module.exports = router;
