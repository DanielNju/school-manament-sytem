import { NavLink, Outlet, useNavigate } from 'react-router-dom';

export default function DashboardLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-slate-100">
      <aside className="w-64 bg-slate-800 text-white hidden md:flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-xl font-bold text-blue-300">HSMS</h1>
          <p className="text-sm text-slate-400">High School Management</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <NavLink to="/app/admin" className={({ isActive }) => `px-4 py-3 rounded ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-700'}`}>
            Admin Dashboard
          </NavLink>
          <NavLink to="/app/teacher" className={({ isActive }) => `px-4 py-3 rounded ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-700'}`}>
            Teacher Dashboard
          </NavLink>
          <NavLink to="/app/student" className={({ isActive }) => `px-4 py-3 rounded ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-700'}`}>
            Student Dashboard
          </NavLink>
        </nav>
        <div className="p-4 border-t border-slate-700">
          <button onClick={handleLogout} className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">
            Logout
          </button>
        </div>
      </aside>
      <div className="flex-1 overflow-auto p-6">
        <Outlet />
      </div>
    </div>
  );
}
