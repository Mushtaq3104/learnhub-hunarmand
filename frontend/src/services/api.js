import axios from 'axios';

// every call starts with /api; the Vite dev server forwards it to Express (see vite.config.js)
const API = axios.create({
  baseURL: '/api',
});

// attach the token (if there is one) to every request
API.interceptors.request.use((config) => {
  const stored = localStorage.getItem('learnhubUser');
  if (stored) {
    const { token } = JSON.parse(stored);
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// if the server says "401" while we think we are logged in, the token expired
API.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || '';
    const isAuthForm = url.includes('/login') || url.includes('/register');
    if (err.response?.status === 401 && !isAuthForm && localStorage.getItem('learnhubUser')) {
      localStorage.removeItem('learnhubUser');
      window.location.href = '/login?expired=1';
    }
    return Promise.reject(err);
  }
);

// auth
export const registerUser = (data) => API.post('/register', data);
export const loginUser = (data) => API.post('/login', data);
export const fetchMe = () => API.get('/me');

// courses
export const fetchCourses = () => API.get('/courses');
export const fetchInstructorCourses = () => API.get('/courses/mine');
export const fetchCourse = (id) => API.get(`/courses/${id}`);
export const createCourse = (data) => API.post('/courses', data);
export const updateCourse = (id, data) => API.put(`/courses/${id}`, data);
export const deleteCourse = (id) => API.delete(`/courses/${id}`);

export const fetchCourseStudents = (id) => API.get(`/courses/${id}/students`);

// lessons
export const addLesson = (courseId, formData) => API.post(`/courses/${courseId}/lessons`, formData);
export const deleteLesson = (courseId, lessonId) => API.delete(`/courses/${courseId}/lessons/${lessonId}`);
export const downloadLessonFile = (courseId, lessonId) =>
  API.get(`/courses/${courseId}/lessons/${lessonId}/file`, { responseType: 'blob' });

// enrollment (student)
export const enrollInCourse = (courseId) => API.post('/enroll', { courseId });
export const fetchMyCourses = () => API.get('/my-courses');
export const setLessonComplete = (courseId, lessonId, completed) =>
  API.put(`/my-courses/${courseId}/lessons/${lessonId}`, { completed });

// admin
export const fetchStats = () => API.get('/admin/stats');
export const fetchUsers = () => API.get('/admin/users');
export const changeUserRole = (id, role) => API.put(`/admin/users/${id}/role`, { role });
export const deleteUser = (id) => API.delete(`/admin/users/${id}`);

export default API;
