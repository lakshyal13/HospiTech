const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config({ path: __dirname + "/.env" });


const app = express();

app.use(cors());
app.use(express.json());

// ✅ serve frontend
app.use(express.static(path.join(__dirname, "../public")));

// models
const Patient = require("./models/Patient");
const Vital = require("./models/Vital");

// ================= ROUTES =================

// add patient
app.post("/api/patients", async (req, res) => {
  const patient = new Patient(req.body);
  await patient.save();
  res.json(patient);
});

// get patients
app.get("/api/patients", async (req, res) => {
  const data = await Patient.find();
  res.json(data);
});

// add vitals
app.post("/api/vitals", async (req, res) => {
  const vital = new Vital(req.body);
  await vital.save();
  res.json(vital);
});

// get vitals
app.get("/api/vitals/:id", async (req, res) => {
  const data = await Vital.find({ patientId: req.params.id });
  res.json(data);
});

// ================= DB =================
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// ================= START =================
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});

console.log("MONGO_URI:", process.env.MONGO_URI);

// DELETE patient
app.delete("/api/patients/:id", async (req, res) => {
  await Patient.findByIdAndDelete(req.params.id);

  // also delete vitals of that patient
  await Vital.deleteMany({ patientId: req.params.id });

  res.json({ message: "Patient deleted" });
});