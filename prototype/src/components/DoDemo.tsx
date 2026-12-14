import { useState } from "react";
import { daysLeft, isDoExpired } from "../lib/doLifecycle";

export function DoDemo() {
  const [createdAt, setCreatedAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [validDays, setValidDays] = useState(30);
  const [override, setOverride] = useState(0);
  const nowStr = new Date().toISOString().slice(0, 10);
  const effDays = override > 0 ? override : validDays;
  const item = { doNumber: "ZLF-74000001", soNumber: "ZOR-17000001", soldTo: "100", createdAt, validDays: effDays, qty: 100 };
  const expired = isDoExpired(item, new Date());
  const left = daysLeft(item, new Date());

  return (
    <div className="space-y-3 text-sm">
      <div className="grid sm:grid-cols-3 gap-2">
        <label className="flex flex-col gap-1">
          Created At
          <input type="date" value={createdAt} onChange={(e) => setCreatedAt(e.target.value)} className="border rounded px-2 py-1.5" />
        </label>
        <label className="flex flex-col gap-1">
          Valid days (default 30)
          <input type="number" value={validDays} onChange={(e) => setValidDays(Number(e.target.value))} className="border rounded px-2 py-1.5" />
        </label>
        <label className="flex flex-col gap-1">
          Override per sold-to/SO (0 = pakai default)
          <input type="number" value={override} onChange={(e) => setOverride(Number(e.target.value))} className="border rounded px-2 py-1.5" />
        </label>
      </div>

      <div className={`rounded border p-3 ${expired ? "bg-red-50 border-red-200 text-red-800" : "bg-emerald-50 border-emerald-200 text-emerald-800"}`}>
        <div>
          DO {item.doNumber} dari {createdAt} + {effDays} hari → expiry {new Date(new Date(createdAt).getTime() + effDays * 86400000).toISOString().slice(0, 10)}{" "}
          {expired ? "— EXPIRED (STD-E01: item dihapus → sisa SO)" : `— sisa ${left} hari`}
        </div>
        <div className="text-xs opacity-80">STD-E02: override per sold-to/SO. E01: 31 hari → expired, 30 hari masih valid (tepat di valid date masih ok).</div>
      </div>

      <div className="flex gap-2 text-xs">
        <button onClick={() => setCreatedAt(new Date(Date.now() - 31 * 86400000).toISOString().slice(0, 10))} className="border rounded px-2 py-1 bg-red-50">
          Buat 31 hari lalu → harus expired
        </button>
        <button onClick={() => setCreatedAt(new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10))} className="border rounded px-2 py-1 bg-emerald-50">
          30 hari lalu → masih valid (tepat batas)
        </button>
        <button onClick={() => setCreatedAt(nowStr)} className="border rounded px-2 py-1 bg-slate-50">
          Hari ini → 30 hari lagi
        </button>
        <button onClick={() => setOverride(45)} className="border rounded px-2 py-1 bg-amber-50">
          Override 45 hari → STD-E02
        </button>
      </div>
    </div>
  );
}
