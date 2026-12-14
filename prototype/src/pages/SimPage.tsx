import { useState } from "react";
import { Badge, Card } from "../components/Badge";
import { validateIncoterm } from "../lib/validators";
import { useDemoStore } from "../store/useDemoStore";

const tops = ["0001", "Z007", "Z030", "Z045"] as const;
const incoterms = ["FOT", "FOB", "CIF", "CNF", "FRC"] as const;

export function SimPage() {
  const { bumpDoc } = useDemoStore();
  const [form, setForm] = useState({ soldTo: "100", shipTo: "100100100", material: "M-OPC-BAG-001", qty: 100, top: "Z030" as string, incoterm: "FOT" as string, loc: "Gresik" });
  const [log, setLog] = useState<string[]>([]);
  const [stage, setStage] = useState<"SO" | "DO" | "SHIPMENT" | "BILLING">("SO");

  const incErr = validateIncoterm(form.loc);
  const canCreateSO = !incErr && form.qty > 0 && form.soldTo && form.shipTo;

  function createSO() {
    if (!canCreateSO) {
      setLog((l) => [`✗ STD-N04/N01: ${incErr ?? "qty/soldTo invalid"} → SO tidak tersimpan`, ...l]);
      return;
    }
    // simulasi blocked saat STO? tidak, ini standar
    const company: "SG" | "SP" | "ST" = form.soldTo.startsWith("1") ? "SG" : form.soldTo.startsWith("4") ? "SP" : "ST";
    const no = bumpDoc("ZOR", company);
    setLog((l) => [`✓ STD-P01: SO ZOR ${no} (${company}) — ${form.qty} ${form.material} ${form.incoterm} ${form.loc} TOP ${form.top}`, ...l]);
    setStage("DO");
  }

  function createDO() {
    // simulasi credit check: kita pakai threshold dummy
    const fakeCreditOver = form.qty > 500; // N05 trigger
    if (fakeCreditOver) {
      setLog((l) => [`✗ STD-N05: credit exposure + DO > limit (qty ${form.qty} > 500) → DO tidak terbentuk. Pesan: over ${form.qty - 500} zak`, ...l]);
      return;
    }
    const company: "SG" | "SP" | "ST" = form.soldTo.startsWith("1") ? "SG" : form.soldTo.startsWith("4") ? "SP" : "ST";
    const no = bumpDoc("ZLF", company);
    setLog((l) => [`✓ STD-P02: DO ZLF ${no} terbentuk (credit ok) → auto shipment ZSD/ZSL`, ...l]);
    setStage("SHIPMENT");
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Simulasi SO → DO → Shipment → Billing (Std FOT/CIF)</h1>
      <p className="text-sm text-slate-500">Fase 3 preview. Fase 0 hanya mock validasi STD-N01…N07 & STD-E01…E08. Tidak ada persist — refresh hilang.</p>

      <Card title={`Form SO ZOR — stage: ${stage}`} subtitle="STD-P01, STD-N01 (ship-to), N04 (incoterm lokasi mandatory), N05 (credit)">
        <div className="grid sm:grid-cols-3 gap-3 text-sm">
          <label className="flex flex-col gap-1">Sold-to <input value={form.soldTo} onChange={(e) => setForm({ ...form, soldTo: e.target.value })} className="border rounded px-2 py-1" /></label>
          <label className="flex flex-col gap-1">Ship-to <input value={form.shipTo} onChange={(e) => setForm({ ...form, shipTo: e.target.value })} className="border rounded px-2 py-1" /></label>
          <label className="flex flex-col gap-1">Material <input value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} className="border rounded px-2 py-1" /></label>
          <label className="flex flex-col gap-1">Qty <input type="number" value={form.qty} onChange={(e) => setForm({ ...form, qty: Number(e.target.value) })} className="border rounded px-2 py-1" /></label>
          <label className="flex flex-col gap-1">TOP <select value={form.top} onChange={(e) => setForm({ ...form, top: e.target.value })} className="border rounded px-2 py-1 bg-white">{tops.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label className="flex flex-col gap-1">Incoterm <select value={form.incoterm} onChange={(e) => setForm({ ...form, incoterm: e.target.value })} className="border rounded px-2 py-1 bg-white">{incoterms.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label className="flex flex-col gap-1 sm:col-span-3">Lokasi incoterm (mandatory) <input value={form.loc} onChange={(e) => setForm({ ...form, loc: e.target.value })} placeholder="isi lokasi — kosong = STD-N04 ditolak" className="border rounded px-2 py-1" /></label>
        </div>
        {incErr && <div className="mt-2 text-xs text-red-600">✗ {incErr}</div>}
        <div className="flex gap-2 mt-3">
          <button onClick={createSO} disabled={!canCreateSO} className={`px-3 py-1.5 rounded text-sm font-medium border ${canCreateSO ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-100 text-slate-400 border-slate-200"}`}>Create SO ZOR</button>
          <button onClick={createDO} disabled={stage !== "DO"} className={`px-3 py-1.5 rounded text-sm font-medium border ${stage === "DO" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-400 border-slate-200"}`}>Create DO ZLF + Credit Check</button>
          <button onClick={() => setStage("BILLING")} disabled={stage !== "SHIPMENT"} className={`px-3 py-1.5 rounded text-sm font-medium border ${stage === "SHIPMENT" ? "bg-amber-600 text-white border-amber-600" : "bg-slate-100 text-slate-400"}`}>Billing Tahap (mock)</button>
          <button onClick={() => setLog([])} className="px-3 py-1.5 rounded text-sm border bg-white">Clear log</button>
        </div>
        <div className="mt-3 text-xs text-slate-500">
          <Badge kind="N">STD-N05</Badge> qty {">"} 500 simulasikan credit over · <Badge kind="E">STD-E01</Badge> DO 30 hari expiry → sisa SO · <Badge kind="E">E03</Badge> delivery 6 23:59 vs 7 00:01 beda tahap — akan di-demo di Fase 3 penuh.
        </div>
      </Card>

      <Card title="Audit log (NFR-04)">
        {log.length === 0 ? <div className="text-sm text-slate-400">Belum ada transaksi</div> : <ul className="text-sm font-mono space-y-1">{log.map((l, i) => <li key={i} className={l.startsWith("✗") ? "text-red-600" : "text-emerald-700"}>{l}</li>)}</ul>}
      </Card>
    </div>
  );
}
