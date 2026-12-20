# Requirements checklist (Q1 + Q2)

**Legend:** ✅ done and checked &nbsp;|&nbsp; ⏭ skipped on purpose (you asked me to leave it out)

How the ticks were checked (not just read from the code):
1. `cd backend && npm run check` inspects the real files, database schemas and registered routes (47 checks, all passing).
2. Every endpoint was called over HTTP at the exact paths written in the question, against a real MongoDB-compatible database (49 checks, all passing): users, courses, enrollments, roles, 401/403 blocks, uploads, admin analytics, error messages.
3. The real React pages were run in a simulated browser against that live backend for all four visitors (guest, student, instructor, admin) by filling in the actual forms and pressing the actual buttons (50 checks, all passing, no React errors).

---

## Question 1 - Build a MERN Stack Learning Management System (20 marks)

| | Requirement | Where it is | How to see it happening |
|---|---|---|---|
| ✅ | Project structure: React (components, pages, services, routes) | `frontend/src/components`, `pages`, `services`, `routes` | open the folders |
| ✅ | Project structure: Express (models, controllers, routes, config, server.js) | `backend/models`, `controllers`, `routes`, `config`, `server.js` | open the folders |
| ✅ | Pages: Home, Course Listing, Course Detail, Login, Register + React Router | `frontend/src/pages/*`, `routes/AppRoutes.jsx` | click through the navbar |
| ✅ | Components | `components/Navbar.jsx`, `CourseCard.jsx`, `Alert.jsx` ... | - |
| ✅ | Props | `CourseCard.jsx` receives a `course` prop | Home / Courses pages |
| ✅ | State (`useState`) and effects (`useEffect`) | `CourseList.jsx`, `Home.jsx` | type in the search box, watch the list filter |
| ✅ | Lists / mapping | `CourseList.jsx` (`courses.map`) | Courses page |
| ✅ | Conditional rendering | `Navbar.jsx` (guest vs logged in), loading / error / empty states | log in and out, watch the navbar change |
| ✅ | Axios connects frontend to backend | `frontend/src/services/api.js` | browser DevTools -> Network tab |
| ✅ | Clean, consistent UI with Bootstrap (+ your logo in the navbar, your image on the Home hero) | `index.css`, `Navbar.jsx`, `Home.jsx` | open http://localhost:5173 |
| ✅ | Express server connected to MongoDB with Mongoose | `app.js`, `server.js`, `config/db.js` | terminal prints `MongoDB connected` |
| ✅ | User model: name, email, password, role, timestamps | `backend/models/User.js` | MongoDB Compass -> `users` |
| ✅ | Course model: title, description, instructor (reference), category, price | `backend/models/Course.js` | MongoDB Compass -> `courses` |
| ✅ | `GET /courses` `POST /courses` `PUT /courses/:id` `DELETE /courses/:id` | `routes/courseRoutes.js`, `controllers/courseController.js` | Postman, or watch the terminal log |
| ✅ | `POST /register` `POST /login` | `routes/authRoutes.js`, `controllers/authController.js` | the Register / Login forms |
| ✅ | Add / view courses from the frontend; list updates from backend data | `CourseForm.jsx`, `CourseList.jsx`, `InstructorDashboard.jsx` | instructor -> Add Course -> it appears in the list |
| ⏭ | Evidence (screenshots) | - | skipped, you do this |

---

## Question 2 - Authentication, Role-Based Access & Deployment Extension (20 marks)

| | Requirement | Where it is | How to see it happening |
|---|---|---|---|
| ✅ | JWT authentication | `authController.js` (sign), `middleware/auth.js` (verify) | DevTools -> Network -> the login response contains `token` |
| ✅ | Passwords hashed with bcrypt | pre-save hook in `models/User.js` | Compass -> `users` -> password starts with `$2a$` |
| ✅ | JWT secret and config in `.env`, not hard-coded | `backend/.env.example`, `config/validateEnv.js`, `.gitignore` | delete `.env` and start the server: it refuses with a clear message |
| ✅ | Admin: manage users | `adminController.js`, `AdminDashboard.jsx` (Users tab) | admin -> Users -> change a role / delete |
| ✅ | Admin: manage courses | `courseController.js` (admin allowed), `AdminDashboard.jsx` (Courses tab) | admin -> Courses -> edit / delete any course |
| ✅ | Admin: view analytics | `GET /api/admin/stats`, `AdminDashboard.jsx` (Overview tab) | admin -> Overview |
| ✅ | Instructor: create / edit / delete courses | `courseRoutes.js`, `InstructorDashboard.jsx` | instructor dashboard buttons |
| ✅ | Instructor: upload lessons | `POST /api/courses/:id/lessons`, `middleware/upload.js`, `ManageLessons.jsx` | instructor -> Lessons -> add one with a PDF |
| ✅ | Student: browse courses, enroll, view enrolled courses | `enrollmentController.js`, `StudentDashboard.jsx`, `CourseLearn.jsx` | student -> Enroll Now -> Dashboard |
| ✅ | Backend routes protected by middleware | `protect`, `authorize(...roles)` in `middleware/auth.js` | log in as student, call an admin route: the terminal shows `403` |
| ✅ | Frontend dashboards restricted by role | `routes/RouteGuards.jsx`, `routes/AppRoutes.jsx` | log in as student, open `/admin`: "403 Access denied" page |
| ✅ | Enrollment model: student reference, course reference, progress | `backend/models/Enrollment.js` | Compass -> `enrollments` |
| ✅ | `POST /enroll` and `GET /my-courses` | `routes/enrollmentRoutes.js` | terminal lines `POST /api/enroll 201`, `GET /api/my-courses 200` |
| ✅ | Enrolled courses displayed on the Student dashboard | `StudentDashboard.jsx` | student dashboard cards with progress bars |
| ✅ | Clear feedback for invalid input / failed requests | `errorHandler.js`, `utils/errors.js`, `Alert.jsx`, form validation | register with a weak password; stop the backend and click around |
| ⏭ | Test the major flows (register, login, course CRUD, enrollment) | - | skipped (testing) |
| ⏭ | Deployment / testing proof | - | skipped |
| ⏭ | Evidence (screenshots) | - | skipped, you do this |

**Extra (not required, already included):** instructors can see the students enrolled in their courses
(`GET /api/courses/:id/students`, `CourseStudents.jsx`).

---

## Honest notes (mention them in your report)
- Every endpoint named in the question works at the exact path written there (`GET /courses`, `POST /register`, `POST /login`, `POST /enroll`, `GET /my-courses` ...) and also under the `/api` prefix, which the React app uses. Only the admin routes live exclusively under `/api/admin`.
- Only **instructors** create courses; everyone can view them. If your teacher expects any logged-in user to add courses, remove `authorize('instructor')` from the `POST /` line in `routes/courseRoutes.js`.
- Admins cannot register through the website (on purpose). Create one with `npm run seed` (demo data) or `node backend/scripts/createAdmin.js "Name" email password`.
- The JWT is stored in `localStorage` (simple, Postman-friendly). An httpOnly cookie is safer against XSS but needs extra CORS/CSRF work.

---

## Where can I SEE what is happening?
| What | How |
|---|---|
| Every API request, live | the backend terminal prints one line per request: time, method, URL, status, speed and who (`guest` / `student: email`). Turn it off with `LOG_REQUESTS=false` in `.env` |
| What the browser sends and receives | browser DevTools (F12) -> Network tab -> filter `Fetch/XHR` |
| What is stored in the database | MongoDB Compass -> database `learnhub` -> `users`, `courses`, `enrollments` |
| This checklist verified against the code | `cd backend && npm run check` (ticks and crosses) |

## What changed in this version
| Change | Files |
|---|---|
| Endpoints now also answer at the plain paths written in the question (`/courses`, `/register`, `/login`, `/enroll`, `/my-courses`), not only under `/api` | `backend/app.js`, `backend/scripts/checkRequirements.js` |
| Your logo + "LearnHub" text in the navbar (also used as the browser tab icon) | `frontend/src/components/Navbar.jsx`, `frontend/src/assets/logo-icon.png`, `frontend/public/favicon.png`, `frontend/index.html` |
| Home page hero: your image on the left, "Let's learn something new today", text and buttons on the right | `frontend/src/pages/Home.jsx`, `frontend/src/assets/hero.jpg`, `frontend/src/index.css` |
| Live request log in the terminal | `backend/middleware/requestLogger.js`, `backend/app.js` |
| Requirement checker (`npm run check`) | `backend/scripts/checkRequirements.js` |
| Removed as requested: Docker files, Render config, deployment guide, testing guide and test files, root build scripts | - |
