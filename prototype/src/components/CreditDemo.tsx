import { useState } from "react";
import { calcExposure, checkCredit } from "../lib/credit";

export function CreditDemo() {
  const [ex, setEx] = useState({ receivables: 2000000000, specialLiabilities: 200000000, openDOValue: 1500000000, openBillingGagal: 0 });
  const [doVal, setDoVal] = useState(800000000);
  const [limit, setLimit] = useState(4000000000);

  const exposure = calcExposure(ex);
  const res = checkCredit({ exposure, doValue: doVal, limit });

  return (
    <div className="space-y-3 text-sm">
      <div className="grid sm:grid-cols-4 gap-2">
        <label className="flex flex-col gap-1">Receivables (AR)<input type="number" value={ex.receivables} onChange={(e) => setEx({ ...ex, receivables: Number(e.target.value) })} className="border rounded px-2 py-1" /></label>
        <label className="flex flex-col gap-1">Special liabilities (DP)<input type="number" value={ex.specialLiabilities} onChange={(e) => setEx({ ...ex, specialLiabilities: Number(e.target.value) })} className="border rounded px-2 py-1" /></label>
        <label className="flex flex-col gap-1">Open DO<input type="number" value={ex.openDOValue} onChange={(e) => setEx({ ...ex, openDOValue: Number(e.target.value) })} className="border rounded px-2 py-1" /></label>
        <label className="flex flex-col gap-1">Open Billing gagal posting<input type="number" value={ex.openBillingGagal} onChange={(e) => setEx({ ...ex, openBillingGagal: Number(e.target.value) })} className="border rounded px-2 py-1" /></label>
      </div>
      <div className="grid sm:grid-cols-3 gap-2">
        <label className="flex flex-col gap-1">Nilai DO baru<input type="number" value={doVal} onChange={(e) => setDoVal(Number(e.target.value))} className="border rounded px-2 py-1" /></label>
        <label className="flex flex-col gap-1">Credit limit<input type="number" value={limit} onChange={(e) => setLimit(Number(e.target.value))} className="border rounded px-2 py-1" /></label>
        <div className={`rounded px-3 py-2 border flex items-center ${res.ok ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-red-50 border-red-200 text-red-800"}`}>{res.msg}</div>
      </div>
      <div className="text-xs text-slate-500">
        Rumus §5.6: <code>exposure = AR - DP + openDO + openBillingGagal</code> = <b>{exposure.toLocaleString("id-ID")}</b> · Open SO <b>tidak</b> dihitung. Cek saat create DO & shipment complete/GI. Jika <code>exposure + DO &gt; limit</code> → DO tidak terbentuk (STD-N05, SPL-E01).
      </div>
      <div className="flex gap-2">
        <button onClick={() => setDoVal(limit - exposure)} className="text-xs border rounded px-2 py-1 bg-white">DO = sisa limit (edge harus lulus)</button>
        <button onClick={() => setDoVal(limit - exposure + 1)} className="text-xs border rounded px-2 py-1 bg-red-50">DO = sisa+1 (harus over)</button>
        <button onClick={() => setEx({ ...ex, openBillingGagal: 50000000 })} className="text-xs border rounded px-2 py-1 bg-amber-50">Simulasi billing gagal posting (ACC-N01 → exposure naik)</button>
      </div>
    </div>
  );
}
