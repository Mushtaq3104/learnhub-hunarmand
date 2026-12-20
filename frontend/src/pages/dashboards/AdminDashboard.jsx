import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchStats, fetchUsers, fetchCourses, changeUserRole, deleteUser, deleteCourse,
} from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Alert from '../../components/Alert';
import Spinner from '../../components/Spinner';
import StatCard from '../../components/StatCard';
import { getErrorMessage } from '../../utils/errors';

// tiny CSS bar chart (no chart library needed)
function Bars({ items, labelKey, valueKey }) {
  const max = Math.max(1, ...items.map((i) => i[valueKey]));
  return (
    <div>
      {items.map((item) => (
        <div key={item[labelKey]} className="mb-2">
          <div className="d-flex justify-content-between small">
            <span>{item[labelKey]}</span>
            <strong>{item[valueKey]}</strong>
          </div>
          <div className="progress" style={{ height: 8 }}>
            <div className="progress-bar" style={{ width: `${(item[valueKey] / max) * 100}%` }}></div>
          </div>
        </div>
      ))}
    </div>
  );
}

function AdminDashboard() {
  const { user: me } = useAuth();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const loadAll = async () => {
    try {
      const [s, u, c] = await Promise.all([fetchStats(), fetchUsers(), fetchCourses()]);
      setStats(s.data);
      setUsers(u.data);
      setCourses(c.data);
    } catch (err) {
      setMessage({ type: 'danger', text: getErrorMessage(err, 'Could not load admin data') });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleRole = async (u, role) => {
    try {
      await changeUserRole(u._id, role);
      setUsers(users.map((x) => (x._id === u._id ? { ...x, role } : x)));
      setMessage({ type: 'success', text: `${u.name} is now ${role}` });
    } catch (err) {
      setMessage({ type: 'danger', text: getErrorMessage(err, 'Could not change role') });
    }
  };

  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Delete ${u.name}? If they are an instructor, their courses are deleted too.`)) return;
    try {
      await deleteUser(u._id);
      setMessage({ type: 'success', text: `${u.name} was deleted` });
      loadAll(); // refresh everything (courses/stats may have changed)
    } catch (err) {
      setMessage({ type: 'danger', text: getErrorMessage(err, 'Could not delete user') });
    }
  };

  const handleDeleteCourse = async (c) => {
    if (!window.confirm(`Delete course "${c.title}"?`)) return;
    try {
      await deleteCourse(c._id);
      setMessage({ type: 'success', text: `"${c.title}" was deleted` });
      loadAll();
    } catch (err) {
      setMessage({ type: 'danger', text: getErrorMessage(err, 'Could not delete course') });
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="container py-5">
      <h2 className="mb-1">Admin Dashboard</h2>
      <p className="text-muted">Manage users, courses and see platform analytics.</p>

      <Alert type={message.type} message={message.text} onClose={() => setMessage({ type: '', text: '' })} />

      <ul className="nav nav-tabs mb-4">
        {['overview', 'users', 'courses'].map((t) => (
          <li className="nav-item" key={t}>
            <button className={`nav-link text-capitalize ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t}
            </button>
          </li>
        ))}
      </ul>

      {tab === 'overview' && stats && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-lg-3"><StatCard label="Total users" value={stats.users.total} hint={`${stats.users.students} students, ${stats.users.instructors} instructors, ${stats.users.admins} admins`} /></div>
            <div className="col-6 col-lg-3"><StatCard label="Courses" value={stats.courses} /></div>
            <div className="col-6 col-lg-3"><StatCard label="Enrollments" value={stats.enrollments} /></div>
            <div className="col-6 col-lg-3"><StatCard label="Enrollment value" value={`$${stats.enrollmentValue}`} hint="sum of course prices" /></div>
          </div>

          <div className="row g-4">
            <div className="col-lg-4">
              <div className="card border-0 shadow-sm h-100"><div className="card-body">
                <h6 className="mb-3">Enrollments, last 7 days</h6>
                <Bars items={stats.last7Days} labelKey="date" valueKey="count" />
              </div></div>
            </div>
            <div className="col-lg-4">
              <div className="card border-0 shadow-sm h-100"><div className="card-body">
                <h6 className="mb-3">Top courses</h6>
                {stats.topCourses.length === 0 ? <p className="text-muted small">No enrollments yet.</p>
                  : <Bars items={stats.topCourses} labelKey="title" valueKey="enrollments" />}
              </div></div>
            </div>
            <div className="col-lg-4">
              <div className="card border-0 shadow-sm h-100"><div className="card-body">
                <h6 className="mb-3">Newest users</h6>
                <ul className="list-unstyled mb-0">
                  {stats.recentUsers.map((u) => (
                    <li key={u._id} className="d-flex justify-content-between small mb-2">
                      <span>{u.name}</span><span className="badge text-bg-light border">{u.role}</span>
                    </li>
                  ))}
                </ul>
              </div></div>
            </div>
          </div>
        </>
      )}

      {tab === 'users' && (
        <div className="card border-0 shadow-sm"><div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th className="text-end">Actions</th></tr></thead>
            <tbody>
              {users.map((u) => {
                const isMe = u._id === me._id;
                return (
                  <tr key={u._id}>
                    <td>{u.name} {isMe && <span className="badge text-bg-secondary">you</span>}</td>
                    <td>{u.email}</td>
                    <td>
                      <select
                        className="form-select form-select-sm"
                        style={{ width: 130 }}
                        value={u.role}
                        disabled={isMe}
                        onChange={(e) => handleRole(u, e.target.value)}
                      >
                        <option value="student">student</option>
                        <option value="instructor">instructor</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-danger" disabled={isMe} onClick={() => handleDeleteUser(u)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div></div>
      )}

      {tab === 'courses' && (
        <div className="card border-0 shadow-sm"><div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>Course</th><th>Instructor</th><th>Price</th><th>Students</th><th className="text-end">Actions</th></tr></thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c._id}>
                  <td><Link to={`/courses/${c._id}`}>{c.title}</Link></td>
                  <td>{c.instructor?.name}</td>
                  <td>{c.price > 0 ? `$${c.price}` : 'Free'}</td>
                  <td>{c.enrolledCount}</td>
                  <td className="text-end text-nowrap">
                    <Link to={`/courses/${c._id}/edit`} className="btn btn-sm btn-outline-warning me-1">Edit</Link>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteCourse(c)}>Delete</button>
                  </td>
                </tr>
              ))}
              {courses.length === 0 && <tr><td colSpan="5" className="text-center text-muted">No courses.</td></tr>}
            </tbody>
          </table>
        </div></div>
      )}
    </div>
  );
}

export default AdminDashboard;
