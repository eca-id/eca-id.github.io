import { useEffect, useState } from "react";
import { checkJatah, isStandardBag } from "../lib/jatah";

export function JatahDemo() {
  const [planning, setPlanning] = useState<any[]>([]);
  const [actual, setActual] = useState<any[]>([]);
  const [form, setForm] = useState({ district: "102401", shipTo: "100100100", material: "M-OPC-BAG-001", qty: 100, month: "2025-12" });

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/jatah.json`)
      .then((r) => r.json())
      .then((j) => {
        setPlanning(j.planning);
        setActual(j.actual);
      });
  }, []);

  const res = checkJatah({ district: form.district, shipTo: form.shipTo, material: form.material, month: form.month }, Number(form.qty), planning, actual, isStandardBag(form.material));

  return (
    <div className="space-y-3 text-sm">
      <div className="grid sm:grid-cols-3 gap-2">
        <input value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} placeholder="District" className="border rounded px-2 py-1.5" />
        <input value={form.shipTo} onChange={(e) => setForm({ ...form, shipTo: e.target.value })} placeholder="ShipTo" className="border rounded px-2 py-1.5" />
        <select value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} className="border rounded px-2 py-1.5 bg-white">
          <option>M-OPC-BAG-001</option>
          <option>M-OPC-CURAH-001</option>
        </select>
        <input type="number" value={form.qty} onChange={(e) => setForm({ ...form, qty: Number(e.target.value) })} className="border rounded px-2 py-1.5" />
        <input value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} className="border rounded px-2 py-1.5" />
        <div className={`rounded px-3 py-1.5 border text-xs ${res.ok ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-red-50 border-red-200 text-red-800"}`}>{res.msg}</div>
      </div>
      <div className="text-xs text-slate-500">
        Sisa jatah: {res.sisa === Infinity ? "∞ (tidak dicek)" : res.sisa} — JTD-P01 dalam sisa, JTD-N01 over, E01 tepat sisa, E03 curah tidak dicek. Bulan 12 quota 1000, actual 750 → sisa 250.
      </div>
      <div className="flex gap-2 text-xs">
        <button onClick={() => setForm({ ...form, qty: 250 })} className="border rounded px-2 py-1 bg-emerald-50">
          qty 250 = sisa → E01 ok sisa 0
        </button>
        <button onClick={() => setForm({ ...form, qty: 251 })} className="border rounded px-2 py-1 bg-red-50">
          qty 251 &gt; sisa 250 → N01 fail
        </button>
        <button onClick={() => setForm({ ...form, material: "M-OPC-CURAH-001", qty: 9999 })} className="border rounded px-2 py-1 bg-slate-50">
          Curah 9999 → E03 tidak dicek (lolos)
        </button>
      </div>
    </div>
  );
}
