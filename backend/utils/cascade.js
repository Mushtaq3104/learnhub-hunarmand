const Enrollment = require('../models/Enrollment');
const { removeFile } = require('../middleware/upload');

// delete a course together with everything that belongs to it
const deleteCourseCascade = async (course) => {
  course.lessons.forEach((l) => l.file && l.file.storedName && removeFile(l.file.storedName));
  await Enrollment.deleteMany({ course: course._id });
  await course.deleteOne();
};

module.exports = { deleteCourseCascade };
