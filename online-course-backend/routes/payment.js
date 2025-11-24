const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");
require("dotenv").config();

const router = express.Router();

// ✅ Create order
router.post("/create-order", async (req, res) => {
  try {
    const { amount, currency } = req.body;

    console.log("🧩 RAZORPAY_KEY_ID:", process.env.RAZORPAY_KEY_ID);
    console.log("🧩 RAZORPAY_KEY_SECRET Loaded:", !!process.env.RAZORPAY_KEY_SECRET);

    const instance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const options = {
      amount: amount || 50000, // amount in paise (₹500)
      currency: currency || "INR",
      receipt: "receipt_" + Date.now(), // 🔥 required field
      notes: {
        purpose: "Online Course Payment",
      },
    };

    const order = await instance.orders.create(options);

    console.log("✅ Razorpay Order Created:", order);
    return res.status(200).json(order);
  } catch (error) {
    console.error("❌ Order creation failed:", error);
    return res.status(500).json({
      message: "Order creation failed",
      error: error.error?.description || error.message,
    });
  }
});

module.exports = router;
