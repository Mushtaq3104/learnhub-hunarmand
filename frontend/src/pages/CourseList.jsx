import { useEffect, useState } from 'react';
import { fetchCourses } from '../services/api';
import CourseCard from '../components/CourseCard';
import Alert from '../components/Alert';
import Spinner from '../components/Spinner';
import { getErrorMessage } from '../utils/errors';

function CourseList() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    fetchCourses()
      .then((res) => setCourses(res.data))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load courses')))
      .finally(() => setLoading(false));
  }, []);

  // unique categories for the dropdown
  const categories = ['All', ...new Set(courses.map((c) => c.category))];

  const filtered = courses.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'All' || c.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="container py-5">
      <h2 className="mb-4">All Courses</h2>

      <div className="row g-2 mb-4">
        <div className="col-md-8">
          <input
            type="text"
            className="form-control"
            placeholder="Search courses by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="col-md-4">
          <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {loading && <Spinner />}
      <Alert message={error} />

      {!loading && !error && filtered.length === 0 && (
        <p className="text-muted">No courses found.</p>
      )}

      <div className="row g-4">
        {filtered.map((course) => (
          <div className="col-md-6 col-lg-4" key={course._id}>
            <CourseCard course={course} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default CourseList;
