const mongoose = require('mongoose');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const formatCourse = require('../utils/formatCourse');
const { recalcEnrollment } = require('../utils/progress');

// POST /api/enroll   body: { courseId }   (student only)
exports.enroll = asyncHandler(async (req, res) => {
  const { courseId } = req.body;
  if (typeof courseId !== 'string' || !mongoose.isValidObjectId(courseId)) {
    throw new AppError('A valid courseId is required', 400);
  }

  const course = await Course.findById(courseId);
  if (!course) throw new AppError('Course not found', 404);

  if (await Enrollment.exists({ student: req.user._id, course: course._id })) {
    throw new AppError('You are already enrolled in this course', 400);
  }

  const enrollment = await Enrollment.create({ student: req.user._id, course: course._id });

  res.status(201).json({
    message: `You are now enrolled in "${course.title}"`,
    enrollment: { _id: enrollment._id, course: course._id, progress: enrollment.progress },
  });
});

// GET /api/my-courses   (student only) - enrolled courses with progress
exports.getMyCourses = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate({ path: 'course', populate: { path: 'instructor', select: 'name' } })
    .sort({ createdAt: -1 });

  res.json(
    enrollments
      .filter((e) => e.course) // skip if the course was deleted
      .map((e) => ({
        _id: e._id,
        progress: e.progress,
        completedCount: e.completedLessons.length,
        enrolledAt: e.createdAt,
        course: formatCourse(e.course),
      }))
  );
});

// PUT /api/my-courses/:courseId/lessons/:lessonId   body: { completed: true|false }
exports.setLessonComplete = asyncHandler(async (req, res) => {
  const { courseId, lessonId } = req.params;
  const { completed } = req.body;
  if (typeof completed !== 'boolean') throw new AppError('"completed" must be true or false', 400);

  const enrollment = await Enrollment.findOne({ student: req.user._id, course: courseId });
  if (!enrollment) throw new AppError('You are not enrolled in this course', 403);

  const course = await Course.findById(courseId);
  if (!course) throw new AppError('Course not found', 404);
  if (!course.lessons.id(lessonId)) throw new AppError('Lesson not found', 404);

  const already = enrollment.completedLessons.some((id) => String(id) === lessonId);
  if (completed && !already) enrollment.completedLessons.push(lessonId);
  if (!completed && already) {
    enrollment.completedLessons = enrollment.completedLessons.filter((id) => String(id) !== lessonId);
  }

  recalcEnrollment(enrollment, course);
  await enrollment.save();

  res.json({
    progress: enrollment.progress,
    completedLessons: enrollment.completedLessons.map(String),
  });
});
