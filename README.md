# LearnHub - MERN Learning Management System (Q1 + Q2)

Students browse and enroll in courses and track progress, instructors create courses and upload lessons,
admins manage users/courses and view analytics. Secured with JWT, bcrypt and role-based access control.

**Stack:** React (Vite) + React Router + Axios + Bootstrap | Node.js + Express + Mongoose | MongoDB

## Quick start
```bash
# 1) backend
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env   (then edit JWT_SECRET)
npm run seed                # optional demo data (wipes the DB!)
npm run dev                 # http://localhost:5000

# 2) frontend (new terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173  (calls to /api are proxied to port 5000)
```
Demo logins after `npm run seed` (password **Password1**):
`admin@learnhub.com` | `instructor@learnhub.com` | `student@learnhub.com`

Real admin (admins cannot self-register):
`node backend/scripts/createAdmin.js "Your Name" you@example.com YourPassword1`

Requirements checklist with ticks: **REQUIREMENTS_CHECKLIST.md** (verify it any time with `cd backend && npm run check`)
Live request log: the backend terminal prints one line per API request (method, URL, status, who)

## Roles
| Capability | Guest | Student | Instructor | Admin |
|---|:-:|:-:|:-:|:-:|
| Browse courses, see lesson titles | yes | yes | yes | yes |
| Register / login | yes | | | |
| Enroll, view enrolled courses + progress, open lesson content, mark lessons done | | yes | | |
| Create courses | | | yes | |
| Edit / delete courses | | | own only | **any** |
| Add / delete lessons, upload attachments | | | own only | any |
| Preview lesson content | | | own | any |
| Manage users (change role, delete), analytics dashboard | | | | yes |

## API
Every endpoint below (except `/api/admin/*`) works with and without the `/api` prefix, e.g. `GET /courses` and `GET /api/courses` are the same. The React app uses the `/api` form.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/register | public | create student/instructor account (admin role is refused) |
| POST | /api/login | public | returns JWT |
| GET | /api/me | logged in | current user (frontend re-checks session) |
| GET | /api/courses | public | all courses (summary + enrolledCount) |
| GET | /api/courses/mine | instructor | courses I created |
| GET | /api/courses/:id/students | owner / admin | students enrolled in the course, with progress |
| GET | /api/courses/:id | public | course; lesson **content only for enrolled student / owner / admin**, others get locked titles |
| POST | /api/courses | instructor | create course |
| PUT | /api/courses/:id | owner / admin | update course |
| DELETE | /api/courses/:id | owner / admin | delete course (+ its enrollments and files) |
| POST | /api/courses/:id/lessons | owner / admin | add lesson (multipart: title, content, videoUrl, file) |
| DELETE | /api/courses/:id/lessons/:lessonId | owner / admin | delete lesson |
| GET | /api/courses/:id/lessons/:lessonId/file | enrolled / owner / admin | protected attachment download |
| POST | /api/enroll | student | body `{ courseId }` |
| GET | /api/my-courses | student | enrolled courses with progress |
| PUT | /api/my-courses/:courseId/lessons/:lessonId | student | body `{ completed: true/false }` -> updates progress |
| GET | /api/admin/stats | admin | analytics numbers |
| GET | /api/admin/users | admin | all users |
| PUT | /api/admin/users/:id/role | admin | change role |
| DELETE | /api/admin/users/:id | admin | delete user (+ their courses/enrollments) |

## Folder structure
```
learnhub/
├── backend/
│   ├── config/        db.js, validateEnv.js
│   ├── models/        User, Course (embedded lessons), Enrollment
│   ├── controllers/   auth, course, enrollment, admin
│   ├── routes/        authRoutes, courseRoutes, enrollmentRoutes, adminRoutes
│   ├── middleware/    auth.js (protect/authorize), upload.js, errorHandler.js, asyncHandler.js, requestLogger.js
│   ├── utils/         AppError, validate, formatCourse, progress, cascade
│   ├── scripts/       createAdmin.js, checkRequirements.js
│   ├── app.js         express app (middleware + routes)
│   ├── server.js      loads env, connects to MongoDB, listens
│   └── seed.js        demo data
├── frontend/src/
│   ├── assets/        logo-icon.png, hero.jpg
│   ├── components/    Navbar, CourseCard, Alert, Spinner, ProgressBar, StatCard
│   ├── context/       AuthContext
│   ├── pages/         Home, CourseList, CourseDetail, CourseForm, CourseLearn, ManageLessons, CourseStudents, Login, Register, Denied
│   │   └── dashboards/ StudentDashboard, InstructorDashboard, AdminDashboard
│   ├── routes/        AppRoutes, RouteGuards (PrivateRoute, RoleRoute)
│   ├── services/      api.js (all Axios calls)
│   └── utils/         errors.js, download.js
└── REQUIREMENTS_CHECKLIST.md
```

## Requirements
See **REQUIREMENTS_CHECKLIST.md** for every Q1 and Q2 requirement with a tick, the file where it is implemented, and how to see it working.

## Notes / known limits (good to mention in your report)
- The JWT is kept in `localStorage` (simple, works with Postman). An httpOnly cookie is safer against XSS but needs extra CORS/CSRF setup.
- Uploaded lesson files are stored on the server's disk (`backend/uploads`).
- Admin analytics are calculated in JavaScript - fine at this scale; use MongoDB aggregation pipelines for large data.
