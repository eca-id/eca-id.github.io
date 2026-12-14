import { useState } from "react";
import { BILLING_STAGES, getTahap } from "../lib/doLifecycle";

export function BillingDemo() {
  const [day, setDay] = useState(6);
  const [monthDays, setMonthDays] = useState(31);
  const tahap = getTahap(day);
  const stage = BILLING_STAGES.find((s) => s.tahap === tahap)!;

  return (
    <div className="space-y-3 text-sm">
      <div className="grid sm:grid-cols-3 gap-2 items-center">
        <label className="flex flex-col gap-1">
          Tgl delivery (1-31)
          <input type="range" min={1} max={monthDays} value={day} onChange={(e) => setDay(Number(e.target.value))} />
          <span className="font-mono">tgl {day}</span>
        </label>
        <label className="flex flex-col gap-1">
          Hari dalam bulan
          <select value={monthDays} onChange={(e) => setMonthDays(Number(e.target.value))} className="border rounded px-2 py-1.5 bg-white">
            <option value={28}>28 (Feb)</option>
            <option value={29}>29 (Feb kabisat)</option>
            <option value={30}>30</option>
            <option value={31}>31</option>
          </select>
        </label>
        <div className="rounded border bg-slate-50 p-3">
          <div>
            Tahap <b>{tahap}</b> (tgl {stage.fromDay}–{stage.toDay}) → invoicing <b>{stage.invoicing}</b>
          </div>
          <div className="text-xs text-slate-500">STD-E03: 6 23:59 = I vs 7 00:01 = II. STD-E04: Tahap V sampai akhir bulan (28/29/30/31). 31 Des → 1 Jan fiskal E05.</div>
        </div>
      </div>

      <div className="flex gap-2 text-xs">
        <button onClick={() => setDay(6)} className="border rounded px-2 py-1 bg-emerald-50">
          6 23:59 → I (batas)
        </button>
        <button onClick={() => setDay(7)} className="border rounded px-2 py-1 bg-amber-50">
          7 00:01 → II
        </button>
        <button onClick={() => { setMonthDays(28); setDay(28); }} className="border rounded px-2 py-1 bg-slate-50">
          Feb 28 → V (28-31)
        </button>
        <button onClick={() => { setMonthDays(31); setDay(31); }} className="border rounded px-2 py-1 bg-slate-50">
          31 → V, invoicing 1 Jan
        </button>
      </div>

      <div className="border rounded p-3 bg-white">
        <div className="font-medium mb-2">Jadwal 5 tahap (§5.7) — pengecualian Batam/ekspor tidak bertahap</div>
        <table className="w-full text-xs">
          <thead>
            <tr className="text-slate-500">
              <th className="text-left p-1">Tahap</th>
              <th className="text-left p-1">Periode</th>
              <th className="text-left p-1">Invoicing</th>
            </tr>
          </thead>
          <tbody>
            {BILLING_STAGES.map((s) => (
              <tr key={s.tahap} className={`border-t ${s.tahap === tahap ? "bg-emerald-50 font-medium" : ""}`}>
                <td className="p-1">{s.tahap}</td>
                <td className="p-1">tgl {s.fromDay}–{s.toDay}</td>
                <td className="p-1">tgl {s.invoicing}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
