import { downloadLessonFile } from '../services/api';

// Attachments are protected, so a normal <a href> can't send our token.
// We fetch the file with Axios (token attached) and then trigger a browser download.
export const saveLessonFile = async (courseId, lesson) => {
  const res = await downloadLessonFile(courseId, lesson._id);
  const url = window.URL.createObjectURL(res.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = lesson.file?.name || 'attachment';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
