const express = require("express");
const router = express.Router();
const Vital = require("../models/Vital");

// Add vitals
router.post("/", async (req, res) => {
  const vital = new Vital(req.body);
  await vital.save();

  // emit real-time update
  req.io.emit("vitalsUpdated");

  res.json(vital);
});

// Get vitals by patient
router.get("/:patientId", async (req, res) => {
  const vitals = await Vital.find({
    patientId: req.params.patientId
  }).sort({ createdAt: -1 });

  res.json(vitals);
});

module.exports = router;