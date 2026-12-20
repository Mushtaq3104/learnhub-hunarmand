const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const requestLogger = require('./middleware/requestLogger');

const app = express();

app.use(helmet()); // sets safe HTTP headers
app.use(
  cors({
    origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((s) => s.trim()),
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(requestLogger); // prints one line per API request in the terminal

// The assignment lists the endpoints WITHOUT a prefix (GET /courses, POST /login ...),
// so every one of them works both ways:
//   /api/courses  (what the React app calls)   and   /courses  (exactly as in the question)
['/api', ''].forEach((prefix) => {
  app.use(`${prefix}/`, authRoutes);              // register, login, me
  app.use(`${prefix}/`, enrollmentRoutes);        // enroll, my-courses
  app.use(`${prefix}/courses`, courseRoutes);     // courses CRUD, lessons, students
});
app.use('/api/admin', adminRoutes);               // admin only (protected as a whole)

app.use('/api', notFound);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
