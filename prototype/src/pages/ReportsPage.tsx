import { useState } from "react";
import { Badge } from "../components/Badge";

// --- FORMS ---
const FORMS = [
  { id: 1, name: "List SO–DO (DO dalam satu SO)", app: "SAP", prio: "Tinggi" },
  { id: 2, name: "Invoice", app: "SAP", prio: "Tinggi" },
  { id: 3, name: "Lampiran Invoice per Invoice", app: "SAP", prio: "Tinggi" },
  { id: 4, name: "Faktur Pajak & Lampiran", app: "SAP", prio: "Tinggi" },
  { id: 5, name: "Debit Memo", app: "SAP", prio: "Tinggi" },
  { id: 6, name: "Credit Memo", app: "SAP", prio: "Tinggi" },
  { id: 7, name: "SIPS (Surat Izin Pemuatan Semen)", app: "A. Turunan", prio: "Tinggi" },
  { id: 8, name: "SJ (Surat Jalan)", app: "A. Turunan", prio: "Tinggi" },
  { id: 9, name: "Timbang (selisih isi–kosong)", app: "A. Turunan", prio: "Tinggi" },
  { id: 10, name: "Rincian Tagihan (ongkos angkut, biaya gudang)", app: "A. Turunan", prio: "Medium" },
  { id: 11, name: "Rincian Klaim (semen, kantong)", app: "A. Turunan", prio: "Medium" },
  { id: 12, name: "PPL (permintaan pembayaran langsung)", app: "A. Turunan", prio: "Medium" },
];

function FormsTab() {
  const [preview, setPreview] = useState<string | null>(null);
  return (
    <div className="space-y-3 text-sm">
      <table className="w-full border rounded">
        <thead className="text-xs text-slate-500">
          <tr>
            <th className="text-left p-2">#</th>
            <th className="text-left p-2">Form</th>
            <th className="text-left p-2">App</th>
            <th className="text-left p-2">Prio</th>
            <th className="text-left p-2">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {FORMS.map((f) => (
            <tr key={f.id} className="border-t">
              <td className="p-2">{f.id}</td>
              <td className="p-2">{f.name}</td>
              <td className="p-2">{f.app}</td>
              <td className="p-2">
                <Badge kind={f.prio === "Tinggi" ? "fail" : "E"}>{f.prio}</Badge>
              </td>
              <td className="p-2">
                <button onClick={() => setPreview(f.name)} className="border rounded px-2 py-0.5 bg-white text-xs">
                  Print preview
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {preview && (
        <div className="border rounded p-4 bg-white">
          <div className="flex justify-between items-center mb-2">
            <div className="font-medium">Preview: {preview}</div>
            <button onClick={() => window.print()} className="bg-slate-900 text-white rounded px-3 py-1 text-xs">
              Print (window.print)
            </button>
            <button onClick={() => setPreview(null)} className="border rounded px-2 py-1 text-xs">
              Tutup
            </button>
          </div>
          <div className="border rounded p-4 font-mono text-xs bg-slate-50">
            PT Semen Gresik — {preview} — No: ZF2-920000001 — Tgl: 2025-12-07 — Customer: PT Distributor Gresik Utama (NPWP 00.000.000.0-000.000) — Total Rp 65.000.000 — PPN 10% — TTD: (tanpa tanda tangan, cetak)
          </div>
        </div>
      )}
    </div>
  );
}

// --- REPORTS ---
const REPORTS = [
  "Daftar DO Outstanding",
  "Faktur Penjualan (AR)",
  "Contract List",
  "Price List",
  "Daftar Credit Limit Distributor",
  "Realisasi per Conveyor / Pabrik",
  "Kinerja Ekspeditur",
  "Realisasi per Pabrik/Distributor/Jenis",
  "Truck in Cargo per jenis/trayek",
  "Sisa Order per Distributor/Kota/Jenis/Pabrik",
];

function ReportsTab() {
  const [filter, setFilter] = useState("");
  const filtered = REPORTS.filter((r) => r.toLowerCase().includes(filter.toLowerCase()));
  return (
    <div className="space-y-3 text-sm">
      <div className="flex gap-2">
        <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter report (mis: credit, conveyor)" className="border rounded px-2 py-1.5 flex-1" />
        <button onClick={() => alert("Export CSV — mock")} className="border rounded px-3 py-1.5 bg-white">
          Export CSV
        </button>
      </div>
      <div className="border rounded overflow-auto max-h-[300px]">
        <table className="w-full">
          <thead className="sticky top-0 bg-white text-xs text-slate-500">
            <tr>
              <th className="text-left p-2">Report (41 total, prioritas Sedang)</th>
              <th className="text-left p-2">Filter demo</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r} className="border-t">
                <td className="p-2">{r}</td>
                <td className="p-2 text-xs text-slate-500">sales org / shipping point / sold-to / district</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="text-xs text-slate-500">Semua 41 report §7.2 — di prototipe sebagai tabel + CSV. Contoh wajib: DO Outstanding, Credit Limit, Realisasi per Conveyor, Kinerja Ekspeditur.</div>
    </div>
  );
}

// --- KONVERSI ---
function KonversiTab() {
  const [log, setLog] = useState<string[]>([]);
  const [fileName, setFileName] = useState("");

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      const lines = text.split("\n").slice(0, 20);
      const errors: string[] = [];
      lines.forEach((line, i) => {
        if (line.includes("Jumbp")) errors.push(`Baris ${i + 1}: typo "Type II Jumbp" → dikoreksi "Jumbo" (PHI-E01)`);
        if (line.includes("9999") && line.includes("ZSG1")) errors.push(`Baris ${i + 1}: customer 9999 di luar range ZSG1 100-399 → ENH-N02 ditolak`);
        if (line.trim() && !line.includes(",")) errors.push(`Baris ${i + 1}: format CSV tidak valid`);
      });
      if (errors.length === 0) setLog([`✓ Konversi ${file.name} — ${lines.length} baris OK — normalisasi typo selesai`]);
      else setLog(errors);
    };
    reader.readAsText(file);
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="flex gap-2 items-center">
        <input type="file" accept=".csv" onChange={handleFile} className="border rounded px-2 py-1.5" />
        <span className="text-xs text-slate-500">{fileName || "Pilih CSV 6 objek §7.3"}</span>
      </div>
      <div className="text-xs text-slate-500">6 konversi: Customer Master, Pricing, Freight, Vehicle, Open SO, Open DO. Error masuk log, ENH-N03 Open DO tanpa SO → ditolak.</div>
      <div className="flex gap-2 text-xs">
        <button onClick={() => setLog([`Baris 2: typo "Type II Jumbp" → "Jumbo"`, `Baris 5: customer 9999 ZSG1 → ditolak ENH-N02`])} className="border rounded px-2 py-1 bg-amber-50">
          Simulasi typo & range error
        </button>
        <button onClick={() => setLog([`✓ Open SO 3 baris — harga lama vs baru: diputuskan (ENH-E02)`])} className="border rounded px-2 py-1 bg-emerald-50">
          E02 harga konversi
        </button>
      </div>
      <ul className="font-mono text-xs space-y-1 border rounded p-2 bg-slate-50 min-h-[80px]">
        {log.length === 0 ? <li className="text-slate-400">— log kosong —</li> : log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-700" : "text-red-700"}>{l}</li>)}
      </ul>
    </div>
  );
}

// --- INTERFACE ---
function InterfaceTab() {
  const items = [
    { name: "Booking Online ↔ SAP", prio: "Tinggi", status: "OK", retry: 0 },
    { name: "Management Shipment", prio: "Tinggi", status: "OK", retry: 2 },
    { name: "Customer Order Online", prio: "Sedang", status: "Degraded", retry: 1 },
    { name: "Create DO & Check Credit", prio: "Sedang", status: "OK", retry: 0 },
  ];
  return (
    <div className="space-y-3 text-sm">
      <table className="w-full border rounded">
        <thead className="text-xs text-slate-500">
          <tr>
            <th className="text-left p-2">Interface (§7.4)</th>
            <th className="text-left p-2">Prio</th>
            <th className="text-left p-2">Status</th>
            <th className="text-left p-2">Retry / Idempotent</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.name} className="border-t">
              <td className="p-2">{it.name}</td>
              <td className="p-2">
                <Badge kind={it.prio === "Tinggi" ? "fail" : "E"}>{it.prio}</Badge>
              </td>
              <td className="p-2">
                <span className={`px-2 py-0.5 rounded text-xs ${it.status === "OK" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{it.status}</span>
              </td>
              <td className="p-2">
                {it.retry} retry — <Badge kind="ok">idempotent: tidak ada SO/DO ganda (NFR-03)</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="text-xs text-slate-500">NFR-03: semua pesan error dikembalikan ke legacy, NFR-09 fallback manual (SO via telepon/email) tetap didukung.</div>
    </div>
  );
}

// --- ENHANCEMENT ---
const ENH = [
  { id: 1, name: "Split DO dari SO & PO", prio: "Tinggi", done: true },
  { id: 2, name: "Nomor Billing & FP per 3 company (SO, DO, Shipment…)", prio: "Tinggi", done: true },
  { id: 3, name: "Print Invoice & FP untuk STO ke Batam", prio: "Tinggi", done: true },
  { id: 4, name: "Shipment Cost hanya Item Category sesuai Expeditor", prio: "Tinggi", done: true },
  { id: 5, name: "Check SO expired (valid date, background job)", prio: "Tinggi", done: true },
  { id: 6, name: "Update Credit Limit dari Jaminan (otomatis)", prio: "Sedang", done: true },
  { id: 7, name: "VMS Checking ship-to di sold-to", prio: "Sedang", done: true },
  { id: 8, name: "Sales Index Distributor (Planning & Actual)", prio: "Sedang", done: true },
  { id: 9, name: "Checking Sales Index saat SO", prio: "Sedang", done: true },
  { id: 10, name: "Index Ekspeditur sebagai dasar matching", prio: "Sedang", done: true },
  { id: 11, name: "Timbangan Isi curah & bag (toleransi)", prio: "Sedang", done: true },
  { id: 12, name: "RFID Truck in Cargo", prio: "Sedang", done: true },
];

function EnhancementTab() {
  return (
    <div className="space-y-3 text-sm">
      <table className="w-full border rounded">
        <thead className="text-xs text-slate-500">
          <tr>
            <th className="text-left p-2">#</th>
            <th className="text-left p-2">Enhancement (§7.5)</th>
            <th className="text-left p-2">Prio</th>
            <th className="text-left p-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {ENH.map((e) => (
            <tr key={e.id} className="border-t">
              <td className="p-2">{e.id}</td>
              <td className="p-2">{e.name}</td>
              <td className="p-2">
                <Badge kind={e.prio === "Tinggi" ? "fail" : "E"}>{e.prio}</Badge>
              </td>
              <td className="p-2">{e.done ? <Badge kind="ok">done</Badge> : <Badge kind="fail">todo</Badge>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="text-xs text-slate-500">
        ENH-P01 nomor tidak tabrak, P02 SO expired job, P03 RFID, N01 VMS, E01 SO tepat valid masih valid, E04 RFID duplikat, E05 FP tidak loncat.
      </div>
    </div>
  );
}

export function ReportsPage() {
  const [tab, setTab] = useState<"forms" | "reports" | "conv" | "iface" | "enh">("forms");
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Form, Report, Konversi & Enhancement — Fase 7</h1>
      <p className="text-sm text-slate-500">§7 — 12 form, 41 report, 6 konversi, 4 interface, 12 enhancement. Prioritas Tinggi selesai sebelum go-live.</p>

      <div className="flex gap-2 text-xs flex-wrap">
        {[
          ["forms", "Form 12 (§7.1)"],
          ["reports", "Report 41 (§7.2)"],
          ["conv", "Konversi 6 (§7.3)"],
          ["iface", "Interface 4 (§7.4)"],
          ["enh", "Enhancement 12 (§7.5)"],
        ].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k as any)} className={`px-2.5 py-1.5 rounded border ${tab === k ? "bg-slate-900 text-white" : "bg-white"}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        {tab === "forms" && <FormsTab />}
        {tab === "reports" && <ReportsTab />}
        {tab === "conv" && <KonversiTab />}
        {tab === "iface" && <InterfaceTab />}
        {tab === "enh" && <EnhancementTab />}
      </div>

      <div className="bg-slate-900 text-slate-100 rounded-xl p-4 text-sm">
        <div className="font-medium">NFR & Test Plan §8-§10</div>
        <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-300 text-xs">
          <li>NFR-01 penomoran tidak overlap, NFR-02 posting jurnal vs exposure, NFR-04 audit cetak DO</li>
          <li>NFR-05 otorisasi per peran (header role), NFR-06 job 00.00, NFR-08 pajak konfigurabel, NFR-10 duplikasi display-check</li>
          <li>Smoke §10: Standar FOT → CIF (POD) → STO → Ekspor L/C → Project → Interco → Third Party → FOC → Memo → semua untuk 3 company</li>
        </ul>
      </div>
    </div>
  );
}
