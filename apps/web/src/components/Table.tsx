import type { ReactNode } from 'react';

/** Responsive surface shared by data tables throughout the application. */
export function Table({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto">{children}</div>;
}
