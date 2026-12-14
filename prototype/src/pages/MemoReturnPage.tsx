import { useState } from "react";
import { Badge } from "../components/Badge";
import { useDemoStore } from "../store/useDemoStore";

// --- Third Party ---
function ThirdPartyTab() {
  const { bumpDoc } = useDemoStore();
  const [so, setSo] = useState<string | null>(null);
  const [pr, setPr] = useState<string | null>(null);
  const [po, setPo] = useState<string | null>(null);
  const [miro, setMiro] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [qty, setQty] = useState(100);

  function createSO() {
    const s = String(bumpDoc("ZTS", "SG" as any));
    const p = String(8200000000 + Math.floor(Math.random() * 100000000));
    setSo(s);
    setPr(p);
    setLog((l) => [`✓ TPS-P01: SO ZTS ${s} disimpan → PR ZRTS ${p} otomatis (tipe ZRTS 8200...)`, ...l]);
  }
  function createPO() {
    if (!pr) return setLog((l) => [`✗ TPS-N02: PO tanpa referensi PR → ditolak [ASUMSI]`, ...l]);
    const p = String(bumpDoc("ZTS1", "SG" as any));
    setPo(p);
    setLog((l) => [`✓ PO ZTS1 ${p} dari PR ${pr} — vendor kirim langsung ke customer + delivery doc`, ...l]);
  }
  function doMiro() {
    if (!po) return setLog((l) => [`✗ TPS-N03: vendor tidak ada → PO gagal`, ...l]);
    setMiro(true);
    setLog((l) => [`✓ MIRO posted oleh Purchasing — vendor tagih, FI posting`, ...l]);
  }
  function doBilling() {
    if (!miro) return setLog((l) => [`✗ TPS-N01: billing sebelum MIRO → tidak diperbolehkan`, ...l]);
    setLog((l) => [`✓ TPS-P02: billing ZTS bertahap — margin = billing − MIRO`, ...l]);
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="flex gap-2 items-center">
        <input type="number" value={qty} onChange={(e) => setQty(Number(e.target.value))} className="border rounded px-2 py-1.5 w-24" />
        <button onClick={createSO} className="bg-emerald-600 text-white rounded px-3 py-1.5">
          Create SO ZTS
        </button>
        <button onClick={createPO} className="bg-slate-900 text-white rounded px-3 py-1.5">
          Create PO ZTS1
        </button>
        <button onClick={doMiro} className="bg-blue-600 text-white rounded px-3 py-1.5">
          MIRO (Purchasing)
        </button>
        <button onClick={doBilling} className="bg-emerald-600 text-white rounded px-3 py-1.5">
          Billing ZTS
        </button>
      </div>
      <div className="text-xs text-slate-500">SO {so ?? "—"} → PR {pr ?? "—"} → PO {po ?? "—"} → MIRO {miro ? "posted" : "—"}. E01 ubah qty setelah PR/PO harus sync. E02 vendor kirim sebagian → billing parsial. E03 SO batal setelah PO → PR/PO batal.</div>
      <div className="flex gap-2 text-xs">
        <Badge kind="P">P01 PR otomatis</Badge> <Badge kind="P">P02 MIRO→billing</Badge> <Badge kind="N">N01 billing sblm MIRO</Badge>
      </div>
      <ul className="font-mono text-xs space-y-1">{log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-700" : "text-red-700"}>{l}</li>)}</ul>
    </div>
  );
}

// --- FOC ---
function FocTab() {
  const { bumpDoc } = useDemoStore();
  const [log, setLog] = useState<string[]>([]);
  const [usage, setUsage] = useState("sumbangan");
  const [refRetur, setRefRetur] = useState("");

  function createFoc() {
    if (!usage) return setLog((l) => [`✗ FOC-N02: usage indicator kosong → incomplete`, ...l]);
    if (refRetur && !refRetur.startsWith("ZRE")) return setLog((l) => [`✗ FOC-N03: referensi retur tidak ada → ditolak`, ...l]);
    const so = String(bumpDoc("ZFC", "SG" as any));
    setLog((l) => [`✓ FOC-P01: SO FOC ZFC ${so} usage=${usage} ${refRetur ? `ref retur ${refRetur} (P02 data disalin)` : "donasi/sampel" }`, ...l]);
    setLog((l) => [`  → DO ZFC + billing ZFC (bernilai 0, tetap tercipta untuk stok/jurnal) — FOC-E03`, ...l]);
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="grid sm:grid-cols-3 gap-2">
        <select value={usage} onChange={(e) => setUsage(e.target.value)} className="border rounded px-2 py-1.5 bg-white">
          <option value="sumbangan">sumbangan</option>
          <option value="sampel">sampel</option>
          <option value="pakai_sendiri">pakai sendiri</option>
          <option value="">(kosong) → N02</option>
        </select>
        <input value={refRetur} onChange={(e) => setRefRetur(e.target.value)} placeholder="Ref SO retur (ZRE-... untuk penggantian)" className="border rounded px-2 py-1.5" />
        <button onClick={createFoc} className="bg-emerald-600 text-white rounded px-3 py-1.5">
          Create SO ZFC
        </button>
      </div>
      <div className="text-xs text-slate-500">FOC-N01 tanpa persetujuan analisa → kontrol prosedural. E01 qty &gt; qty retur → ditolak. E02 split DO boleh.</div>
      <ul className="font-mono text-xs space-y-1">{log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-700" : "text-red-700"}>{l}</li>)}</ul>
    </div>
  );
}

// --- Debit Memo ---
function DebitTab() {
  const store = useDemoStore();
  const [inv, setInv] = useState("ZF2-920000001");
  const [log, setLog] = useState<string[]>([]);
  const [dmr, setDmr] = useState<string | null>(null);

  function createDMR() {
    if (!inv) return setLog((l) => [`✗ DMR-N01: DMR tanpa ref invoice → ditolak`, ...l]);
    const id = String(store.bumpDoc("ZDR", "SG"));
    setDmr(id);
    setLog((l) => [`✓ DMR ZDR ${id} ref ${inv} — data disalin, assign sales area/office/group → kirim ke Accounting`, ...l]);
  }
  function approve() {
    if (!dmr) return setLog((l) => [`✗ Belum ada DMR`, ...l]);
    if (store.role !== "Accounting") return setLog((l) => [`✗ DMR-N03: dibuat oleh ${store.role} bukan Accounting → otorisasi menolak`, ...l]);
    const zl2 = String(store.bumpDoc("ZL2", "SG"));
    setLog((l) => [`✓ Accounting approve → ZL2 ${zl2} posting otomatis (AR +) — DMR-P01`, ...l]);
  }
  function reject() {
    setLog((l) => [`✓ DMR ${dmr} di-reject — status rejected, tidak ada ZL2 (P02)`, ...l]);
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="flex gap-2">
        <input value={inv} onChange={(e) => setInv(e.target.value)} placeholder="Invoice ref" className="border rounded px-2 py-1.5 flex-1" />
        <button onClick={createDMR} className="bg-emerald-600 text-white rounded px-3 py-1.5">
          Create DMR ZDR
        </button>
        <button onClick={approve} className="bg-slate-900 text-white rounded px-3 py-1.5">
          Approve → ZL2
        </button>
        <button onClick={reject} className="border rounded px-3 py-1.5">
          Reject
        </button>
      </div>
      <div className="text-xs text-slate-500">Peran saat ini: {store.role} (ganti di header). DMR-N02 ZL2 tanpa DMR ditolak. E02 periode FI closed → posting ke periode terbuka.</div>
      <ul className="font-mono text-xs space-y-1">{log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-700" : "text-red-700"}>{l}</li>)}</ul>
    </div>
  );
}

// --- Credit Memo ---
function CreditTab() {
  const store = useDemoStore();
  const [bill, setBill] = useState("ZF2-920000001");
  const [log, setLog] = useState<string[]>([]);
  const [cmr, setCmr] = useState<string | null>(null);

  function createCMR() {
    if (!bill) return setLog((l) => [`✗ CMR-N01: tanpa billing ref → ditolak`, ...l]);
    const id = String(store.bumpDoc("ZCR", "SG"));
    setCmr(id);
    setLog((l) => [`✓ CMR ZCR ${id} ref ${bill} — tanpa schedule line → ke Accounting`, ...l]);
  }
  function approve() {
    if (!cmr) return;
    const zg2 = String(store.bumpDoc("ZG2", "SG"));
    setLog((l) => [`✓ CMR approve → ZG2 ${zg2} posting otomatis (AR -) — CMR-P01`, ...l]);
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="flex gap-2">
        <input value={bill} onChange={(e) => setBill(e.target.value)} className="border rounded px-2 py-1.5 flex-1" />
        <button onClick={createCMR} className="bg-emerald-600 text-white rounded px-3 py-1.5">
          Create CMR ZCR
        </button>
        <button onClick={approve} className="bg-slate-900 text-white rounded px-3 py-1.5">
          Approve → ZG2
        </button>
      </div>
      <div className="text-xs text-slate-500">N02 nilai &gt; invoice → ditolak. E01 beberapa CMR parsial kumulatif ≤ invoice. E02 sudah dibayar → kredit di AR.</div>
      <ul className="font-mono text-xs space-y-1">{log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-700" : "text-red-700"}>{l}</li>)}</ul>
    </div>
  );
}

// --- Return ---
function ReturnTab() {
  const store = useDemoStore();
  const [inv, setInv] = useState("ZF2-920000001");
  const [qty, setQty] = useState(10);
  const [log, setLog] = useState<string[]>([]);

  function createReturn() {
    if (!inv) return setLog((l) => [`✗ RET-N01: tanpa invoice → ditolak`, ...l]);
    if (qty > 100) return setLog((l) => [`✗ RET-N02: qty ${qty} > invoice qty 100 → ditolak`, ...l]);
    const so = String(store.bumpDoc("ZRE", "SG"));
    setLog((l) => [`✓ RET-P01: SO Return ZRE ${so} ref ${inv} qty ${qty}`, ...l]);
    const doR = `ZLR-${so}`;
    setLog((l) => [`✓ DO Return ZLR ${doR} — stok masuk blocked (tidak available)`, ...l]);
    const cm = String(store.bumpDoc("ZRE", "SG")); // billing ZRE
    setLog((l) => [`✓ Credit Memo Return ZRE ${cm} ref ${doR} (oleh Accounting) → AR turun`, ...l]);
    setLog((l) => [`  → P02 jika barang rusak → SO FOC penggantian | P03 blocked → scrap/available`, ...l]);
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="grid sm:grid-cols-3 gap-2">
        <input value={inv} onChange={(e) => setInv(e.target.value)} className="border rounded px-2 py-1.5" />
        <input type="number" value={qty} onChange={(e) => setQty(Number(e.target.value))} className="border rounded px-2 py-1.5" />
        <button onClick={createReturn} className="bg-emerald-600 text-white rounded px-3 py-1.5">
          Create Return
        </button>
      </div>
      <div className="text-xs text-slate-500">N03 CM Return sebelum DO Return ditolak. E01 retur parsial 2× ≤ qty invoice. E03 semen curah tidak fisik → credit/FOC.</div>
      <ul className="font-mono text-xs space-y-1">{log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-700" : "text-red-700"}>{l}</li>)}</ul>
    </div>
  );
}

// --- Invoice Correction ---
function IcrTab() {
  const store = useDemoStore();
  const [log, setLog] = useState<string[]>([]);
  const [bill, setBill] = useState("ZF2-920000001");

  function createIcr() {
    if (!bill) return setLog((l) => [`✗ ICR-N01: tanpa ref billing → ditolak`, ...l]);
    const zrk = String(store.bumpDoc("ZRK", "SG"));
    setLog((l) => [`✓ ICR-P01: SO Invoice Correction ZRK ${zrk} ref ${bill}`, ...l]);
    const zg2 = String(store.bumpDoc("ZG2", "SG"));
    setLog((l) => [`✓ Billing ZG2 ${zg2} — credit hapus nilai lama + debit nilai baru — langsung (tidak bertahap)`, ...l]);
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="flex gap-2">
        <input value={bill} onChange={(e) => setBill(e.target.value)} className="border rounded px-2 py-1.5 flex-1" />
        <button onClick={createIcr} className="bg-emerald-600 text-white rounded px-3 py-1.5">
          Create ZRK
        </button>
      </div>
      <div className="text-xs text-slate-500">ICR-N02 ditolak Accounting → reject. E01 sudah FP → FP pengganti. E03 lintas tahap tetap langsung.</div>
      <ul className="font-mono text-xs space-y-1">{log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-700" : "text-red-700"}>{l}</li>)}</ul>
    </div>
  );
}

export function MemoReturnPage() {
  const [tab, setTab] = useState<"tp" | "foc" | "dmr" | "cmr" | "ret" | "icr">("tp");
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Third Party / FOC / Memo / Return — Fase 5</h1>
      <p className="text-sm text-slate-500">§6.6-6.11 — PR otomatis, MIRO guard, billing 0, approve/reject, blocked stock.</p>

      <div className="flex gap-2 text-xs flex-wrap">
        {[
          ["tp", "Third Party ZTS (§6.6)"],
          ["foc", "Free of Charge ZFC (§6.7)"],
          ["dmr", "Debit Memo ZDR→ZL2 (§6.8)"],
          ["cmr", "Credit Memo ZCR→ZG2 (§6.9)"],
          ["ret", "Return ZRE→ZLR (§6.10)"],
          ["icr", "Invoice Correction ZRK (§6.11)"],
        ].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k as any)} className={`px-2.5 py-1.5 rounded border ${tab === k ? "bg-slate-900 text-white" : "bg-white"}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        {tab === "tp" && <ThirdPartyTab />}
        {tab === "foc" && <FocTab />}
        {tab === "dmr" && <DebitTab />}
        {tab === "cmr" && <CreditTab />}
        {tab === "ret" && <ReturnTab />}
        {tab === "icr" && <IcrTab />}
      </div>
    </div>
  );
}
