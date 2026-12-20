import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchCourse, setLessonComplete } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';
import ProgressBar from '../components/ProgressBar';
import { saveLessonFile } from '../utils/download';
import { getErrorMessage } from '../utils/errors';

// the "classroom": lesson list on the left, selected lesson on the right
function CourseLearn() {
  const { id } = useParams();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [selected, setSelected] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourse(id)
      .then((res) => setCourse(res.data))
      .catch((err) => setError(getErrorMessage(err, 'Could not load this course')))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;
  if (!course) {
    return (
      <div className="container py-5">
        <Alert message={error || 'Course not found'} />
        <Link to="/courses">Back to courses</Link>
      </div>
    );
  }

  const isStudent = user.role === 'student';
  const hasAccess = course.isEnrolled || course.canManage;

  // a student who is not enrolled must enroll first
  if (!hasAccess) {
    return (
      <div className="container py-5 text-center">
        <h4>You need to enroll to open this course</h4>
        <Link to={`/courses/${id}`} className="btn btn-primary mt-3">Go to course page</Link>
      </div>
    );
  }

  const lesson = course.lessons[selected];
  const done = (lessonId) => course.completedLessons.includes(lessonId);

  const toggleComplete = async () => {
    setError('');
    try {
      const { data } = await setLessonComplete(id, lesson._id, !done(lesson._id));
      setCourse({ ...course, progress: data.progress, completedLessons: data.completedLessons });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save your progress'));
    }
  };

  const handleDownload = async () => {
    setError('');
    try {
      await saveLessonFile(id, lesson);
    } catch (err) {
      // blob responses hide the JSON error, so give a friendly generic message
      setError('Could not download the file. Make sure you are enrolled and try again.');
    }
  };

  return (
    <div className="container py-4">
      <Link to={isStudent ? '/student' : `/courses/${id}`} className="text-decoration-none">
        &larr; {isStudent ? 'My dashboard' : 'Back to course'}
      </Link>
      <h3 className="mt-2">{course.title}</h3>
      {isStudent && (
        <div className="mb-3" style={{ maxWidth: 400 }}>
          <div className="small text-muted mb-1">Progress: {course.progress}%</div>
          <ProgressBar value={course.progress} />
        </div>
      )}

      <Alert message={error} onClose={() => setError('')} />

      {course.lessons.length === 0 ? (
        <p className="text-muted">The instructor has not added any lessons yet.</p>
      ) : (
        <div className="row g-4">
          <div className="col-md-4">
            <div className="list-group">
              {course.lessons.map((l, index) => (
                <button
                  key={l._id}
                  className={`list-group-item list-group-item-action d-flex justify-content-between ${index === selected ? 'active' : ''}`}
                  onClick={() => setSelected(index)}
                >
                  <span>{index + 1}. {l.title}</span>
                  {isStudent && done(l._id) && <span>&#10003;</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="col-md-8">
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h4>{lesson.title}</h4>
                <p style={{ whiteSpace: 'pre-wrap' }}>{lesson.content || 'No written content for this lesson.'}</p>

                <div className="d-flex flex-wrap gap-2">
                  {lesson.videoUrl && (
                    <a className="btn btn-outline-primary" href={lesson.videoUrl} target="_blank" rel="noopener noreferrer">
                      Watch video
                    </a>
                  )}
                  {lesson.file && (
                    <button className="btn btn-outline-secondary" onClick={handleDownload}>
                      Download {lesson.file.name}
                    </button>
                  )}
                  {isStudent && (
                    <button
                      className={`btn ${done(lesson._id) ? 'btn-outline-success' : 'btn-success'}`}
                      onClick={toggleComplete}
                    >
                      {done(lesson._id) ? 'Completed \u2713 (undo)' : 'Mark as complete'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CourseLearn;
