const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const PdfFile = require('../models/pdf');
const Guide = require('../models/guide');
const Purchase = require('../models/Purchase');
const auth = require('../Middleware/auth'); // must set req.user

const router = express.Router();

// Upload directory
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// Multer setup (diskStorage)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const fileFilter = (req, file, cb) => {
  // allow if pdf or file has .pdf name
  if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files allowed'), false);
  }
};
const upload = multer({ storage, fileFilter });

// ---------------------------------------------------
// POST: Upload PDF and attach to a Guide (admin)
// Body: form-data => pdf (file), title, description, price
// Protect with auth in case you want only admins — here we require auth
// ---------------------------------------------------
router.post("/upload", upload.single("pdf"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const buffer = fs.readFileSync(req.file.path);

    let text = "";
    try {
      const data = await pdfParse(buffer);
      text = data.text;
    } catch (err) {
      console.log("pdf-parse failed:", err.message);
    }

    // 🔥 Create URL for preview
    const pdfUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    // 🔥 Save to DB
    const saved = await PdfFile.create({
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      textExtract: text,
      pdfUrl: pdfUrl
    });

    res.json({
      message: "PDF uploaded successfully",
      file: saved
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ---------------------------------------------------
// GET: View/Preview PDF only if user purchased the guide
// route: /api/pdf/view/:guideId
// require auth so we know the user
// ---------------------------------------------------
router.get('/view/:guideId', auth, async (req, res) => {
  try {
    const guideId = req.params.guideId;
    const guide = await Guide.findById(guideId).populate('pdfFile');
    if (!guide) return res.status(404).json({ error: 'Guide not found' });

    // check purchase
    const purchased = await Purchase.findOne({ user: req.user._id, guide: guideId });
    if (!purchased) return res.status(403).json({ error: 'You must purchase this guide to view it' });

    const pdf = guide.pdfFile;
    if (!pdf) return res.status(404).json({ error: 'No PDF attached to this guide' });

    const filePath = path.join(uploadDir, pdf.filename);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'PDF missing on server' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline'); // preview in browser
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
