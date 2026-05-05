const mongoose = require("mongoose");

const vitalSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Patient"
  },
  bp: String,
  o2: Number,
  sugar: Number,
  hr: Number,
  notes: String,
}, { timestamps: true });

module.exports = mongoose.model("Vital", vitalSchema);