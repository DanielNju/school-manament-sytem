import type { ReactNode } from 'react';

export function Modal({
  open,
  title,
  onClose,
  children,
  className = 'max-w-lg',
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="shared-modal-title" className={`max-h-[90vh] w-full overflow-y-auto rounded-xl bg-white p-6 shadow-xl ${className}`}>
        <h2 id="shared-modal-title" className="mb-4 text-xl font-semibold">{title}</h2>
        {children}
      </section>
    </div>
  );
}
