export default function TeacherDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Teacher Dashboard</h1>
        <p className="text-slate-600">My classes, attendance, and marks entry</p>
      </div>
      <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900">Quick Actions</h3>
        <div className="mt-4 space-y-3">
          <button className="w-full px-4 py-3 bg-blue-600 text-white rounded hover:bg-blue-700">Take Attendance</button>
          <button className="w-full px-4 py-3 bg-green-600 text-white rounded hover:bg-green-700">Enter Marks</button>
          <button className="w-full px-4 py-3 bg-purple-600 text-white rounded hover:bg-purple-700">View Timetable</button>
        </div>
      </div>
    </div>
  );
}
