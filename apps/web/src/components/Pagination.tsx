export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  disabled = false,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
      <p className="text-sm text-slate-600">Showing {first}–{last} of {total}</p>
      <div className="flex gap-2">
        <button type="button" onClick={() => onPageChange(Math.max(1, page - 1))} disabled={disabled || page <= 1} className="rounded-md border border-slate-300 px-3 py-1 text-sm disabled:opacity-50">Previous</button>
        <span aria-current="page" className="px-2 py-1 text-sm text-slate-600">Page {page} of {pages}</span>
        <button type="button" onClick={() => onPageChange(Math.min(pages, page + 1))} disabled={disabled || page >= pages} className="rounded-md border border-slate-300 px-3 py-1 text-sm disabled:opacity-50">Next</button>
      </div>
    </nav>
  );
}
