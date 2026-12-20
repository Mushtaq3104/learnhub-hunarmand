import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchCourse, deleteCourse, enrollInCourse } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';
import ProgressBar from '../components/ProgressBar';
import { getErrorMessage } from '../utils/errors';

function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchCourse(id)
      .then((res) => setCourse(res.data))
      .catch((err) => setLoadError(getErrorMessage(err, 'Course not found')))
      .finally(() => setLoading(false));
  }, [id]);

  const handleEnroll = async () => {
    try {
      const { data } = await enrollInCourse(id);
      // re-fetch so we get the unlocked lessons too
      const fresh = await fetchCourse(id);
      setCourse(fresh.data);
      setMessage({ type: 'success', text: data.message });
    } catch (err) {
      setMessage({ type: 'danger', text: getErrorMessage(err, 'Could not enroll') });
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this course and all its lessons? This cannot be undone.')) return;
    try {
      await deleteCourse(id);
      navigate('/dashboard');
    } catch (err) {
      setMessage({ type: 'danger', text: getErrorMessage(err, 'Could not delete course') });
    }
  };

  if (loading) return <Spinner />;

  if (!course) {
    return (
      <div className="container py-5">
        <Alert message={loadError || 'Course not found'} />
        <Link to="/courses">Back to courses</Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <Link to="/courses" className="text-decoration-none">&larr; Back to courses</Link>

      <div className="card shadow-sm border-0 mt-3">
        <div className="card-body p-4">
          <span className="badge bg-primary mb-2">{course.category}</span>
          <h2>{course.title}</h2>
          <p className="text-muted">
            Taught by <strong>{course.instructor?.name || 'Unknown'}</strong> &middot;{' '}
            {course.enrolledCount} student(s) enrolled
          </p>
          <hr />
          <p>{course.description}</p>
          <h4 className="my-3">{course.price > 0 ? `$${course.price}` : 'Free'}</h4>

          <Alert type={message.type} message={message.text} onClose={() => setMessage({ type: '', text: '' })} />

          {/* actions depend on who is looking */}
          {!user && (
            <p>
              <Link to="/login">Log in</Link> as a student to enroll in this course.
            </p>
          )}

          {user?.role === 'student' && !course.isEnrolled && (
            <button className="btn btn-success mb-3" onClick={handleEnroll}>
              Enroll Now
            </button>
          )}

          {user?.role === 'student' && course.isEnrolled && (
            <div className="mb-3">
              <p className="mb-1 small text-muted">Your progress: {course.progress}%</p>
              <ProgressBar value={course.progress} />
              <Link to={`/learn/${course._id}`} className="btn btn-primary mt-3">
                {course.progress > 0 ? 'Continue learning' : 'Start learning'}
              </Link>
            </div>
          )}

          {course.canManage && (
            <div className="d-flex flex-wrap gap-2 mb-3">
              <Link to={`/courses/${course._id}/edit`} className="btn btn-warning">Edit</Link>
              <Link to={`/courses/${course._id}/lessons`} className="btn btn-outline-primary">Manage lessons</Link>
              <Link to={`/courses/${course._id}/students`} className="btn btn-outline-secondary">Students</Link>
              <Link to={`/learn/${course._id}`} className="btn btn-outline-secondary">Preview</Link>
              <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          )}

          <h5 className="mt-4">Lessons ({course.lessonCount})</h5>
          {course.lessons.length === 0 ? (
            <p className="text-muted">No lessons have been added yet.</p>
          ) : (
            <ol className="list-group list-group-numbered">
              {course.lessons.map((lesson) => (
                <li key={lesson._id} className="list-group-item d-flex justify-content-between">
                  <span className="ms-2 me-auto">{lesson.title}</span>
                  {lesson.locked && <span className="badge text-bg-secondary">locked</span>}
                  {lesson.file && <span className="badge text-bg-light border">attachment</span>}
                </li>
              ))}
            </ol>
          )}
          {user?.role === 'student' && !course.isEnrolled && course.lessonCount > 0 && (
            <p className="small text-muted mt-2">Enroll to unlock the lesson content.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default CourseDetail;
