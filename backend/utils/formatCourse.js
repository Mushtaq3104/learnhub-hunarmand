// One place that decides what a course looks like in API responses.
// lessonMode: 'none' (no lessons), 'titles' (locked preview), 'full' (everything)
// The internal stored file name is never sent to the client.
const formatCourse = (course, { enrolledCount = 0, lessonMode = 'none', ...extra } = {}) => {
  const obj = course.toObject ? course.toObject() : course;
  const lessons = obj.lessons || [];

  const out = {
    _id: obj._id,
    title: obj.title,
    description: obj.description,
    category: obj.category,
    price: obj.price,
    instructor: obj.instructor,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
    lessonCount: lessons.length,
    enrolledCount,
    ...extra,
  };

  if (lessonMode === 'full') {
    out.lessons = lessons.map((l) => ({
      _id: l._id,
      title: l.title,
      content: l.content,
      videoUrl: l.videoUrl,
      file: l.file && l.file.originalName ? { name: l.file.originalName } : null,
      locked: false,
    }));
  } else if (lessonMode === 'titles') {
    out.lessons = lessons.map((l) => ({ _id: l._id, title: l.title, locked: true }));
  }

  return out;
};

module.exports = formatCourse;
