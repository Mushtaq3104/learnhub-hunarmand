const fs = require('fs');
const path = require('path');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const formatCourse = require('../utils/formatCourse');
const { str } = require('../utils/validate');
const { recalcCourseProgress } = require('../utils/progress');
const { deleteCourseCascade } = require('../utils/cascade');
const { UPLOAD_DIR, removeFile } = require('../middleware/upload');

// ---------- helpers ----------
const ownerId = (course) => String(course.instructor._id || course.instructor);

// admins can manage every course, instructors only their own
const canManage = (course, user) =>
  Boolean(user && (user.role === 'admin' || ownerId(course) === String(user._id)));

const parsePrice = (value) => {
  const n = Number(value);
  if (value === '' || !Number.isFinite(n) || n < 0) {
    throw new AppError('Price must be a number, 0 or higher', 400);
  }
  return n;
};

// { courseId: studentCount } for every course in one query
const enrollmentCounts = async () => {
  const rows = await Enrollment.aggregate([{ $group: { _id: '$course', count: { $sum: 1 } } }]);
  return new Map(rows.map((r) => [String(r._id), r.count]));
};

// ---------- courses ----------

// GET /api/courses  (public)
exports.getCourses = asyncHandler(async (req, res) => {
  const [courses, counts] = await Promise.all([
    Course.find().populate('instructor', 'name').sort({ createdAt: -1 }),
    enrollmentCounts(),
  ]);
  res.json(courses.map((c) => formatCourse(c, { enrolledCount: counts.get(String(c._id)) || 0 })));
});

// GET /api/courses/mine  (instructor: courses I created)
exports.getInstructorCourses = asyncHandler(async (req, res) => {
  const [courses, counts] = await Promise.all([
    Course.find({ instructor: req.user._id }).populate('instructor', 'name').sort({ createdAt: -1 }),
    enrollmentCounts(),
  ]);
  res.json(courses.map((c) => formatCourse(c, { enrolledCount: counts.get(String(c._id)) || 0 })));
});

// GET /api/courses/:id  (public, but lesson content needs enrollment/ownership)
exports.getCourseById = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).populate('instructor', 'name');
  if (!course) throw new AppError('Course not found', 404);

  const enrollment =
    req.user && req.user.role === 'student'
      ? await Enrollment.findOne({ student: req.user._id, course: course._id })
      : null;
  const manage = canManage(course, req.user);

  res.json(
    formatCourse(course, {
      enrolledCount: await Enrollment.countDocuments({ course: course._id }),
      lessonMode: enrollment || manage ? 'full' : 'titles',
      isEnrolled: Boolean(enrollment),
      progress: enrollment ? enrollment.progress : 0,
      completedLessons: enrollment ? enrollment.completedLessons.map(String) : [],
      canManage: manage,
    })
  );
});

// POST /api/courses  (instructor)
exports.createCourse = asyncHandler(async (req, res) => {
  const title = str(req.body.title);
  const description = str(req.body.description);
  const category = str(req.body.category);
  if (!title || !description || !category) {
    throw new AppError('Title, description and category are required', 400);
  }
  const price = req.body.price === undefined ? 0 : parsePrice(req.body.price);

  const course = await Course.create({
    title,
    description,
    category,
    price,
    instructor: req.user._id,
  });

  res.status(201).json(formatCourse(await course.populate('instructor', 'name')));
});

// PUT /api/courses/:id  (owner instructor or admin)
exports.updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new AppError('Course not found', 404);
  if (!canManage(course, req.user)) throw new AppError('You can only edit your own courses', 403);

  // only copy the fields we allow, so nobody can overwrite instructor etc.
  ['title', 'description', 'category'].forEach((field) => {
    if (req.body[field] !== undefined) {
      const value = str(req.body[field]);
      if (!value) throw new AppError(`${field} cannot be empty`, 400);
      course[field] = value;
    }
  });
  if (req.body.price !== undefined) course.price = parsePrice(req.body.price);

  await course.save();
  res.json(formatCourse(await course.populate('instructor', 'name')));
});

// DELETE /api/courses/:id  (owner instructor or admin)
exports.deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new AppError('Course not found', 404);
  if (!canManage(course, req.user)) throw new AppError('You can only delete your own courses', 403);

  await deleteCourseCascade(course);
  res.json({ message: 'Course deleted' });
});

// ---------- lessons ----------

// POST /api/courses/:id/lessons  (multipart form: title, content, videoUrl, file)
exports.addLesson = asyncHandler(async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) throw new AppError('Course not found', 404);
    if (!canManage(course, req.user)) {
      throw new AppError('You can only add lessons to your own courses', 403);
    }

    const title = str(req.body.title);
    if (!title) throw new AppError('Lesson title is required', 400);

    const videoUrl = str(req.body.videoUrl);
    if (videoUrl && !/^https?:\/\/\S+$/i.test(videoUrl)) {
      throw new AppError('Video link must start with http:// or https://', 400);
    }

    const lesson = { title, content: str(req.body.content), videoUrl };
    if (req.file) {
      lesson.file = {
        storedName: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
      };
    }

    course.lessons.push(lesson);
    await course.save();
    await recalcCourseProgress(course); // new lesson changes everyone's %

    res.status(201).json(
      formatCourse(course, { lessonMode: 'full', canManage: true })
    );
  } catch (err) {
    removeFile(req.file); // don't keep an orphan upload if the request failed
    throw err;
  }
});

// DELETE /api/courses/:id/lessons/:lessonId
exports.deleteLesson = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new AppError('Course not found', 404);
  if (!canManage(course, req.user)) {
    throw new AppError('You can only change your own courses', 403);
  }

  const lesson = course.lessons.id(req.params.lessonId);
  if (!lesson) throw new AppError('Lesson not found', 404);

  if (lesson.file && lesson.file.storedName) removeFile(lesson.file.storedName);
  course.lessons.pull(lesson._id);
  await course.save();
  await recalcCourseProgress(course);

  res.json(formatCourse(course, { lessonMode: 'full', canManage: true }));
});

// GET /api/courses/:id/lessons/:lessonId/file  (enrolled student, owner or admin only)
exports.getLessonFile = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new AppError('Course not found', 404);

  const allowed =
    canManage(course, req.user) ||
    (req.user.role === 'student' &&
      (await Enrollment.exists({ student: req.user._id, course: course._id })));
  if (!allowed) throw new AppError('Enroll in this course to download its files', 403);

  const lesson = course.lessons.id(req.params.lessonId);
  if (!lesson || !lesson.file || !lesson.file.storedName) {
    throw new AppError('This lesson has no attachment', 404);
  }

  const filePath = path.join(UPLOAD_DIR, lesson.file.storedName);
  if (!fs.existsSync(filePath)) throw new AppError('File is missing on the server', 404);

  res.download(filePath, lesson.file.originalName);
});

// GET /api/courses/:id/students  (owner instructor or admin) - who enrolled in my course
exports.getCourseStudents = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new AppError('Course not found', 404);
  if (!canManage(course, req.user)) {
    throw new AppError('You can only see students of your own courses', 403);
  }

  const enrollments = await Enrollment.find({ course: course._id })
    .populate('student', 'name email')
    .sort({ createdAt: -1 });

  res.json({
    course: { _id: course._id, title: course.title, lessonCount: course.lessons.length },
    students: enrollments
      .filter((e) => e.student) // skip if the user was deleted
      .map((e) => ({
        _id: e.student._id,
        name: e.student.name,
        email: e.student.email,
        progress: e.progress,
        completedCount: e.completedLessons.length,
        enrolledAt: e.createdAt,
      })),
  });
});
