const express = require('express');
const {
  getCourses,
  getInstructorCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  addLesson,
  deleteLesson,
  getLessonFile,
  getCourseStudents,
} = require('../controllers/courseController');
const { protect, optionalAuth, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

router.get('/', getCourses);
router.get('/mine', protect, authorize('instructor'), getInstructorCourses); // above '/:id'
router.get('/:id', optionalAuth, getCourseById);

router.post('/', protect, authorize('instructor'), createCourse);
router.put('/:id', protect, authorize('instructor', 'admin'), updateCourse);
router.delete('/:id', protect, authorize('instructor', 'admin'), deleteCourse);

// lessons - auth runs BEFORE multer so strangers can't upload files
router.post('/:id/lessons', protect, authorize('instructor', 'admin'), upload.single('file'), addLesson);
router.delete('/:id/lessons/:lessonId', protect, authorize('instructor', 'admin'), deleteLesson);
router.get('/:id/lessons/:lessonId/file', protect, getLessonFile);
router.get('/:id/students', protect, authorize('instructor', 'admin'), getCourseStudents);

module.exports = router;
