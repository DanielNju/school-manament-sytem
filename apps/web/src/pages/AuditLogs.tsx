import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Table } from '../components/Table';
import { Pagination } from '../components/Pagination';

interface AuditLog {
  id: string;
  userId: string | null;
  userName: string | null;
  userEmail: string | null;
  action: string;
  resource: string;
  resourceId: string | null;
  oldValues: unknown;
  newValues: unknown;
  ip: string | null;
  userAgent: string | null;
  createdAt: string;
}

interface AuditLogListResponse {
  data: AuditLog[];
  meta: {
    total: number;
    page: number;
    page_size: number;
  };
}

export default function AuditLogs() {
  const [page, setPage] = useState(1);
  const pageSize = 25;
  const [userId, setUserId] = useState('');
  const [action, setAction] = useState('');
  const [resource, setResource] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const { data: result, isLoading: loading, isError } = useQuery({
    queryKey: ['audit-logs', page, pageSize, userId, action, resource, dateFrom, dateTo],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        page_size: pageSize.toString(),
        ...(userId && { user_id: userId }),
        ...(action && { action }),
        ...(resource && { resource }),
        ...(dateFrom && { date_from: new Date(dateFrom).toISOString() }),
        ...(dateTo && { date_to: new Date(dateTo).toISOString() }),
      });
      return api<AuditLogListResponse>(`/audit-logs?${params}`);
    },
  });
  const logs = result?.data ?? [];
  const total = result?.meta.total ?? 0;

  const handleSearch = () => {
    setPage(1);
  };

  const handleReset = () => {
    setUserId('');
    setAction('');
    setResource('');
    setDateFrom('');
    setDateTo('');
    setPage(1);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString();
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Audit Logs</h1>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {isError && <p role="alert" className="border-b border-red-200 bg-red-50 p-3 text-sm text-red-700">Could not load audit logs. Try again.</p>}
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-wrap gap-4 mb-4">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-slate-700">User ID</label>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Filter by user ID..."
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-slate-700">Action</label>
              <input
                type="text"
                value={action}
                onChange={(e) => setAction(e.target.value)}
                placeholder="Filter by action..."
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-slate-700">Resource</label>
              <input
                type="text"
                value={resource}
                onChange={(e) => setResource(e.target.value)}
                placeholder="Filter by resource..."
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-slate-700">Date From</label>
              <input
                type="datetime-local"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-slate-700">Date To</label>
              <input
                type="datetime-local"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                onClick={handleSearch}
                className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
              >
                Search
              </button>
              <button
                onClick={handleReset}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        <Table>
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Timestamp</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">User</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Action</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Resource</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Resource ID</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Loading...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No audit logs found
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm text-slate-600">{formatDate(log.createdAt)}</td>
                    <td className="px-4 py-3 text-sm">
                      {log.userName ? (
                        <>
                          <div className="font-medium">{log.userName}</div>
                          <div className="text-xs text-slate-500">{log.userEmail || log.userId}</div>
                        </>
                      ) : (
                        <span className="text-slate-400">System</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium">{log.action}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{log.resource}</td>
                    <td className="px-4 py-3 text-sm text-slate-500 font-mono">{log.resourceId || '—'}</td>
                    <td className="px-4 py-3 text-sm text-slate-500 font-mono">{log.ip || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Table>

        <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} disabled={loading} />
      </div>
    </div>
  );
}
