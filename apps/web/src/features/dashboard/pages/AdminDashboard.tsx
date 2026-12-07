export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-slate-600">System overview and management</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
          <h3 className="text-sm font-medium text-slate-500">Students</h3>
          <p className="text-2xl font-bold text-slate-900 mt-1">1,248</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
          <h3 className="text-sm font-medium text-slate-500">Teachers</h3>
          <p className="text-2xl font-bold text-slate-900 mt-1">86</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
          <h3 className="text-sm font-medium text-slate-500">Classes</h3>
          <p className="text-2xl font-bold text-slate-900 mt-1">36</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
          <h3 className="text-sm font-medium text-slate-500">Fee Collection</h3>
          <p className="text-2xl font-bold text-slate-900 mt-1">KSh 8.4M</p>
        </div>
      </div>
    </div>
  );
}
