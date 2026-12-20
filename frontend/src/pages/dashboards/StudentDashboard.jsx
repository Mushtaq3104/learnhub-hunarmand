import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMyCourses } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import ProgressBar from '../../components/ProgressBar';
import StatCard from '../../components/StatCard';
import { getErrorMessage } from '../../utils/errors';

function StudentDashboard() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMyCourses()
      .then((res) => setEnrollments(res.data))
      .catch((err) => setError(getErrorMessage(err, 'Could not load your courses')))
      .finally(() => setLoading(false));
  }, []);

  const completed = enrollments.filter((e) => e.progress === 100).length;
  const average = enrollments.length
    ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
    : 0;

  return (
    <div className="container py-5">
      <h2 className="mb-1">Student Dashboard</h2>
      <p className="text-muted mb-4">Welcome back, {user.name}.</p>

      <Alert message={error} />
      {loading && <Spinner />}

      {!loading && !error && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-md-4"><StatCard label="Enrolled courses" value={enrollments.length} /></div>
            <div className="col-md-4"><StatCard label="Completed" value={completed} /></div>
            <div className="col-md-4"><StatCard label="Average progress" value={`${average}%`} /></div>
          </div>

          <h4 className="mb-3">My enrolled courses</h4>
          {enrollments.length === 0 ? (
            <div className="card card-body text-center border-0 shadow-sm">
              <p className="mb-2">You have not enrolled in any course yet.</p>
              <div><Link to="/courses" className="btn btn-primary">Browse courses</Link></div>
            </div>
          ) : (
            <div className="row g-4">
              {enrollments.map((e) => (
                <div className="col-md-6 col-lg-4" key={e._id}>
                  <div className="card course-card h-100 shadow-sm">
                    <div className="card-body d-flex flex-column">
                      <span className="badge bg-primary align-self-start mb-2">{e.course.category}</span>
                      <h5>{e.course.title}</h5>
                      <p className="small text-secondary">
                        {e.course.instructor?.name} &middot; {e.completedCount}/{e.course.lessonCount} lessons done
                      </p>
                      <div className="mt-auto">
                        <div className="small text-muted mb-1">{e.progress}% complete</div>
                        <ProgressBar value={e.progress} />
                        <Link to={`/learn/${e.course._id}`} className="btn btn-sm btn-primary mt-3">
                          {e.progress === 100 ? 'Review' : e.progress > 0 ? 'Continue' : 'Start'}
                        </Link>{' '}
                        <Link to={`/courses/${e.course._id}`} className="btn btn-sm btn-outline-secondary mt-3">
                          Details
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default StudentDashboard;
