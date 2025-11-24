const express = require("express");
const router = express.Router();
const Guide = require("../models/Guide");
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");


// ======================
// 1) Upload Guide PDF
// ======================
router.post("/upload", upload.single("pdf"), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: "No file uploaded" });

        const { title, subject, price, chapters, tags } = req.body;

        const guide = await Guide.create({
            title,
            subject,
            price,
            chapters,
            tags: JSON.parse(tags),
            pdfUrl: `/uploads/${req.file.filename}`
        });

        res.json({ message: "Guide uploaded", guide });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// ======================
// 2) Get All Guides (Browse page)
// ======================
router.get("/", async (req, res) => {
    const guides = await Guide.find().select("-pdfUrl -purchasedBy");
    res.json(guides);
});


// ======================
// 3) Purchase Guide (Add user to purchased list)
// ======================
router.post("/purchase/:id", auth, async (req, res) => {
    try {
        const guide = await Guide.findById(req.params.id);

        if (!guide) return res.status(404).json({ error: "Guide not found" });

        if (guide.purchasedBy.includes(req.user.id)) {
            return res.json({ message: "Already purchased" });
        }

        guide.purchasedBy.push(req.user.id);
        await guide.save();

        res.json({ message: "Guide purchased successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// ======================
// 4) View Guide (NO DOWNLOAD)
// ======================
router.get("/view/:id", auth, async (req, res) => {
    try {
        const guide = await Guide.findById(req.params.id);

        if (!guide) return res.status(404).json({ error: "Guide not found" });

        const isPurchased = guide.purchasedBy.includes(req.user.id);

        if (!isPurchased) {
            return res.status(403).json({ message: "You must purchase to view this guide" });
        }

        res.sendFile(guide.pdfUrl, { root: "." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


module.exports = router;
