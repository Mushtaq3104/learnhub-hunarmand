import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchInstructorCourses, deleteCourse } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import StatCard from '../../components/StatCard';
import { getErrorMessage } from '../../utils/errors';

function InstructorDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchInstructorCourses()
      .then((res) => setCourses(res.data))
      .catch((err) => setMessage({ type: 'danger', text: getErrorMessage(err, 'Could not load your courses') }))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (course) => {
    if (!window.confirm(`Delete "${course.title}"? Students enrolled in it will lose access.`)) return;
    try {
      await deleteCourse(course._id);
      setCourses(courses.filter((c) => c._id !== course._id)); // list updates immediately
      setMessage({ type: 'success', text: `"${course.title}" was deleted` });
    } catch (err) {
      setMessage({ type: 'danger', text: getErrorMessage(err, 'Could not delete course') });
    }
  };

  const totalStudents = courses.reduce((sum, c) => sum + c.enrolledCount, 0);
  const totalLessons = courses.reduce((sum, c) => sum + c.lessonCount, 0);

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-1">
        <h2 className="mb-0">Instructor Dashboard</h2>
        <Link to="/courses/new" className="btn btn-primary">+ New course</Link>
      </div>
      <p className="text-muted mb-4">Welcome, {user.name}. Manage your courses and lessons here.</p>

      <Alert type={message.type} message={message.text} onClose={() => setMessage({ type: '', text: '' })} />
      {loading && <Spinner />}

      {!loading && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-md-4"><StatCard label="My courses" value={courses.length} /></div>
            <div className="col-md-4"><StatCard label="Total students" value={totalStudents} /></div>
            <div className="col-md-4"><StatCard label="Total lessons" value={totalLessons} /></div>
          </div>

          {courses.length === 0 ? (
            <div className="card card-body text-center border-0 shadow-sm">
              You have not created any courses yet.
            </div>
          ) : (
            <div className="card border-0 shadow-sm">
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Course</th><th>Category</th><th>Price</th><th>Students</th><th>Lessons</th><th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map((c) => (
                      <tr key={c._id}>
                        <td><Link to={`/courses/${c._id}`}>{c.title}</Link></td>
                        <td>{c.category}</td>
                        <td>{c.price > 0 ? `$${c.price}` : 'Free'}</td>
                        <td>{c.enrolledCount}</td>
                        <td>{c.lessonCount}</td>
                        <td className="text-end text-nowrap">
                          <Link to={`/courses/${c._id}/students`} className="btn btn-sm btn-outline-secondary me-1">Students</Link>
                          <Link to={`/courses/${c._id}/lessons`} className="btn btn-sm btn-outline-primary me-1">Lessons</Link>
                          <Link to={`/courses/${c._id}/edit`} className="btn btn-sm btn-outline-warning me-1">Edit</Link>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default InstructorDashboard;
