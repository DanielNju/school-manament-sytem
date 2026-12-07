export default function ComingSoon({ title }: { title: string }) {
  return (
    <div>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-slate-600">This module is not built yet. See docs/ROADMAP.md.</p>
    </div>
  );
}
