import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createCourse, fetchCourse, updateCourse } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';
import { getErrorMessage } from '../utils/errors';

// used for both "add course" and "edit course"
function CourseForm() {
  const { id } = useParams(); // if there is an id we're editing
  const { user } = useAuth();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({ title: '', description: '', category: '', price: 0 });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    fetchCourse(id)
      .then((res) => {
        const { title, description, category, price } = res.data;
        setForm({ title, description, category, price });
      })
      .catch((err) => setError(getErrorMessage(err, 'Could not load course')));
  }, [id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim() || !form.description.trim() || !form.category.trim()) {
      setError('Title, description and category are required');
      return;
    }
    if (Number(form.price) < 0 || Number.isNaN(Number(form.price))) {
      setError('Price must be 0 or higher');
      return;
    }

    setSaving(true);
    const payload = { ...form, price: Number(form.price) };
    try {
      if (isEdit) {
        await updateCourse(id, payload);
        navigate(`/courses/${id}`);
      } else {
        await createCourse(payload);
        navigate('/instructor');
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 650 }}>
      <h2 className="mb-4">
        {isEdit ? 'Edit Course' : 'Add a New Course'}
        {isEdit && user.role === 'admin' && <span className="badge text-bg-danger ms-2 fs-6">admin edit</span>}
      </h2>

      <Alert message={error} />

      <form onSubmit={handleSubmit} noValidate className="card card-body shadow-sm border-0">
        <div className="mb-3">
          <label className="form-label">Title</label>
          <input type="text" name="title" className="form-control" value={form.title} onChange={handleChange} />
        </div>

        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea name="description" rows="4" className="form-control" value={form.description} onChange={handleChange} />
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Category</label>
            <input
              type="text"
              name="category"
              className="form-control"
              placeholder="e.g. Web Development"
              value={form.category}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Price ($)</label>
            <input type="number" name="price" min="0" className="form-control" value={form.price} onChange={handleChange} />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : isEdit ? 'Update Course' : 'Create Course'}
        </button>
      </form>
    </div>
  );
}

export default CourseForm;
