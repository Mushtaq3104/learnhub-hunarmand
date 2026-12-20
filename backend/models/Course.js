const mongoose = require('mongoose');

// a lesson lives inside its course (embedded document)
const lessonSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Lesson title is required'],
      trim: true,
      maxlength: [120, 'Lesson title is too long'],
    },
    content: { type: String, trim: true, default: '' },
    videoUrl: { type: String, trim: true, default: '' },
    // optional attachment (pdf, image, ...). storedName is the random name on disk.
    file: {
      storedName: String,
      originalName: String,
      mimeType: String,
    },
  },
  { timestamps: true }
);

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [80, 'Title must be under 80 characters'],
    },
    description: { type: String, required: [true, 'Description is required'], trim: true },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, required: [true, 'Category is required'], trim: true },
    price: { type: Number, min: [0, 'Price cannot be negative'], default: 0 },
    lessons: [lessonSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
