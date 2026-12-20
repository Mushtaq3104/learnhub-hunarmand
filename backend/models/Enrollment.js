const mongoose = require('mongoose');

// links one student to one course and remembers how far they got
const enrollmentSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    progress: { type: Number, min: 0, max: 100, default: 0 }, // percentage
    completedLessons: [{ type: mongoose.Schema.Types.ObjectId }],
  },
  { timestamps: true }
);

// a student can only enroll in a course once (enforced by the database itself)
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
