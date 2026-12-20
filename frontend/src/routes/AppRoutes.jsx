import { Routes, Route } from 'react-router-dom';
import { PrivateRoute, RoleRoute, DashboardRedirect } from './RouteGuards';
import Home from '../pages/Home';
import CourseList from '../pages/CourseList';
import CourseDetail from '../pages/CourseDetail';
import CourseForm from '../pages/CourseForm';
import CourseLearn from '../pages/CourseLearn';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Denied from '../pages/Denied';
import StudentDashboard from '../pages/dashboards/StudentDashboard';
import InstructorDashboard from '../pages/dashboards/InstructorDashboard';
import AdminDashboard from '../pages/dashboards/AdminDashboard';
import ManageLessons from '../pages/ManageLessons';
import CourseStudents from '../pages/CourseStudents';

function AppRoutes() {
  return (
    <Routes>
      {/* public */}
      <Route path="/" element={<Home />} />
      <Route path="/courses" element={<CourseList />} />
      <Route path="/courses/:id" element={<CourseDetail />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/denied" element={<Denied />} />

      {/* dashboards - one per role */}
      <Route path="/dashboard" element={<DashboardRedirect />} />
      <Route path="/student" element={<RoleRoute roles={['student']}><StudentDashboard /></RoleRoute>} />
      <Route path="/instructor" element={<RoleRoute roles={['instructor']}><InstructorDashboard /></RoleRoute>} />
      <Route path="/admin" element={<RoleRoute roles={['admin']}><AdminDashboard /></RoleRoute>} />

      {/* course tools */}
      <Route path="/courses/new" element={<RoleRoute roles={['instructor']}><CourseForm /></RoleRoute>} />
      <Route path="/courses/:id/edit" element={<RoleRoute roles={['instructor', 'admin']}><CourseForm /></RoleRoute>} />
      <Route path="/courses/:id/lessons" element={<RoleRoute roles={['instructor', 'admin']}><ManageLessons /></RoleRoute>} />
      <Route path="/courses/:id/students" element={<RoleRoute roles={['instructor', 'admin']}><CourseStudents /></RoleRoute>} />
      <Route path="/learn/:id" element={<PrivateRoute><CourseLearn /></PrivateRoute>} />

      <Route path="*" element={<h3 className="text-center mt-5">404 - Page not found</h3>} />
    </Routes>
  );
}

export default AppRoutes;
