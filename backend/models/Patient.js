const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema({
  name: String,
  age: Number,
  gender: String,
  contact: String,
  bloodGroup: String,
  ward: String,
  diagnosis: String,
}, { timestamps: true });

module.exports = mongoose.model("Patient", patientSchema);