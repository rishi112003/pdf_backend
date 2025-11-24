const mongoose = require("mongoose");

const GuideSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },          // Main title
    subtitle: { type: String },                       // Short subtitle
    image: { type: String, required: true },          // Guide cover image URL
    pdfUrl: { type: String, required: true },         // PDF file URL
    price: { type: Number, required: true },          // ₹299, ₹349 etc
    rating: { type: Number, default: 0 },             // Avg rating (4.8)
    ratingCount: { type: Number, default: 0 },        // Total rating count (742)
    chapters: { type: Number, default: 0 },           // Number of chapters
    overview: { type: String },                       // Guide description
    category: { type: String },                       // Physics / Chemistry / Math
    tags: [String],                                    // topics: Mechanics, Optics, Algebra
  },
  { timestamps: true }
);

// Prevent OverwriteModelError in Next.js/Node
module.exports = mongoose.models.Guide || mongoose.model("Guide", GuideSchema);
