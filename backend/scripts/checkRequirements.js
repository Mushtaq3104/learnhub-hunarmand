// Run with:  npm run check
// Walks through the assignment requirements and prints a tick or a cross for each one,
// with the place in the code where it is implemented.
// These are static checks: they look at the real files, schemas and registered routes.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const BACKEND = path.join(ROOT, 'backend');
const FRONTEND = path.join(ROOT, 'frontend');

const app = require('../app');
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// ---------- helpers ----------
const read = (base, rel) => {
  try { return fs.readFileSync(path.join(base, rel), 'utf8'); } catch { return ''; }
};
const exists = (base, rel) => fs.existsSync(path.join(base, rel));
const has = (base, rel, ...needles) => {
  const text = read(base, rel);
  return needles.every((n) => (n instanceof RegExp ? n.test(text) : text.includes(n)));
};
const dep = (base, name) => {
  try {
    const pkg = JSON.parse(read(base, 'package.json'));
    return Boolean({ ...pkg.dependencies, ...pkg.devDependencies }[name]);
  } catch { return false; }
};
const pathsExist = (Model, paths) => paths.every((p) => Model.schema.path(p));

// list every route the Express app really registers, e.g. "POST /api/courses/:id/lessons"
const collectRoutes = (stack, prefix = '') => {
  const out = [];
  stack.forEach((layer) => {
    if (layer.route) {
      Object.keys(layer.route.methods).forEach((m) => {
        out.push((`${m.toUpperCase()} ${prefix}${layer.route.path}`).replace(/\/+$/, ''));
      });
    } else if (layer.name === 'router' && layer.handle.stack) {
      const isRoot = layer.regexp.source === '^\\/?(?=\\/|$)';
      const mount = isRoot
        ? ''
        : layer.regexp.source
            .replace('^\\/', '/')
            .replace('\\/?(?=\\/|$)', '')
            .replace(/\\\//g, '/');
      out.push(...collectRoutes(layer.handle.stack, prefix + mount));
    }
  });
  return out;
};
const routes = collectRoutes(app._router.stack);
const route = (method, p) => routes.includes(`${method} ${p}`);

// ---------- the checklist ----------
const sections = [
  {
    title: 'QUESTION 1 - Build a MERN Stack Learning Management System',
    groups: [
      ['Project structure', [
        ['React: components, pages, services, routes folders',
          ['components', 'pages', 'services', 'routes'].every((d) => exists(FRONTEND, `src/${d}`)), 'frontend/src/'],
        ['Express: models, controllers, routes, config folders + server.js',
          ['models', 'controllers', 'routes', 'config'].every((d) => exists(BACKEND, d)) && exists(BACKEND, 'server.js'), 'backend/'],
      ]],
      ['Frontend pages (React + React Router)', [
        ['Home, Course Listing, Course Detail, Login, Register pages exist',
          ['Home', 'CourseList', 'CourseDetail', 'Login', 'Register'].every((n) => exists(FRONTEND, `src/pages/${n}.jsx`)), 'frontend/src/pages/'],
        ['React Router routes for all five pages',
          has(FRONTEND, 'src/routes/AppRoutes.jsx', '<Routes>', 'path="/"', 'path="/courses"', 'path="/courses/:id"', 'path="/login"', 'path="/register"'), 'routes/AppRoutes.jsx'],
      ]],
      ['React fundamentals', [
        ['Components + props (CourseCard receives a course prop)', has(FRONTEND, 'src/components/CourseCard.jsx', 'function CourseCard({ course })'), 'components/CourseCard.jsx'],
        ['State and effects (useState / useEffect)', has(FRONTEND, 'src/pages/CourseList.jsx', 'useState', 'useEffect'), 'pages/CourseList.jsx'],
        ['Lists / mapping (courses.map)', has(FRONTEND, 'src/pages/CourseList.jsx', '.map('), 'pages/CourseList.jsx'],
        ['Conditional rendering (logged in vs guest)', has(FRONTEND, 'src/components/Navbar.jsx', /user\s*\?\s*\(/), 'components/Navbar.jsx'],
      ]],
      ['Axios + styling', [
        ['Axios used for all backend calls', dep(FRONTEND, 'axios') && has(FRONTEND, 'src/services/api.js', 'axios.create'), 'services/api.js'],
        ['Bootstrap styling loaded', dep(FRONTEND, 'bootstrap') && has(FRONTEND, 'src/main.jsx', 'bootstrap'), 'main.jsx + index.css'],
      ]],
      ['Backend & database', [
        ['Express server', dep(BACKEND, 'express') && has(BACKEND, 'app.js', 'express()'), 'backend/app.js'],
        ['MongoDB connection with Mongoose', dep(BACKEND, 'mongoose') && has(BACKEND, 'config/db.js', 'mongoose.connect') && has(BACKEND, 'server.js', 'connectDB'), 'config/db.js, server.js'],
      ]],
      ['Mongoose models', [
        ['User: name, email, password, role, timestamps', pathsExist(User, ['name', 'email', 'password', 'role', 'createdAt', 'updatedAt']), 'models/User.js'],
        ['Course: title, description, instructor (reference), category, price',
          pathsExist(Course, ['title', 'description', 'instructor', 'category', 'price']) && Course.schema.path('instructor').options.ref === 'User', 'models/Course.js'],
      ]],
      ['RESTful APIs (each works as /courses AND /api/courses)', [
        ['GET /courses', route('GET', '/courses') && route('GET', '/api/courses'), 'routes/courseRoutes.js'],
        ['POST /courses', route('POST', '/courses') && route('POST', '/api/courses'), 'routes/courseRoutes.js'],
        ['PUT /courses/:id', route('PUT', '/courses/:id') && route('PUT', '/api/courses/:id'), 'routes/courseRoutes.js'],
        ['DELETE /courses/:id', route('DELETE', '/courses/:id') && route('DELETE', '/api/courses/:id'), 'routes/courseRoutes.js'],
        ['POST /register', route('POST', '/register') && route('POST', '/api/register'), 'routes/authRoutes.js'],
        ['POST /login', route('POST', '/login') && route('POST', '/api/login'), 'routes/authRoutes.js'],
      ]],
      ['Interaction (add / view courses, list updates from backend data)', [
        ['Courses are fetched from the API and shown in the list', has(FRONTEND, 'src/pages/CourseList.jsx', 'fetchCourses'), 'pages/CourseList.jsx'],
        ['A course can be added from the frontend form', has(FRONTEND, 'src/pages/CourseForm.jsx', 'createCourse'), 'pages/CourseForm.jsx'],
      ]],
    ],
  },
  {
    title: 'QUESTION 2 - Authentication, Role-Based Access & Deployment Extension',
    groups: [
      ['Authentication', [
        ['JWT tokens created on login/register', dep(BACKEND, 'jsonwebtoken') && has(BACKEND, 'controllers/authController.js', 'jwt.sign'), 'controllers/authController.js'],
        ['JWT verified by middleware', has(BACKEND, 'middleware/auth.js', 'jwt.verify'), 'middleware/auth.js'],
        ['Passwords hashed with bcrypt (hash + compare)', dep(BACKEND, 'bcryptjs') && has(BACKEND, 'models/User.js', 'bcrypt.hash', 'bcrypt.compare'), 'models/User.js'],
        ['Secrets read from .env, not hard-coded', has(BACKEND, 'controllers/authController.js', 'process.env.JWT_SECRET') && exists(BACKEND, '.env.example') && has(ROOT, '.gitignore', '.env'), '.env.example, .gitignore'],
        ['Server refuses to start without JWT_SECRET / MONGO_URI', has(BACKEND, 'config/validateEnv.js', 'JWT_SECRET', 'MONGO_URI'), 'config/validateEnv.js'],
      ]],
      ['Role-based access: three roles', [
        ['Roles: admin, instructor, student', ['admin', 'instructor', 'student'].every((r) => User.schema.path('role').enumValues.includes(r)), 'models/User.js'],
        ['Admin: manage users (list, change role, delete)',
          route('GET', '/api/admin/users') && route('PUT', '/api/admin/users/:id/role') && route('DELETE', '/api/admin/users/:id'), 'routes/adminRoutes.js'],
        ['Admin: manage courses (edit/delete any course)', has(BACKEND, 'controllers/courseController.js', "user.role === 'admin'"), 'controllers/courseController.js'],
        ['Admin: view analytics', route('GET', '/api/admin/stats') && exists(FRONTEND, 'src/pages/dashboards/AdminDashboard.jsx'), 'adminController.js, AdminDashboard.jsx'],
        ['Instructor: create / edit / delete courses', route('POST', '/api/courses') && route('PUT', '/api/courses/:id') && route('DELETE', '/api/courses/:id'), 'routes/courseRoutes.js'],
        ['Instructor: upload lessons (with file upload)', route('POST', '/api/courses/:id/lessons') && dep(BACKEND, 'multer'), 'courseController.js, middleware/upload.js'],
        ['Student: browse courses', route('GET', '/api/courses'), 'routes/courseRoutes.js'],
        ['Student: enroll', route('POST', '/api/enroll'), 'routes/enrollmentRoutes.js'],
        ['Student: view enrolled courses', route('GET', '/api/my-courses'), 'routes/enrollmentRoutes.js'],
      ]],
      ['Protected routes', [
        ['Backend middleware: protect (logged in) + authorize(...roles)', has(BACKEND, 'middleware/auth.js', 'const protect', 'const authorize'), 'middleware/auth.js'],
        ['All admin routes sit behind protect + authorize("admin")', has(BACKEND, 'routes/adminRoutes.js', "router.use(protect, authorize('admin'))"), 'routes/adminRoutes.js'],
        ['Frontend RoleRoute guard', has(FRONTEND, 'src/routes/RouteGuards.jsx', 'export function RoleRoute'), 'routes/RouteGuards.jsx'],
        ['Dashboards restricted by role (student / instructor / admin)',
          has(FRONTEND, 'src/routes/AppRoutes.jsx', /path="\/admin"[^\n]*roles=\{\['admin'\]\}/, /path="\/instructor"[^\n]*roles=\{\['instructor'\]\}/, /path="\/student"[^\n]*roles=\{\['student'\]\}/), 'routes/AppRoutes.jsx'],
      ]],
      ['Enrollment feature', [
        ['Enrollment model: student ref, course ref, progress',
          pathsExist(Enrollment, ['student', 'course', 'progress']) && Enrollment.schema.path('student').options.ref === 'User' && Enrollment.schema.path('course').options.ref === 'Course', 'models/Enrollment.js'],
        ['One enrollment per student per course (unique index)',
          Enrollment.schema.indexes().some(([fields, opts]) => fields.student === 1 && fields.course === 1 && opts.unique), 'models/Enrollment.js'],
        ['POST /enroll and GET /my-courses endpoints (plain and /api paths)', route('POST', '/enroll') && route('GET', '/my-courses') && route('POST', '/api/enroll') && route('GET', '/api/my-courses'), 'routes/enrollmentRoutes.js'],
        ['Enrolled courses shown on the Student dashboard', has(FRONTEND, 'src/pages/dashboards/StudentDashboard.jsx', 'fetchMyCourses'), 'dashboards/StudentDashboard.jsx'],
      ]],
      ['Error handling & clear feedback', [
        ['Central error handler + 404 handler on the server', has(BACKEND, 'app.js', 'errorHandler', 'notFound'), 'middleware/errorHandler.js'],
        ['Frontend shows clear messages (Alert + getErrorMessage)', exists(FRONTEND, 'src/components/Alert.jsx') && exists(FRONTEND, 'src/utils/errors.js'), 'components/Alert.jsx, utils/errors.js'],
        ['Form validation before sending (register)', has(FRONTEND, 'src/pages/Register.jsx', 'Passwords do not match'), 'pages/Register.jsx'],
      ]],
    ],
  },
];

// ---------- print ----------
const G = '\x1b[32m', R = '\x1b[31m', D = '\x1b[90m', B = '\x1b[1m', X = '\x1b[0m';
let pass = 0, fail = 0;

sections.forEach((section) => {
  console.log(`\n${B}${section.title}${X}`);
  section.groups.forEach(([name, items]) => {
    console.log(`\n  ${B}${name}${X}`);
    items.forEach(([label, ok, where]) => {
      ok ? pass++ : fail++;
      console.log(`    ${ok ? `${G}\u2714${X}` : `${R}\u2718${X}`} ${label}  ${D}-> ${where}${X}`);
    });
  });
});

console.log(`\n${D}Not covered (skipped on purpose): Q1 Evidence | Q2 Deployment, Testing and Evidence${X}`);
console.log(`\n${B}Result: ${G}${pass} passed${X}${fail ? `, ${R}${fail} failed${X}` : ''}\n`);
process.exit(fail ? 1 : 0);
