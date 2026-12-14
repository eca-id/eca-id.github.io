import { Link, useLocation } from "react-router-dom";
import { useDemoStore } from "../store/useDemoStore";

const nav = [
  { to: "/", label: "Dashboard" },
  { to: "/org", label: "Org" },
  { to: "/master", label: "Master" },
  { to: "/rules", label: "Rules F2" },
  { to: "/sales", label: "Sales F3" },
  { to: "/special", label: "F4 STO/Exp" },
  { to: "/memo", label: "F5 Memo" },
  { to: "/logistics", label: "F6 Logistik" },
  { to: "/reports", label: "F7 Reports" },
  { to: "/sim", label: "Sim" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const loc = useLocation();
  const { role, setRole } = useDemoStore();
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-emerald-600 text-white grid place-items-center font-bold">SG</div>
            <div>
              <div className="font-semibold leading-none">SGG SAP SD — Prototipe</div>
              <div className="text-xs text-slate-500">Dummy data · Fase 0→7 · github.io</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-500 hidden sm:inline">Peran:</span>
            <select value={role} onChange={(e) => setRole(e.target.value as any)} className="border rounded px-2 py-1 bg-white">
              <option>Admin Sales</option>
              <option>Admin Finance</option>
              <option>Accounting</option>
              <option>Distribusi</option>
              <option>Master Data Admin</option>
            </select>
          </div>
        </div>
        <nav className="max-w-6xl mx-auto px-4 flex gap-1 text-sm">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={`px-3 py-2 rounded-t border-b-2 ${loc.pathname === n.to ? "border-emerald-600 bg-emerald-50 font-medium" : "border-transparent text-slate-500 hover:text-slate-800"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-6">{children}</main>
      <footer className="max-w-6xl mx-auto px-4 py-6 text-xs text-slate-400">
        Sumber: <code>project_spec.md</code> (DOC-1/2/3) · Plan: <code>plan-prototype.md</code> Fase 7 · Semua nomor sesuai Lampiran A — Selesai
      </footer>
    </div>
  );
}
