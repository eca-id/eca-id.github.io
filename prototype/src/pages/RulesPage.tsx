import { useState } from "react";
import { Badge } from "../components/Badge";
import { BillingDemo } from "../components/BillingDemo";
import { DoDemo } from "../components/DoDemo";
import { JatahDemo } from "../components/JatahDemo";

function MatrixDemo() {
  const [district, setDistrict] = useState("102401");
  const [soldTo, setSoldTo] = useState("100");
  const allowed: Record<string, string[]> = { "100": ["102401", "102402"], "400": ["120101"] };
  const isAllowed = (allowed[soldTo] || []).includes(district);
  return (
    <div className="space-y-2 text-sm">
      <div className="grid sm:grid-cols-3 gap-2">
        <input value={soldTo} onChange={(e) => setSoldTo(e.target.value)} placeholder="SoldTo" className="border rounded px-2 py-1.5" />
        <input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="District" className="border rounded px-2 py-1.5" />
        <div className={`rounded px-3 py-1.5 border ${isAllowed ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-red-50 border-red-200 text-red-800"}`}>
          {isAllowed ? "✓ District diizinkan matrix" : "✗ STD-N03: district dilarang matrix → ditolak"}
        </div>
      </div>
      <div className="text-xs text-slate-500">§5.4(b) pembatasan area penjualan. SO online lahir <Badge kind="E">block need approval</Badge> (§5.4).</div>
    </div>
  );
}

export function RulesPage() {
  const [tab, setTab] = useState<"jatah" | "do" | "billing" | "matrix">("jatah");
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Aturan Lintas Proses — Fase 2</h1>
      <p className="text-sm text-slate-500">
        Mesin pusat §5: pricing, credit, jatah, matrix, DO 30 hari, billing 5 tahap. Semua N-case tidak menyimpan dokumen, semua E-case inklusif & boundary teruji.
      </p>

      <div className="flex gap-2 text-sm flex-wrap">
        {[
          ["jatah", "Jatah Distributor (JTD-*)"],
          ["do", "DO Lifecycle 30 hari (STD-E01/E02)"],
          ["billing", "Billing 5 Tahap (§5.7)"],
          ["matrix", "Matrix Area & SO Block"],
        ].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k as any)} className={`px-3 py-1.5 rounded border ${tab === k ? "bg-slate-900 text-white" : "bg-white"}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        {tab === "jatah" && (
          <>
            <div className="font-semibold mb-3">Jatah Distributor — hanya standar + bag (JTD-E03)</div>
            <JatahDemo />
          </>
        )}
        {tab === "do" && (
          <>
            <div className="font-semibold mb-3">DO Masa Berlaku — default 30 hari, override per sold-to/SO</div>
            <DoDemo />
          </>
        )}
        {tab === "billing" && (
          <>
            <div className="font-semibold mb-3">Billing Bertahap — 5 tahap jam 00:00 (§5.7)</div>
            <BillingDemo />
          </>
        )}
        {tab === "matrix" && (
          <>
            <div className="font-semibold mb-3">Matrix Area & SO Block</div>
            <MatrixDemo />
          </>
        )}
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm">
        <div className="font-medium">Coverage Fase 2</div>
        <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-700">
          <li>
            <Badge kind="P">PRC-P01…P04</Badge> pricing fallback & harga tebus, <Badge kind="N">N01…N03</Badge> incompletion, <Badge kind="E">E01…E06</Badge> validity & rounding
          </li>
          <li>
            <Badge kind="P">CRL-P01</Badge> limit & guarantee, <Badge kind="E">E01…E04</Badge> expiry prospektif
          </li>
          <li>
            <Badge kind="N">STD-N05</Badge> credit over, <Badge kind="E">E01</Badge> DO 31 hari expired → sisa SO, <Badge kind="E">E02</Badge> override, <Badge kind="E">SPL-E01</Badge> partial credit
          </li>
          <li>
            <Badge kind="E">STD-E03…E05</Badge> billing batas 6/7 & bulan 28-31 & 31 Des→1 Jan
          </li>
          <li>
            <Badge kind="N">ENH-E03</Badge> kenaikan/penurunan jaminan prospektif (hanya DO berikutnya)
          </li>
        </ul>
      </div>
    </div>
  );
}
