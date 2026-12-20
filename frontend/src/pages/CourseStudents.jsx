import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchCourseStudents } from '../services/api';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';
import ProgressBar from '../components/ProgressBar';
import { getErrorMessage } from '../utils/errors';

// instructor view: who enrolled in this course and how far they are
function CourseStudents() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourseStudents(id)
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err, 'Could not load students')))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;
  if (!data) {
    return (
      <div className="container py-5">
        <Alert message={error || 'Could not load students'} />
        <Link to="/dashboard">Back to dashboard</Link>
      </div>
    );
  }

  const { course, students } = data;

  return (
    <div className="container py-5">
      <Link to={`/courses/${id}`} className="text-decoration-none">&larr; Back to course</Link>
      <h2 className="mt-2">Students in "{course.title}"</h2>
      <p className="text-muted">{students.length} enrolled</p>

      {students.length === 0 ? (
        <div className="card card-body border-0 shadow-sm text-center">
          No students have enrolled in this course yet.
        </div>
      ) : (
        <div className="card border-0 shadow-sm">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>#</th><th>Name</th><th>Email</th><th>Enrolled on</th><th style={{ minWidth: 180 }}>Progress</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, index) => (
                  <tr key={s._id}>
                    <td>{index + 1}</td>
                    <td>{s.name}</td>
                    <td>{s.email}</td>
                    <td>{new Date(s.enrolledAt).toLocaleDateString()}</td>
                    <td>
                      <div className="small text-muted">
                        {s.progress}% ({s.completedCount}/{course.lessonCount} lessons)
                      </div>
                      <ProgressBar value={s.progress} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default CourseStudents;
