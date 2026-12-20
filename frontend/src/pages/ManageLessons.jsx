import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { addLesson, deleteLesson, fetchCourse } from '../services/api';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';
import { getErrorMessage } from '../utils/errors';

const MAX_MB = 5;

// instructors (and admins) add lessons + upload attachments here
function ManageLessons() {
  const { id } = useParams();
  const fileInput = useRef(null);

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', content: '', videoUrl: '' });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCourse(id)
      .then((res) => setCourse(res.data))
      .catch((err) => setMessage({ type: 'danger', text: getErrorMessage(err, 'Could not load course') }))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!form.title.trim()) {
      setMessage({ type: 'danger', text: 'Lesson title is required' });
      return;
    }
    const file = fileInput.current.files[0];
    if (file && file.size > MAX_MB * 1024 * 1024) {
      setMessage({ type: 'danger', text: `File is too large (max ${MAX_MB} MB)` });
      return;
    }

    // files must be sent as FormData (multipart), not JSON
    const data = new FormData();
    data.append('title', form.title);
    data.append('content', form.content);
    data.append('videoUrl', form.videoUrl);
    if (file) data.append('file', file);

    setSaving(true);
    try {
      const res = await addLesson(id, data);
      setCourse({ ...course, ...res.data });
      setForm({ title: '', content: '', videoUrl: '' });
      fileInput.current.value = '';
      setMessage({ type: 'success', text: 'Lesson added' });
    } catch (err) {
      setMessage({ type: 'danger', text: getErrorMessage(err, 'Could not add lesson') });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (lesson) => {
    if (!window.confirm(`Delete lesson "${lesson.title}"?`)) return;
    try {
      const res = await deleteLesson(id, lesson._id);
      setCourse({ ...course, ...res.data });
      setMessage({ type: 'success', text: 'Lesson deleted' });
    } catch (err) {
      setMessage({ type: 'danger', text: getErrorMessage(err, 'Could not delete lesson') });
    }
  };

  if (loading) return <Spinner />;
  if (!course) {
    return (
      <div className="container py-5">
        <Alert message={message.text || 'Course not found'} />
        <Link to="/dashboard">Back to dashboard</Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <Link to={`/courses/${id}`} className="text-decoration-none">&larr; Back to course</Link>
      <h2 className="mt-2 mb-4">Lessons: {course.title}</h2>

      <Alert type={message.type} message={message.text} onClose={() => setMessage({ type: '', text: '' })} />

      <div className="row g-4">
        <div className="col-lg-5">
          <form onSubmit={handleSubmit} noValidate className="card card-body border-0 shadow-sm">
            <h5 className="mb-3">Add a lesson</h5>
            <div className="mb-3">
              <label className="form-label">Title</label>
              <input name="title" className="form-control" value={form.title} onChange={handleChange} />
            </div>
            <div className="mb-3">
              <label className="form-label">Content</label>
              <textarea name="content" rows="4" className="form-control" value={form.content} onChange={handleChange} />
            </div>
            <div className="mb-3">
              <label className="form-label">Video link (optional)</label>
              <input name="videoUrl" className="form-control" placeholder="https://..." value={form.videoUrl} onChange={handleChange} />
            </div>
            <div className="mb-3">
              <label className="form-label">Attachment (optional)</label>
              <input
                type="file"
                ref={fileInput}
                className="form-control"
                accept=".pdf,.png,.jpg,.jpeg,.txt,.docx,.pptx,.zip"
              />
              <div className="form-text">PDF, image, txt, docx, pptx or zip, up to {MAX_MB} MB.</div>
            </div>
            <button className="btn btn-primary" disabled={saving}>
              {saving ? 'Uploading...' : 'Add lesson'}
            </button>
          </form>
        </div>

        <div className="col-lg-7">
          <h5>Current lessons ({course.lessons.length})</h5>
          {course.lessons.length === 0 ? (
            <p className="text-muted">No lessons yet. Add the first one.</p>
          ) : (
            <ul className="list-group">
              {course.lessons.map((lesson, index) => (
                <li key={lesson._id} className="list-group-item d-flex justify-content-between align-items-center">
                  <div>
                    <strong>{index + 1}. {lesson.title}</strong>
                    <div className="small text-muted">
                      {lesson.file ? `Attachment: ${lesson.file.name}` : 'No attachment'}
                      {lesson.videoUrl && ' \u00b7 has video link'}
                    </div>
                  </div>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(lesson)}>
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default ManageLessons;
