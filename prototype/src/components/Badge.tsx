export function Badge({ kind, children }: { kind: "P" | "N" | "E" | "ok" | "fail"; children: React.ReactNode }) {
  const cls =
    kind === "P"
      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
      : kind === "N"
        ? "bg-red-100 text-red-800 border-red-200"
        : kind === "E"
          ? "bg-amber-100 text-amber-800 border-amber-200"
          : kind === "ok"
            ? "bg-emerald-600 text-white"
            : "bg-red-600 text-white";
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${cls}`}>{children}</span>;
}

export function Card({ title, subtitle, children, action }: { title: string; subtitle?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="font-semibold">{title}</div>
          {subtitle && <div className="text-xs text-slate-500">{subtitle}</div>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}
