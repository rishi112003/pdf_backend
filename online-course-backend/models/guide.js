const mongoose = require("mongoose");

const GuideSchema = new mongoose.Schema({
  title: { type: String, required: true },
  pdfUrl: { type: String, required: true },
  price: { type: Number, default: 0 }
});

// ✔ FIX OverwriteModelError
module.exports = mongoose.models.Guide || mongoose.model("Guide", GuideSchema);
