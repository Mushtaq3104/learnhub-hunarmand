const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../middleware/asyncHandler');
const { deleteCourseCascade } = require('../utils/cascade');

const ROLES = ['student', 'instructor', 'admin'];

// GET /api/admin/stats  - numbers for the analytics dashboard
// (computed in JS on purpose: simple to read, fine for the size of this project)
exports.getStats = asyncHandler(async (req, res) => {
  const [students, instructors, admins, courses, enrollments, recentUsers] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'instructor' }),
    User.countDocuments({ role: 'admin' }),
    Course.find().select('title price').lean(),
    Enrollment.find().select('course createdAt').lean(),
    User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt'),
  ]);

  const courseById = new Map(courses.map((c) => [String(c._id), c]));

  // enrollments per course + total value of all enrollments
  const perCourse = new Map();
  let enrollmentValue = 0;
  enrollments.forEach((e) => {
    const key = String(e.course);
    perCourse.set(key, (perCourse.get(key) || 0) + 1);
    const course = courseById.get(key);
    if (course) enrollmentValue += course.price || 0;
  });

  const topCourses = [...perCourse.entries()]
    .filter(([id]) => courseById.has(id))
    .map(([id, count]) => ({ _id: id, title: courseById.get(id).title, enrollments: count }))
    .sort((a, b) => b.enrollments - a.enrollments)
    .slice(0, 5);

  // enrollments per day for the last 7 days (oldest -> newest)
  const last7Days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - i);
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    last7Days.push({
      date: day.toISOString().slice(0, 10),
      count: enrollments.filter((e) => e.createdAt >= day && e.createdAt < next).length,
    });
  }

  res.json({
    users: { total: students + instructors + admins, students, instructors, admins },
    courses: courses.length,
    enrollments: enrollments.length,
    enrollmentValue,
    topCourses,
    last7Days,
    recentUsers,
  });
});

// GET /api/admin/users
exports.getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).select('name email role createdAt');
  res.json(users);
});

// PUT /api/admin/users/:id/role   body: { role }
exports.updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!ROLES.includes(role)) throw new AppError(`Role must be one of: ${ROLES.join(', ')}`, 400);

  if (String(req.user._id) === req.params.id) {
    throw new AppError('You cannot change your own role', 400);
  }

  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);

  user.role = role;
  await user.save();
  res.json({ _id: user._id, name: user.name, email: user.email, role: user.role });
});

// DELETE /api/admin/users/:id  (also removes their courses / enrollments)
exports.deleteUser = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id) {
    throw new AppError('You cannot delete your own account', 400);
  }

  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);

  const ownedCourses = await Course.find({ instructor: user._id });
  for (const course of ownedCourses) {
    await deleteCourseCascade(course);
  }
  await Enrollment.deleteMany({ student: user._id });
  await user.deleteOne();

  res.json({ message: `User ${user.email} deleted` });
});
