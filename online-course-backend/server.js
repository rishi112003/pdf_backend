require("dotenv").config();
const express = require('express');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

// Connect MongoDB
connectDB();

const app = express();

// Middlewares
app.use(express.json());
app.use(cookieParser());
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 100,
  })
);

// Import Routes
const authRoutes = require('./routes/auth');
const courseRoutes = require('./routes/Courses');
const lessonRoutes = require('./routes/lessons');
const paymentRoutes = require('./routes/payment');
const pdfRoutes = require('./routes/pdf');
const guideRoutes = require('./routes/guides');      // NEW
const purchaseRoutes = require('./routes/purchase'); // NEW

// Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/lessons', lessonRoutes);
// app.use('/api/payment', paymentRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/api/guides', guideRoutes);         // NEW
app.use('/api/purchase', purchaseRoutes);    // NEW
app.use("/api/payment", require("./routes/payment"));

app.get('/', (req, res) => res.send('Online course backend up'));

// Server Start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
