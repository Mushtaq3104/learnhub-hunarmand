const express = require('express');
const { enroll, getMyCourses, setLessonComplete } = require('../controllers/enrollmentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/enroll', protect, authorize('student'), enroll);
router.get('/my-courses', protect, authorize('student'), getMyCourses);
router.put('/my-courses/:courseId/lessons/:lessonId', protect, authorize('student'), setLessonComplete);

module.exports = router;
