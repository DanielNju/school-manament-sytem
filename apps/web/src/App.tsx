import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import LoginPage from './features/auth/pages/Login';
import DashboardLayout from './components/layout/DashboardLayout';
import AdminDashboard from './features/dashboard/pages/AdminDashboard';
import TeacherDashboard from './features/dashboard/pages/TeacherDashboard';
import StudentDashboard from './features/dashboard/pages/StudentDashboard';
import PublicHome from './features/public/pages/Home';
import PublicAbout from './features/public/pages/About';
import PublicContact from './features/public/pages/Contact';

const router = createBrowserRouter([
  {
    path: '/',
    element: PublicHome,
  },
  {
    path: '/about',
    element: PublicAbout,
  },
  {
    path: '/contact',
    element: PublicContact,
  },
  {
    path: '/login',
    element: LoginPage,
  },
  {
    path: '/app',
    element: DashboardLayout,
    children: [
      { path: 'admin', element: AdminDashboard },
      { path: 'teacher', element: TeacherDashboard },
      { path: 'student', element: StudentDashboard },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
