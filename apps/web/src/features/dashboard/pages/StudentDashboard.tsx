export default function StudentDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Student Dashboard</h1>
        <p className="text-slate-600">Your results, attendance, and fee balance</p>
      </div>
      <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900">Welcome</h3>
        <p className="mt-2 text-slate-600">View your academic progress and school information here.</p>
      </div>
    </div>
  );
}
