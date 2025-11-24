const mongoose = require('mongoose');

const PdfFileSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
  textExtract: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PdfFile', PdfFileSchema);
