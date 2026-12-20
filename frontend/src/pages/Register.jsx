import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';
import { getErrorMessage } from '../utils/errors';

// checks the form BEFORE calling the server; returns an error message or ''
const validate = (form) => {
  if (form.name.trim().length < 2) return 'Please enter your full name';
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return 'Please enter a valid email address';
  if (form.password.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
    return 'Password must contain at least one letter and one number';
  }
  if (form.password !== form.confirm) return 'Passwords do not match';
  return '';
};

function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'student' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = validate(form);
    if (problem) {
      setError(problem);
      return;
    }

    setError('');
    setLoading(true);
    try {
      const { name, email, password, role } = form;
      const { data } = await registerUser({ name, email, password, role });
      login(data); // log them in straight after registering
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card auth-card shadow-sm">
        <div className="card-body p-4">
          <h3 className="text-center mb-4">Create an account</h3>

          <Alert message={error} />

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label className="form-label">Full Name</label>
              <input type="text" name="name" className="form-control" value={form.name} onChange={handleChange} />
            </div>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" name="email" className="form-control" value={form.email} onChange={handleChange} />
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input type="password" name="password" className="form-control" value={form.password} onChange={handleChange} />
              <div className="form-text">At least 8 characters, with a letter and a number.</div>
            </div>
            <div className="mb-3">
              <label className="form-label">Confirm Password</label>
              <input type="password" name="confirm" className="form-control" value={form.confirm} onChange={handleChange} />
            </div>
            <div className="mb-3">
              <label className="form-label">I am a</label>
              <select name="role" className="form-select" value={form.role} onChange={handleChange}>
                <option value="student">Student</option>
                <option value="instructor">Instructor</option>
              </select>
            </div>
            <button className="btn btn-primary w-100" disabled={loading}>
              {loading ? 'Creating account...' : 'Register'}
            </button>
          </form>

          <p className="text-center mt-3 mb-0">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
