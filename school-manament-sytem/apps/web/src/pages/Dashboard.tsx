import { useAuth } from '../lib/auth';

export default function Dashboard() {
  const { user } = useAuth();
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="text-slate-600">
        Signed in as <b>{user?.name}</b>. This is the role-based empty dashboard (Phase 0 exit
        criteria). Role dashboards are specified in docs/CBC-SPECIFICATION.md §6.
      </p>
    </div>
  );
}
