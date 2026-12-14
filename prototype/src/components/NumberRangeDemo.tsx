import { useEffect, useState } from "react";
import { validateNumber } from "../lib/numberRange";

type Range = { doc: string; total: string; SP: string; SG: string; ST: string; note?: string };

export function NumberRangeDemo() {
  const [ranges, setRanges] = useState<Range[]>([]);
  const [doc, setDoc] = useState("SO Standar ZOR");
  const [num, setNum] = useState(11000000);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/numberRanges.json`)
      .then((r) => r.json())
      .then((j) => setRanges(j.ranges));
  }, []);

  const res = ranges.length ? validateNumber(doc, num, ranges) : null;

  return (
    <div className="space-y-3">
      <div className="grid sm:grid-cols-3 gap-2">
        <select value={doc} onChange={(e) => setDoc(e.target.value)} className="border rounded px-2 py-2 bg-white">
          {ranges.map((r) => (
            <option key={r.doc} value={r.doc}>
              {r.doc}
            </option>
          ))}
        </select>
        <input type="number" value={num} onChange={(e) => setNum(Number(e.target.value))} className="border rounded px-2 py-2" />
        <div className={`rounded px-3 py-2 text-sm font-medium ${res?.valid ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
          {res ? `${res.valid ? "✓" : "✗"} ${res.msg}` : "…"}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setNum(11000000)} className="text-xs border rounded px-2 py-1 bg-slate-50">SP pertama 11000000</button>
        <button onClick={() => setNum(16999999)} className="text-xs border rounded px-2 py-1 bg-slate-50">SP terakhir 16999999</button>
        <button onClick={() => setNum(17000000)} className="text-xs border rounded px-2 py-1 bg-slate-50">SP→SG batas 17000000 (ORG-Eo)</button>
        <button onClick={() => setNum(17000000 - 1)} className="text-xs border rounded px-2 py-1 bg-slate-50">17000000-1 = 16999999</button>
        <button onClick={() => setNum(17000000 + 1)} className="text-xs border rounded px-2 py-1 bg-slate-50">17000000+1</button>
        <button onClick={() => setNum(17000000 + 7000000)} className="text-xs border rounded px-2 py-1 bg-slate-50">SG terakhir 23999999</button>
        <button onClick={() => setNum(99)} className="text-xs border rounded px-2 py-1 bg-red-50">Edge 99 → fail (CUS-E01)</button>
        <button onClick={() => setNum(10000)} className="text-xs border rounded px-2 py-1 bg-red-50">Edge 10000 ZTRA → fail</button>
      </div>

      <div className="text-xs text-slate-500">
        Uji Lampiran A: <b>pertama / terakhir / terakhir+1 harus error</b> dan <b>tidak loncat ke company lain</b> (ENH-P01/E05). Ubah tipe ke <i>SO Ekspor ZEX</i> untuk lihat range terbalik §12 #1.
      </div>
    </div>
  );
}
