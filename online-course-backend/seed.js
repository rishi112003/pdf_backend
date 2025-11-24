require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Course = require('./models/Course');
const Lesson = require('./models/Lesson');

(async () => {
  try {
    await connectDB();
    // cleanup
    await User.deleteMany({});
    await Course.deleteMany({});
    await Lesson.deleteMany({});

    // create admin
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash('adminpassword', salt);
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@example.com',
      password: hashed,
      role: 'admin',
      isPremium: true
    });
    console.log('Admin created:', admin.email, 'password: adminpassword');

    // create a sample course
    const course = await Course.create({
      title: 'Sample Course: Intro to Web',
      description: 'A demo course',
      author: admin._id,
      isPaid: true,
      price: 499
    });

    // create a premium lesson (pretend s3Key)
    const lesson = await Lesson.create({
      title: 'Lesson 1 - Premium Video',
      description: 'Premium content only',
      s3Key: 'videos/sample-video.mp4',
      notesS3Key: 'notes/sample-notes.pdf',
      isPremium: true,
      duration: 300
    });

    course.lessons.push(lesson._id);
    await course.save();

    console.log('Seed finished.');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
