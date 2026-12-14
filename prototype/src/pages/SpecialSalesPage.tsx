import { useState } from "react";
import { Badge } from "../components/Badge";
import { useDemoStore } from "../store/useDemoStore";

// --- helpers ---
function companyLabel(c: string) {
  return c === "SG" ? "2000 SG" : c === "SP" ? "3000 SP" : "4000 ST";
}

// --- STO TAB ---
function StoTab() {
  const { bumpDoc } = useDemoStore();
  const [plantFrom, setPlantFrom] = useState("2401");
  const [plantTo, setPlantTo] = useState("2601");
  const [qty, setQty] = useState(100);
  const [stock, setStock] = useState<Record<string, number>>({ "2401": 1000, "3401": 2000, "4401": 1500, "2601": 200 });
  const [log, setLog] = useState<string[]>([]);
  const [lastPO, setLastPO] = useState<string | null>(null);
  const [lastDO, setLastDO] = useState<string | null>(null);
  const [lastShip, setLastShip] = useState<string | null>(null);
  const [isBatam, setIsBatam] = useState(false);

  function createPO() {
    if (plantFrom === plantTo) return setLog((l) => [`✗ STO-E04: plant pengirim = penerima → ditolak`, ...l]);
    // STO harus dalam satu company: prefix 24xx SG, 34xx SP, 44xx ST
    const comp = (p: string) => (p.startsWith("24") || p.startsWith("26") ? "SG" : p.startsWith("34") || p.startsWith("36") ? "SP" : "ST");
    if (comp(plantFrom) !== comp(plantTo)) return setLog((l) => [`✗ STO-N01: PO STO antar company beda (${companyLabel(comp(plantFrom))} → ${companyLabel(comp(plantTo))}) → harus intercompany`, ...l]);
    const company = comp(plantFrom) as "SG" | "SP" | "ST";
    const po = String(bumpDoc("ZUB1", company));
    setLastPO(po);
    setLog((l) => [`✓ STO-P01: PO ZUB1 ${po} ${plantFrom} → ${plantTo} ${qty} TON`, ...l]);
  }
  function createDO() {
    if (!lastPO) return setLog((l) => [`✗ STO-N02: GR sebelum GI/shipment → ditolak` , ...l]);
    if ((stock[plantFrom] || 0) < qty) return setLog((l) => [`✗ STO-N03: GI melebihi stok tersedia (${stock[plantFrom]} < ${qty}) → ditolak`, ...l]);
    const company = plantFrom.startsWith("24") ? "SG" : plantFrom.startsWith("34") ? "SP" : "ST";
    const doNum = String(bumpDoc("ZNL", company as any));
    setStock({ ...stock, [plantFrom]: stock[plantFrom] - qty });
    setLastDO(doNum);
    setLog((l) => [`✓ GI 641: DO ZNL ${doNum} — stok ${plantFrom} -${qty} → doc material + accounting`, ...l]);
    const ship = `ZSTD-${company}-${Date.now().toString().slice(-5)}`;
    setLastShip(ship);
    setLog((l) => [`✓ Auto shipment ${ship} (ZSTD darat / ZSTL laut)`, ...l]);
  }
  function doGR(grQty: number) {
    if (!lastDO) return setLog((l) => [`✗ STO-N02: GR sebelum GI → ditolak`, ...l]);
    if (!lastShip) return setLog((l) => [`✗ Shipment belum ada`, ...l]);
    const diff = qty - grQty;
    setStock({ ...stock, [plantTo]: (stock[plantTo] || 0) + grQty });
    if (diff > 0) setLog((l) => [`✓ STO-E01: GR ${grQty} < GI ${qty} susut ${diff} — selisih diproses (kebijakan susut)`, ...l]);
    else setLog((l) => [`✓ GR di ${plantTo} +${grQty} (ref shipment ${lastShip})`, ...l]);
    if (isBatam) setLog((l) => [`✓ STO-P03 Batam: shipment complete → cetak invoice + FP (não bertahap)`, ...l]);
    else setLog((l) => [`  Stok in-transit selesai — STO-E03 lead time berminggu-minggu tidak double count` , ...l]);
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="grid sm:grid-cols-4 gap-2">
        <select value={plantFrom} onChange={(e) => setPlantFrom(e.target.value)} className="border rounded px-2 py-1.5 bg-white">
          <option value="2401">2401 Pabrik Gresik (SG)</option>
          <option value="3401">3401 Pabrik Indarung (SP)</option>
          <option value="4401">4401 Pabrik Tonasa (ST)</option>
          <option value="2601">2601 GP Semarang</option>
          <option value="3601">3601 GP Medan</option>
        </select>
        <select value={plantTo} onChange={(e) => setPlantTo(e.target.value)} className="border rounded px-2 py-1.5 bg-white">
          <option value="2601">2601 GP Semarang</option>
          <option value="3601">3601 GP Medan</option>
          <option value="4401">4401 Pabrik Tonasa</option>
          <option value="2401">2401 Pabrik Gresik</option>
          <option value="99BATAM">0001 Batam (khusus)</option>
        </select>
        <input type="number" value={qty} onChange={(e) => setQty(Number(e.target.value))} className="border rounded px-2 py-1.5" />
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={isBatam} onChange={(e) => setIsBatam(e.target.checked)} /> Batam
        </label>
      </div>
      <div className="flex gap-2">
        <button onClick={createPO} className="bg-emerald-600 text-white rounded px-3 py-1.5">
          Create PO ZUB1
        </button>
        <button onClick={createDO} className="bg-slate-900 text-white rounded px-3 py-1.5">
          GI 641 + Shipment
        </button>
        <button onClick={() => doGR(qty)} className="bg-blue-600 text-white rounded px-3 py-1.5">
          GR (qty = GI)
        </button>
        <button onClick={() => doGR(Math.max(0, qty - 2))} className="border rounded px-3 py-1.5 bg-amber-50">
          GR susut -2 (E01)
        </button>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        <Badge kind="P">STO-P01/02/03</Badge> <Badge kind="N">N01 antar co</Badge> <Badge kind="N">N03 stok</Badge> <Badge kind="E">E01 susut</Badge> <Badge kind="E">E04 plant sama</Badge>
      </div>
      <div className="border rounded p-2 bg-slate-50">
        Stok: {Object.entries(stock).map(([p, v]) => `${p}:${v}`).join(" · ")}
      </div>
      <ul className="font-mono text-xs space-y-1">{log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-700" : "text-red-700"}>{l}</li>)}</ul>
    </div>
  );
}

// --- EXPORT TAB ---
function ExportTab() {
  const { bumpDoc } = useDemoStore();
  const [lc, setLc] = useState({ num: "LC-001", value: 1000000, currency: "USD", bank: "Bank Mandiri", overDraftPct: 5, top: "Z030" });
  const [soVal, setSoVal] = useState(900000);
  const [log, setLog] = useState<string[]>([]);
  const [findoc, setFindoc] = useState<string | null>(null);
  const [lastSO, setLastSO] = useState<string | null>(null);

  function createFindoc() {
    const id = String(bumpDoc("FIN", "SG" as any)).padStart(6, "0");
    setFindoc(id);
    setLog((l) => [`✓ Financial Document ${id} (type 1 L/C) ${lc.num} ${lc.value.toLocaleString()} ${lc.currency} overDraft ${lc.overDraftPct}%`, ...l]);
  }
  function createSO() {
    if (!findoc) return setLog((l) => [`✗ EXP-N02: data SO tidak cocok findoc → warning/error`, ...l]);
    if (soVal > lc.value * (1 + lc.overDraftPct / 100)) return setLog((l) => [`✗ EXP-N01: SO ${soVal.toLocaleString()} > L/C ${lc.value.toLocaleString()} + ${lc.overDraftPct}% → warning/error`, ...l]);
    if (soVal > lc.value && soVal <= lc.value * (1 + lc.overDraftPct / 100)) setLog((l) => [`✓ EXP-P02: SO dalam allowed over draft ${lc.overDraftPct}% → diterima`, ...l]);
    const so = String(bumpDoc("ZEX", "SG" as any));
    // ZEX range terbalik demo: SG 11-16jt vs SP 17-23jt
    setLastSO(so);
    setLog((l) => [`✓ EXP-P01: SO ZEX ${so} ${soVal.toLocaleString()} ${lc.currency} (ref findoc ${findoc})`, ...l]);
  }
  function doBilling() {
    if (!lastSO) return setLog((l) => [`✗ EXP-N04: billing sebelum GI → tidak bisa`, ...l]);
    setLog((l) => [`✓ EXP-P03: Billing ZF2X langsung sesuai tgl kirim (tidak bertahap)`, ...l]);
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="grid sm:grid-cols-3 gap-2">
        <input value={lc.num} onChange={(e) => setLc({ ...lc, num: e.target.value })} placeholder="No L/C" className="border rounded px-2 py-1.5" />
        <input type="number" value={lc.value} onChange={(e) => setLc({ ...lc, value: Number(e.target.value) })} placeholder="Nilai L/C" className="border rounded px-2 py-1.5" />
        <select value={lc.overDraftPct} onChange={(e) => setLc({ ...lc, overDraftPct: Number(e.target.value) })} className="border rounded px-2 py-1.5 bg-white">
          <option value={0}>0%</option>
          <option value={5}>5%</option>
          <option value={10}>10%</option>
        </select>
        <input value={lc.bank} onChange={(e) => setLc({ ...lc, bank: e.target.value })} placeholder="Issuing bank" className="border rounded px-2 py-1.5" />
        <input type="number" value={soVal} onChange={(e) => setSoVal(Number(e.target.value))} placeholder="Nilai SO" className="border rounded px-2 py-1.5" />
        <div className="flex gap-2">
          <button onClick={createFindoc} className="bg-emerald-600 text-white rounded px-3 py-1.5">
            Create Findoc
          </button>
          <button onClick={createSO} className="bg-slate-900 text-white rounded px-3 py-1.5">
            Create SO ZEX
          </button>
          <button onClick={doBilling} className="bg-blue-600 text-white rounded px-3 py-1.5">
            Billing ZF2X
          </button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        <Badge kind="P">P01/02/03</Badge> <Badge kind="N">N01 over L/C</Badge> <Badge kind="E">E01 limit = SO</Badge> <Badge kind="E">E02 limit+OD</Badge> <Badge kind="E">E06 ZEX terbalik</Badge>
      </div>
      <div className="text-xs text-slate-500">Findoc §4.11 category C/O type 1/2 (DOC-2 000001-999999 vs DOC-3 0001-9999 — FIN-E01 toggle di settings). L/C kedaluwarsa → EXP-N03 ditolak [ASUMSI]. TT tanpa L/C → category O [ASUMSI].</div>
      <ul className="font-mono text-xs space-y-1">{log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-700" : "text-red-700"}>{l}</li>)}</ul>
    </div>
  );
}

// --- PROJECT TAB ---
function ProjectTab() {
  const { bumpDoc } = useDemoStore();
  const [contract, setContract] = useState<any>(null);
  const [qtySo, setQtySo] = useState(500);
  const [log, setLog] = useState<string[]>([]);

  function createContract() {
    const c = { id: String(bumpDoc("ZCQ", "SG" as any)), sisa: 10000, validTo: "2025-12-31", harga: 62000, containerNeed: true };
    setContract(c);
    setLog((l) => [`✓ PRJ-P01: Contract ZCQ ${c.id} 10.000 ton harga 62k valid 6 bulan, sisa ${c.sisa}`, ...l]);
  }
  function createSO() {
    if (!contract) return setLog((l) => [`✗ PRJ-N02: SO setelah validity berakhir → ditolak`, ...l]);
    if (qtySo > contract.sisa) return setLog((l) => [`✗ PRJ-N01: SO ${qtySo} > sisa ${contract.sisa} → ditolak`, ...l]);
    const so = String(bumpDoc("ZPR", "SG" as any));
    const sisa = contract.sisa - qtySo;
    setContract({ ...contract, sisa });
    setLog((l) => [`✓ PRJ-P02: SO ZPR ${so} ${qtySo} ton — data disalin dari kontrak, sisa ${sisa}`, ...l]);
    if (contract.containerNeed) setLog((l) => [`  → PRJ-E02: kebutuhan kontainer → trigger manajemen kontainer (§6.15)`, ...l]);
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="flex gap-2">
        <button onClick={createContract} className="bg-emerald-600 text-white rounded px-3 py-1.5">
          Create Contract ZCQ
        </button>
        <input type="number" value={qtySo} onChange={(e) => setQtySo(Number(e.target.value))} className="border rounded px-2 py-1.5 w-32" />
        <button onClick={createSO} className="bg-slate-900 text-white rounded px-3 py-1.5">
          Create SO ZPR
        </button>
      </div>
      <div className="flex gap-2 text-xs">
        <button onClick={() => setQtySo(10000)} className="border rounded px-2 py-1 bg-emerald-50">
          E01 tepat akhir kontrak → diterima
        </button>
        <button onClick={() => setQtySo(11000)} className="border rounded px-2 py-1 bg-red-50">
          N01 melebihi sisa → tolak
        </button>
      </div>
      {contract && <div className="border rounded p-2 bg-slate-50">Kontrak {contract.id} sisa {contract.sisa} valid {contract.validTo} harga {contract.harga} {contract.containerNeed && "· kontainer"}</div>}
      <div className="text-xs text-slate-500">Channel 50 Direct Selling + price list Project (CGP-P01). PRJ-N03 harga luar kontrak tidak bisa override. E03 harga kontrak berubah hanya untuk SO berikutnya.</div>
      <ul className="font-mono text-xs space-y-1">{log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-700" : "text-red-700"}>{l}</li>)}</ul>
    </div>
  );
}

// --- INTERCO TAB ---
function IntercoTab() {
  const { bumpDoc } = useDemoStore();
  const [log, setLog] = useState<string[]>([]);
  const [step, setStep] = useState(0);

  function next() {
    const seq = [
      () => {
        const po = String(bumpDoc("ZIC1", "SP" as any));
        setLog((l) => [`✓ ICO-P01: PO ZIC1 ${po} SP → ST 1.000 ton`, ...l]);
      },
      () => setLog((l) => [`✓ DO ZNLC → GI 641`, ...l]),
      () => setLog((l) => [`✓ Shipment ZSTD/ZSTL`, ...l]),
      () => setLog((l) => [`✓ Billing ZIV bertahap (kecuali Batam → langsung, E01)` , ...l]),
      () => setLog((l) => [`✓ GR di penerima + Invoice Verification (FI)`, ...l]),
    ];
    if (step < seq.length) {
      seq[step]();
      setStep(step + 1);
    } else setLog((l) => [`— alur selesai —` , ...l]);
  }

  return (
    <div className="space-y-3 text-sm">
      <button onClick={next} className="bg-emerald-600 text-white rounded px-4 py-1.5">
        Next step Interco ({step + 1}/5)
      </button>
      <button onClick={() => setLog((l) => [`✗ ICO-N01: customer non-ZTRA → ditolak`, ...l])} className="border rounded px-3 py-1.5 bg-red-50 text-xs">
        Uji N01 ZTRA
      </button>
      <div className="text-xs text-slate-500">ICO-E02 selisih GI vs GR ke IV, E03 interco ekspor kembali di luar cakupan.</div>
      <ul className="font-mono text-xs space-y-1">{log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-700" : "text-red-700"}>{l}</li>)}</ul>
    </div>
  );
}

export function SpecialSalesPage() {
  const [tab, setTab] = useState<"sto" | "exp" | "prj" | "ico">("sto");
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">STO / Ekspor / Project / Intercompany — Fase 4</h1>
      <p className="text-sm text-slate-500">Alur PO & shipment berbeda tipe; number range per company Lampiran A; Batam tidak bertahap.</p>

      <div className="flex gap-2 text-sm flex-wrap">
        {(["sto", "exp", "prj", "ico"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded border ${tab === t ? "bg-slate-900 text-white" : "bg-white"}`}>
            {t === "sto" ? "STO + Batam (§6.2)" : t === "exp" ? "Ekspor L/C (§6.3)" : t === "prj" ? "Project ZCQ (§6.4)" : "Intercompany (§6.5)"}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        {tab === "sto" && <StoTab />}
        {tab === "exp" && <ExportTab />}
        {tab === "prj" && <ProjectTab />}
        {tab === "ico" && <IntercoTab />}
      </div>
    </div>
  );
}
