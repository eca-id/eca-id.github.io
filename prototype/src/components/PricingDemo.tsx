import { useEffect, useState } from "react";
import { calcHargaTebus, resolvePrice, taxMatrix, taxRate, type ConditionRecord } from "../lib/pricing";

type PricingFile = { conditionRecords: ConditionRecord[]; sumbanganPihakKe3: number };

export function PricingDemo() {
  const [file, setFile] = useState<PricingFile | null>(null);
  const [q, setQ] = useState({
    priceList: "2",
    soldTo: "100",
    shipPoint: "2401",
    salesDistrict: "102401",
    top: "Z030",
    incoterm: "FOT",
    material: "M-OPC-BAG-001",
    taxCust: "3" as string,
    taxMat: "1" as string,
  });

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/pricing.json`)
      .then((r) => r.json())
      .then(setFile);
  }, []);

  const hit = file ? resolvePrice(q, file.conditionRecords) : null;
  const code = taxMatrix[`${q.taxCust}-${q.taxMat}`] ?? "A0";
  const rate = taxRate[code as keyof typeof taxRate];
  const calc = hit ? calcHargaTebus({ basePrice: hit.price, ppnPct: rate.ppn, pph22Pct: rate.pph22, sumbangan: file!.sumbanganPihakKe3 }) : null;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
        <label className="flex flex-col gap-1">
          PriceList <select value={q.priceList} onChange={(e) => setQ({ ...q, priceList: e.target.value })} className="border rounded px-2 py-1 bg-white"><option>1</option><option>2</option></select>
        </label>
        <label className="flex flex-col gap-1">
          SoldTo <input value={q.soldTo} onChange={(e) => setQ({ ...q, soldTo: e.target.value })} className="border rounded px-2 py-1" />
        </label>
        <label className="flex flex-col gap-1">
          ShipPoint <input value={q.shipPoint} onChange={(e) => setQ({ ...q, shipPoint: e.target.value })} className="border rounded px-2 py-1" />
        </label>
        <label className="flex flex-col gap-1">
          District <input value={q.salesDistrict} onChange={(e) => setQ({ ...q, salesDistrict: e.target.value })} className="border rounded px-2 py-1" />
        </label>
        <label className="flex flex-col gap-1">
          TOP <select value={q.top} onChange={(e) => setQ({ ...q, top: e.target.value })} className="border rounded px-2 py-1 bg-white"><option>Z030</option><option>Z045</option><option>0001</option></select>
        </label>
        <label className="flex flex-col gap-1">
          Incoterm <select value={q.incoterm} onChange={(e) => setQ({ ...q, incoterm: e.target.value })} className="border rounded px-2 py-1 bg-white"><option>FOT</option><option>FOB</option><option>CIF</option></select>
        </label>
        <label className="flex flex-col gap-1">
          TaxCust <select value={q.taxCust} onChange={(e) => setQ({ ...q, taxCust: e.target.value })} className="border rounded px-2 py-1 bg-white"><option value="0">0 tanpa</option><option value="1">1 PPN</option><option value="2">2 PPh22</option><option value="3">3 PPN+PPh22</option></select>
        </label>
        <label className="flex flex-col gap-1">
          TaxMat <select value={q.taxMat} onChange={(e) => setQ({ ...q, taxMat: e.target.value })} className="border rounded px-2 py-1 bg-white"><option value="0">0 tanpa</option><option value="1">1 full</option></select>
        </label>
      </div>

      <div className="rounded border bg-slate-50 p-3 text-sm">
        <div>
          Access sequence: <b>{hit ? `Level ${hit.level} (${hit.id}) → Rp ${hit.price.toLocaleString("id-ID")}` : "Tidak ada record — PRC-N01 / STD-N07 (incompletion)"}</b>
        </div>
        <div className="text-xs text-slate-500">Fallback 1→2→3. Ganti priceList dari 2 ke 1 untuk lihat CGP-P01 / PRC-E06. Kosongkan TOP untuk fallback level 3.</div>
        {hit && calc && (
          <div className="mt-2 grid sm:grid-cols-4 gap-2">
            <div className="bg-white border rounded p-2">Harga jual: <b>Rp {calc.hargaJual.toLocaleString("id-ID")}</b></div>
            <div className="bg-white border rounded p-2">PPN {rate.ppn}% ({code}): <b>Rp {calc.ppn.toLocaleString("id-ID")}</b></div>
            <div className="bg-white border rounded p-2">PPh22 {rate.pph22}%: <b>Rp {calc.pph22.toLocaleString("id-ID")}</b></div>
            <div className="bg-emerald-600 text-white rounded p-2">Harga Tebus: <b>Rp {calc.hargaTebus.toLocaleString("id-ID")}</b> <span className="text-emerald-100 text-xs">+ sumbangan {file!.sumbanganPihakKe3}</span></div>
          </div>
        )}
        <div className="mt-2 text-xs">Tax code = {code} (Cust {q.taxCust} × Mat {q.taxMat}) — uji PRC-P03/P04 & PRC-E04.</div>
      </div>
    </div>
  );
}
