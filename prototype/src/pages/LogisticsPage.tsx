import { useState } from "react";
import { Badge } from "../components/Badge";
import { useDemoStore } from "../store/useDemoStore";

// --- Shipment Cost ---
function ShipmentCostTab() {
  const { bumpDoc } = useDemoStore();
  const [log, setLog] = useState<string[]>([]);
  const [eksped, setEksped] = useState("PT Logistik Gresik");
  const [poValid, setPoValid] = useState(true);
  const [checked, setChecked] = useState(false);

  function createCost() {
    const c = String(bumpDoc("ZCD", "SG" as any));
    setLog((l) => [`✓ SCS-P01: Create shipment cost ${c} untuk ekspeditur ${eksped} (trigger harian T-2)`, ...l]);
    setChecked(false);
  }
  function doCheck() {
    setChecked(true);
    setLog((l) => [`✓ Pengecekan shipment cost selesai`, ...l]);
  }
  function doSettle() {
    if (!checked) return setLog((l) => [`✗ SCS-N01: settlement tanpa pengecekan → ditolak`, ...l]);
    if (!poValid) return setLog((l) => [`✗ SCS-N02: tidak ada PO servis valid bulan sama → gagal`, ...l]);
    setLog((l) => [`✓ SCS-P02: Settlement + alokasi PO servis bulan sama (otomatis) — SCS-E01 lintas bulan dipetakan`, ...l]);
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="grid sm:grid-cols-3 gap-2">
        <input value={eksped} onChange={(e) => setEksped(e.target.value)} placeholder="Ekspeditur" className="border rounded px-2 py-1.5" />
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={poValid} onChange={(e) => setPoValid(e.target.checked)} /> PO servis valid
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} /> Sudah dicek
        </label>
      </div>
      <div className="flex gap-2">
        <button onClick={createCost} className="bg-emerald-600 text-white rounded px-3 py-1.5">
          Create Shipment Cost
        </button>
        <button onClick={doCheck} className="bg-slate-900 text-white rounded px-3 py-1.5">
          Check
        </button>
        <button onClick={doSettle} className="bg-blue-600 text-white rounded px-3 py-1.5">
          Settle
        </button>
      </div>
      <div className="text-xs text-slate-500">SCS-N03 shipment belum complete → tidak masuk daftar. E02 item category tidak sesuai ekspeditur → tidak muncul. E03 settlement ulang tidak double.</div>
      <ul className="font-mono text-xs space-y-1">{log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-700" : "text-red-700"}>{l}</li>)}</ul>
    </div>
  );
}

// --- Rebate ---
function RebateTab() {
  const [target, setTarget] = useState(1000);
  const [actualVol, setActualVol] = useState(1000);
  const [log, setLog] = useState<string[]>([]);
  const [hasRebateFlag, setHasRebateFlag] = useState(true);

  function settle() {
    if (!hasRebateFlag) return setLog((l) => [`✗ REB-N02: customer tanpa flag Rebate → tidak ikut`, ...l]);
    if (actualVol < target) return setLog((l) => [`✗ REB-N01: target ${target} tidak tercapai (actual ${actualVol}) → 0`, ...l]);
    if (actualVol === target) setLog((l) => [`✓ REB-E01: volume tepat target ${target} → berlaku`, ...l]);
    setLog((l) => [`✓ REB-P01: target tercapai → rebate dihitung → CMR diblok (bukan credit memo, alasan pajak)`, ...l]);
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="grid sm:grid-cols-3 gap-2">
        <input type="number" value={target} onChange={(e) => setTarget(Number(e.target.value))} placeholder="Target vol" className="border rounded px-2 py-1.5" />
        <input type="number" value={actualVol} onChange={(e) => setActualVol(Number(e.target.value))} placeholder="Actual vol" className="border rounded px-2 py-1.5" />
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={hasRebateFlag} onChange={(e) => setHasRebateFlag(e.target.checked)} /> Flag Rebate
        </label>
      </div>
      <button onClick={settle} className="bg-emerald-600 text-white rounded px-3 py-1.5">
        Settlement
      </button>
      <div className="text-xs text-slate-500">E02 retur/credit setelah settlement → koreksi. E03 lintas periode → settlement per periode.</div>
      <ul className="font-mono text-xs space-y-1">{log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-700" : "text-red-700"}>{l}</li>)}</ul>
    </div>
  );
}

// --- Shipment Management (RFID) ---
function ShipmentMgmtTab() {
  const { bumpDoc } = useDemoStore();
  const [rfid, setRfid] = useState("RFID-100001");
  const [doOk, setDoOk] = useState(true);
  const [netto, setNetto] = useState(50);
  const [toler, setToler] = useState(2);
  const [log, setLog] = useState<string[]>([]);

  function checkIn() {
    if (rfid === "RFID-UNKNOWN") return setLog((l) => [`✗ SHP-N01: RFID tidak terdaftar → truk tidak masuk`, ...l]);
    setLog((l) => [`✓ SHP-P01: RFID ${rfid} terbaca → check-in OK (proximity juga diterima E04)`, ...l]);
  }
  function matching() {
    if (!doOk) return setLog((l) => [`✗ SHP-N02: credit over saat matching → DO tidak terbentuk`, ...l]);
    const doNum = String(bumpDoc("ZLF", "SG" as any));
    setLog((l) => [`✓ Matching sukses (jenis transport, index ekspeditur, credit) → interface #1 create DO ${doNum}`, ...l]);
    setLog((l) => [`  → timbang kosong → cetak SIPS`, ...l]);
  }
  function muat() {
    setLog((l) => [`✓ Muat + timbang isi — netto ${netto} vs toler ${toler}`, ...l]);
    if (netto > toler) setLog((l) => [`✗ SHP-N03: netto bag > toleransi → Surat Jalan tidak bisa cetak`, ...l]);
    else setLog((l) => [`✓ SJ tercetak (SHP-E01 tepat toleransi → boleh)`, ...l]);
  }
  function shipmentComplete() {
    setLog((l) => [`✓ Shipment Complete → interface #2 ke SAP (shipment+GI+GR PP) — SHP-E02 retry idempotent, E05 koneksi putus tidak hilang`, ...l]);
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="grid sm:grid-cols-3 gap-2">
        <input value={rfid} onChange={(e) => setRfid(e.target.value)} placeholder="RFID" className="border rounded px-2 py-1.5" />
        <input type="number" value={netto} onChange={(e) => setNetto(Number(e.target.value))} placeholder="Netto" className="border rounded px-2 py-1.5" />
        <input type="number" value={toler} onChange={(e) => setToler(Number(e.target.value))} placeholder="Toleransi" className="border rounded px-2 py-1.5" />
      </div>
      <div className="flex gap-2 flex-wrap">
        <button onClick={checkIn} className="bg-emerald-600 text-white rounded px-3 py-1.5">
          Check-in RFID
        </button>
        <button onClick={() => setDoOk(!doOk)} className="border rounded px-3 py-1.5">
          Toggle credit {doOk ? "OK" : "OVER"}
        </button>
        <button onClick={matching} className="bg-slate-900 text-white rounded px-3 py-1.5">
          Matching + Interface #1
        </button>
        <button onClick={muat} className="bg-blue-600 text-white rounded px-3 py-1.5">
          Timbang Isi → SJ
        </button>
        <button onClick={shipmentComplete} className="bg-emerald-600 text-white rounded px-3 py-1.5">
          Shipment Complete #2
        </button>
      </div>
      <div className="text-xs text-slate-500">P02 segel curah, E03 truk batal setelah timbang kosong → SIPS Cancel, E02 interface #2 gagal → retry tidak double GI.</div>
      <ul className="font-mono text-xs space-y-1">{log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-700" : "text-red-700"}>{l}</li>)}</ul>
    </div>
  );
}

// --- Container ---
function ContainerTab() {
  const [status, setStatus] = useState<"available" | "dipinjam">("available");
  const [validTo, setValidTo] = useState("2025-12-31");
  const [log, setLog] = useState<string[]>([]);

  function pinjam() {
    if (status === "dipinjam") return setLog((l) => [`✗ CTN-N01: kontainer sudah dipinjam → ditolak`, ...l]);
    setStatus("dipinjam");
    setLog((l) => [`✓ CTN-P01: dipinjam — status dipinjam, valid-to ${validTo} (ref project)`, ...l]);
  }
  function selesai() {
    setStatus("available");
    setLog((l) => [`✓ CTN-P02: project selesai → status available`, ...l]);
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="flex gap-2 items-center">
        <span className={`px-2 py-1 rounded text-xs border ${status === "available" ? "bg-emerald-50 border-emerald-200" : "bg-amber-50 border-amber-200"}`}>{status}</span>
        <input type="date" value={validTo} onChange={(e) => setValidTo(e.target.value)} className="border rounded px-2 py-1.5" />
        <button onClick={pinjam} className="bg-emerald-600 text-white rounded px-3 py-1.5">
          Pinjam
        </button>
        <button onClick={selesai} className="bg-slate-900 text-white rounded px-3 py-1.5">
          Selesai
        </button>
      </div>
      <div className="flex gap-2 text-xs">
        <button onClick={() => setValidTo("2026-01-31")} className="border rounded px-2 py-1 bg-amber-50">
          E01 project diperpanjang → valid-to ikut
        </button>
        <Badge kind="E">E02 lewat valid-to → alert</Badge> <Badge kind="N">N02 tanpa PO Service → pengingat</Badge>
      </div>
      <ul className="font-mono text-xs space-y-1">{log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-700" : "text-red-700"}>{l}</li>)}</ul>
    </div>
  );
}

// --- Order Online ---
function OrderOnlineTab() {
  const { bumpDoc } = useDemoStore();
  const [log, setLog] = useState<string[]>([]);
  const [priceMatch, setPriceMatch] = useState(true);

  function createOrder() {
    if (!priceMatch) return setLog((l) => [`✗ ONL-N02: harga legacy ≠ SAP → ditolak`, ...l]);
    const so = String(bumpDoc("ZOR", "SG" as any));
    setLog((l) => [`✓ ONL-P01: order disetujui → SO ${so} status block need approval`, ...l]);
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="flex gap-2">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={priceMatch} onChange={(e) => setPriceMatch(e.target.checked)} /> Harga legacy = SAP
        </label>
        <button onClick={createOrder} className="bg-emerald-600 text-white rounded px-3 py-1.5">
          Interface Order Online
        </button>
        <button onClick={() => setLog((l) => [`✗ ONL-N01: master ship-to/material tidak valid → error ke legacy`, ...l])} className="border rounded px-2 py-1 bg-red-50 text-xs">
          N01 master invalid
        </button>
        <button onClick={() => setLog((l) => [`✗ ONL-N03: interface down → antrian/retry tanpa ganda`, ...l])} className="border rounded px-2 py-1 bg-red-50 text-xs">
          N03 down
        </button>
      </div>
      <div className="text-xs text-slate-500">E01 retry idempotent: 1 SO, E03 approval kedaluwarsa → tetap blocked.</div>
      <ul className="font-mono text-xs space-y-1">{log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-700" : "text-red-700"}>{l}</li>)}</ul>
    </div>
  );
}

export function LogisticsPage() {
  const [tab, setTab] = useState<"cost" | "rebate" | "ship" | "cont" | "online">("cost");
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Shipment & Logistik — Fase 6</h1>
      <p className="text-sm text-slate-500">§6.14-6.19 — cost settlement, rebate, manajemen shipment RFID, kontainer, order online.</p>

      <div className="flex gap-2 text-xs flex-wrap">
        {[
          ["cost", "Shipment Cost (§6.16)"],
          ["rebate", "Rebate (§6.18)"],
          ["ship", "Manajemen Shipment (§6.19)"],
          ["cont", "Kontainer (§6.15)"],
          ["online", "Order Online (§6.14)"],
        ].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k as any)} className={`px-2.5 py-1.5 rounded border ${tab === k ? "bg-slate-900 text-white" : "bg-white"}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        {tab === "cost" && <ShipmentCostTab />}
        {tab === "rebate" && <RebateTab />}
        {tab === "ship" && <ShipmentMgmtTab />}
        {tab === "cont" && <ContainerTab />}
        {tab === "online" && <OrderOnlineTab />}
      </div>
    </div>
  );
}
