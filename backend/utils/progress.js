const Enrollment = require('../models/Enrollment');

// recompute progress % for one enrollment from the course's current lessons
const recalcEnrollment = (enrollment, course) => {
  const ids = new Set(course.lessons.map((l) => String(l._id)));
  enrollment.completedLessons = enrollment.completedLessons.filter((id) => ids.has(String(id)));
  enrollment.progress = ids.size
    ? Math.round((enrollment.completedLessons.length / ids.size) * 100)
    : 0;
};

// call after lessons are added/removed so every student's % stays correct
const recalcCourseProgress = async (course) => {
  const enrollments = await Enrollment.find({ course: course._id });
  await Promise.all(
    enrollments.map((e) => {
      recalcEnrollment(e, course);
      return e.save();
    })
  );
};

module.exports = { recalcEnrollment, recalcCourseProgress };
