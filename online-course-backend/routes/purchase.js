const express = require('express');
const router = express.Router();
const Purchase = require('../models/Purchase');
const Guide = require('../models/Guide');
const auth = require('../Middleware/auth');

// POST /api/purchase/buy
// Body: { guideId }
// In real app: create order with Razorpay and after successful payment create record
router.post('/buy', auth, async (req, res) => {
  try {
    const { guideId, paymentId } = req.body;
    if (!guideId) return res.status(400).json({ error: 'guideId required' });

    const guide = await Guide.findById(guideId);
    if (!guide) return res.status(404).json({ error: 'Guide not found' });

    // check if already purchased
    const exists = await Purchase.findOne({ user: req.user._id, guide: guideId });
    if (exists) return res.status(400).json({ error: 'Already purchased' });

    const purchase = await Purchase.create({
      user: req.user._id,
      guide: guideId,
      amount: guide.price,
      paymentId: paymentId || null,
      status: 'completed'
    });

    res.json({ message: 'Purchase successful', purchase });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
