export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <h1 className="text-xl font-bold text-slate-900">Githiga Boys High School</h1>
      </header>
      <main className="max-w-4xl mx-auto py-12 px-6">
        <section className="text-center mb-16">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Welcome to HSMS</h2>
          <p className="text-lg text-slate-600 max-w-xl mx-auto">
            A comprehensive school management system for Kenyan secondary schools.
            Manage admissions, academics, attendance, fees, and parent communication.
          </p>
        </section>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-2">Students</h3>
            <p className="text-sm text-slate-600">Admission, records, and progress tracking</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-2">Academics</h3>
            <p className="text-sm text-slate-600">Classes, assessments, marks, and report cards</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow border border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-2">Finance</h3>
            <p className="text-sm text-slate-600">Fee structures, invoices, payments, receipts</p>
          </div>
        </div>
      </main>
    </div>
  );
}
