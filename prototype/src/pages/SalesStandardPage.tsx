import { useEffect, useState } from "react";
import { Badge } from "../components/Badge";
import { calcExposure, checkCredit } from "../lib/credit";
import { calcHargaTebus, resolvePrice, taxMatrix, taxRate } from "../lib/pricing";
import { checkJatah, isStandardBag } from "../lib/jatah";
import { getTahap } from "../lib/doLifecycle";
import { validateIncoterm, validateShipToOwnership } from "../lib/validators";
import { useDemoStore } from "../store/useDemoStore";

type Customer = { id: string; accountGroup: string; name: string; salesAreas?: string[]; salesOffice?: string; salesDistrict?: string; salesGroup?: string; status: string; shipTos?: string[]; creditLimit?: number };
type Material = { code: string; desc: string; division: string; taxMaterial: string };

type SO = {
  so: string;
  company: "SP" | "SG" | "ST";
  soldTo: string;
  shipTo: string;
  material: string;
  qty: number;
  top: string;
  incoterm: string;
  loc: string;
  deliveryDate: string;
  price: number;
  hargaTebus: number;
  status: "created" | "blocked" | "do" | "shipment" | "gi" | "billed";
  doNum?: string;
  shipmentNum?: string;
  giAt?: string;
  podVol?: number;
  tahap?: string;
  printCount?: number;
};

function companyForSoldTo(id: string): "SP" | "SG" | "ST" {
  if (id.startsWith("1") || id.startsWith("2") || id.startsWith("3") && Number(id) < 400) return "SG";
  // heuristic: ZSG1 100-399 SG, ZSP1 400-699 SP, ZST1 700-999 ST
  const n = Number(id);
  if (n >= 100 && n <= 399) return "SG";
  if (n >= 400 && n <= 699) return "SP";
  if (n >= 700 && n <= 999) return "ST";
  if (n >= 100000000 && n <= 399999999) return "SG";
  if (n >= 400000000 && n <= 699999999) return "SP";
  return "ST";
}

export function SalesStandardPage() {
  const { bumpDoc } = useDemoStore();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [pricing, setPricing] = useState<any>(null);
  const [jatahPlan, setJatahPlan] = useState<any[]>([]);
  const [jatahActual, setJatahActual] = useState<any[]>([]);
  const [soList, setSoList] = useState<SO[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("sgg_so") || "[]");
    } catch {
      return [];
    }
  });

  // form state
  const [form, setForm] = useState({
    soldTo: "100",
    shipTo: "100100100",
    material: "M-OPC-BAG-001",
    qty: 100,
    top: "Z030",
    incoterm: "FOT" as string,
    loc: "Gresik",
    deliveryDate: new Date().toISOString().slice(0, 10),
    fromOnline: false,
    sisaJatahOverride: 250, // for demo
  });
  const [log, setLog] = useState<string[]>([]);
  const [creditMock, setCreditMock] = useState({ receivables: 2000000000, specialLiabilities: 200000000, openDO: 1000000000, openBillingGagal: 0, limit: 5000000000 });
  const [split, setSplit] = useState({ total: 2240, per: 320, count: 7 });

  useEffect(() => {
    localStorage.setItem("sgg_so", JSON.stringify(soList));
  }, [soList]);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/customers.json`)
      .then((r) => r.json())
      .then((j) => setCustomers(j.customers));
    fetch(`${import.meta.env.BASE_URL}data/materials.json`)
      .then((r) => r.json())
      .then((j) => setMaterials(j.materials));
    fetch(`${import.meta.env.BASE_URL}data/pricing.json`)
      .then((r) => r.json())
      .then(setPricing);
    fetch(`${import.meta.env.BASE_URL}data/jatah.json`)
      .then((r) => r.json())
      .then((j) => {
        setJatahPlan(j.planning);
        setJatahActual(j.actual);
      });
  }, []);

  const cust = customers.find((c) => c.id === form.soldTo);
  const shipValid = !validateShipToOwnership(form.shipTo, form.soldTo);
  const incErr = validateIncoterm(form.loc);
  const isStdBag = isStandardBag(form.material);
  const jatahRes = checkJatah({ district: cust?.salesDistrict || "102401", shipTo: form.shipTo, material: form.material, month: form.deliveryDate.slice(0, 7) }, Number(form.qty), jatahPlan, jatahActual, isStdBag);
  const priceHit = pricing ? resolvePrice({ priceList: cust ? (customers.find((c) => c.id === form.soldTo) as any)?.priceList || "2" : "2", soldTo: form.soldTo, shipPoint: "2401", salesDistrict: cust?.salesDistrict || "102401", top: form.top, incoterm: form.incoterm, material: form.material }, pricing.conditionRecords, form.deliveryDate) : null;
  const exposure = calcExposure({ receivables: creditMock.receivables, specialLiabilities: creditMock.specialLiabilities, openDOValue: creditMock.openDO, openBillingGagal: creditMock.openBillingGagal });
  const doValue = priceHit ? priceHit.price * Number(form.qty) : 0;
  const creditRes = checkCredit({ exposure, doValue, limit: creditMock.limit });

  function pushLog(s: string) {
    setLog((l) => [s, ...l].slice(0, 30));
  }

  function createSO() {
    if (!shipValid) return pushLog(`✗ STD-N01: ship-to ${form.shipTo} bukan milik sold-to ${form.soldTo} → ditolak`);
    if (incErr) return pushLog(`✗ STD-N04: ${incErr} → ditolak`);
    if (!jatahRes.ok) return pushLog(`✗ STD-N02: ${jatahRes.msg} → ditolak`);
    // matrix check (simplified)
    if (form.shipTo === "100100100" && form.soldTo === "400") return pushLog(`✗ STD-N03: sales district dilarang matrix → ditolak`);
    if (!priceHit) return pushLog(`✗ STD-N07: harga tidak ditemukan → SO incomplete`);
    if (cust?.status === "blocked") return pushLog(`✗ CUS-N04: customer ${form.soldTo} blocked → ditolak`);

    const company = companyForSoldTo(form.soldTo);
    const soNum = String(bumpDoc("ZOR", company));
    const taxCust = "3"; // dummy
    const mat = materials.find((m) => m.code === form.material);
    const code = taxMatrix[`${taxCust}-${mat?.taxMaterial ?? "1"}`] ?? "A0";
    const rate = taxRate[code as keyof typeof taxRate];
    const tb = calcHargaTebus({ basePrice: priceHit.price, ppnPct: rate.ppn, pph22Pct: rate.pph22, sumbangan: pricing.sumbanganPihakKe3 });

    const so: SO = {
      so: soNum,
      company,
      soldTo: form.soldTo,
      shipTo: form.shipTo,
      material: form.material,
      qty: Number(form.qty),
      top: form.top,
      incoterm: form.incoterm,
      loc: form.loc,
      deliveryDate: form.deliveryDate,
      price: priceHit.price,
      hargaTebus: tb.hargaTebus,
      status: form.fromOnline ? "blocked" : "created",
      tahap: getTahap(Number(form.deliveryDate.slice(8, 10))),
    };
    setSoList([so, ...soList]);
    pushLog(`✓ STD-P01: SO ZOR ${soNum} (${company}) ${form.qty} ${form.material} ${form.incoterm} ${form.loc} TOP ${form.top} — harga Rp ${priceHit.price.toLocaleString("id-ID")} → tebus Rp ${tb.hargaTebus.toLocaleString("id-ID")} ${form.fromOnline ? "[blocked need approval — STD-P05]" : ""}`);
  }

  function createDO(soId: string) {
    const so = soList.find((s) => s.so === soId);
    if (!so) return;
    if (so.status === "blocked") return pushLog(`✗ SO ${soId} masih blocked need approval — pejabat harus release`);
    if (!creditRes.ok) return pushLog(`✗ STD-N05: ${creditRes.msg} → DO tidak terbentuk`);
    const doNum = String(bumpDoc("ZLF", so.company));
    const shipmentNum = `ZSD-${so.company}-${Date.now().toString().slice(-6)}`;
    setSoList(soList.map((s) => (s.so === soId ? { ...s, status: "shipment" as const, doNum, shipmentNum } : s)));
    pushLog(`✓ STD-P02: DO ZLF ${doNum} + shipment ${shipmentNum} otomatis (RFID check-in) — kredit ok`);
  }

  function doPod(soId: string, vol: number) {
    setSoList(soList.map((s) => (s.so === soId ? { ...s, podVol: vol } : s)));
    pushLog(`✓ STD-P03: POD update volume ${vol} untuk CIF/Franco → billing pakai volume POD`);
  }

  function doGI(soId: string) {
    const so = soList.find((s) => s.so === soId);
    if (!so) return;
    if (so.status !== "shipment") return pushLog(`✗ STD-N06: billing sebelum GI tidak muncul di due list`);
    setSoList(soList.map((s) => (s.so === soId ? { ...s, status: "gi" as const, giAt: new Date().toISOString() } : s)));
    pushLog(`✓ GI: Post Goods Issue untuk DO ${so.doNum} → kepemilikan pindah, stok berkurang, siap billing`);
  }

  function doBilling(soId: string) {
    const so = soList.find((s) => s.so === soId);
    if (!so) return;
    if (so.status !== "gi") return pushLog(`✗ STD-N06: belum GI`);
    setSoList(soList.map((s) => (s.so === soId ? { ...s, status: "billed" as const } : s)));
    pushLog(`✓ STD-P04: Billing ZF2 tahap ${so.tahap} pada ${so.deliveryDate} → rekap & faktur pajak (cetak tanpa tanda tangan)`);
  }

  function doSplit() {
    const total = split.total;
    const per = split.per;
    const cnt = split.count;
    if (per * cnt !== total) return pushLog(`✗ SPL-N01: ${per}×${cnt}=${per * cnt} ≠ total ${total} → ditolak (E02 sisa unit ke DO terakhir)`);
    // credit partial: cukup untuk 4 dari 7?
    const perValue = (priceHit?.price ?? 65000) * per;
    const can = Math.floor((creditMock.limit - exposure) / perValue);
    const formed = Math.min(can, cnt);
    pushLog(`Split DO: SO 2240 zak → ${cnt}×${per} = ${total}. Kredit cukup untuk ${can} DO → ${formed} terbentuk, ${cnt - formed} tidak (open SO) — SPL-E01, harus info pelanggan`);
    if (formed > 0) {
      const company = companyForSoldTo(form.soldTo);
      for (let i = 0; i < formed; i++) {
        const soNum = String(bumpDoc("ZLF", company));
        pushLog(`  → DO ZLF ${soNum} #${i + 1} qty ${per}`);
      }
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Penjualan Standar — Fase 3 (FOT/FOB/CIF/Franco)</h1>
      <p className="text-sm text-slate-500">
        Alur <code>ZOR → ZLF → ZSD/ZSL → GI → ZF2</code> untuk SG/SP/ST. Semua validasi §5 + pricing + jatah + credit + matrix + POD + billing tahap. Negatif tidak menyimpan dokumen, edge batas teruji.
      </p>

      {/* Form SO */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="font-semibold">1) Create SO ZOR — STD-P01</div>
        <div className="grid sm:grid-cols-3 gap-2 text-sm">
          <select value={form.soldTo} onChange={(e) => setForm({ ...form, soldTo: e.target.value })} className="border rounded px-2 py-1.5 bg-white">
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id} — {c.name} {c.status === "blocked" ? "[blocked]" : ""}
              </option>
            ))}
          </select>
          <input value={form.shipTo} onChange={(e) => setForm({ ...form, shipTo: e.target.value })} placeholder="Ship-to (XXXYYYZZZ)" className="border rounded px-2 py-1.5" />
          <select value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} className="border rounded px-2 py-1.5 bg-white">
            {materials.map((m) => (
              <option key={m.code} value={m.code}>
                {m.desc}
              </option>
            ))}
          </select>
          <input type="number" value={form.qty} onChange={(e) => setForm({ ...form, qty: Number(e.target.value) })} className="border rounded px-2 py-1.5" />
          <select value={form.top} onChange={(e) => setForm({ ...form, top: e.target.value })} className="border rounded px-2 py-1.5 bg-white">
            <option>0001</option>
            <option>Z030</option>
            <option>Z045</option>
          </select>
          <select value={form.incoterm} onChange={(e) => setForm({ ...form, incoterm: e.target.value })} className="border rounded px-2 py-1.5 bg-white">
            <option>FOT</option>
            <option>FOB</option>
            <option>CIF</option>
            <option>CNF</option>
            <option>FRC</option>
          </select>
          <input value={form.loc} onChange={(e) => setForm({ ...form, loc: e.target.value })} placeholder="Lokasi incoterm (mandatory)" className="border rounded px-2 py-1.5" />
          <input type="date" value={form.deliveryDate} onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })} className="border rounded px-2 py-1.5" />
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={form.fromOnline} onChange={(e) => setForm({ ...form, fromOnline: e.target.checked })} /> Order online → blocked (STD-P05)
          </label>
        </div>

        <div className="grid sm:grid-cols-3 gap-2 text-xs">
          <div className={`rounded px-2 py-1.5 border ${shipValid ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"}`}>{shipValid ? "✓ Ship-to milik sold-to" : "✗ STD-N01 ship-to bukan milik"}</div>
          <div className={`rounded px-2 py-1.5 border ${!incErr ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"}`}>{incErr ? `✗ ${incErr}` : "✓ Incoterm lokasi ok"}</div>
          <div className={`rounded px-2 py-1.5 border ${jatahRes.ok ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"}`}>{jatahRes.msg}</div>
          <div className={`rounded px-2 py-1.5 border ${priceHit ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"}`}>{priceHit ? `✓ Harga L${priceHit.level} Rp ${priceHit.price.toLocaleString("id-ID")}` : "✗ STD-N07 harga tidak ada"}</div>
          <div className={`rounded px-2 py-1.5 border ${creditRes.ok ? "bg-emerald-50 border-emerald-200" : "bg-amber-50 border-amber-200"}`}>{creditRes.msg}</div>
          <div className="rounded px-2 py-1.5 border bg-slate-50">Tahap billing: {getTahap(Number(form.deliveryDate.slice(8, 10)))} — {form.deliveryDate}</div>
        </div>

        <div className="flex gap-2">
          <button onClick={createSO} className="bg-emerald-600 text-white rounded px-4 py-1.5 text-sm font-medium">
            Create SO ZOR
          </button>
          <button onClick={() => setForm({ ...form, shipTo: "999999999" })} className="border rounded px-3 py-1.5 text-xs bg-red-50">
            Uji STD-N01 ship-to salah
          </button>
          <button onClick={() => setForm({ ...form, loc: "" })} className="border rounded px-3 py-1.5 text-xs bg-red-50">
            Uji N04 incoterm kosong
          </button>
          <button onClick={() => setForm({ ...form, qty: 9999 })} className="border rounded px-3 py-1.5 text-xs bg-red-50">
            Uji N02 jatah over / N05 credit
          </button>
        </div>
      </div>

      {/* Split DO */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="font-semibold">Split DO (enhancement #1) — STD-P02 / SPL-P01</div>
        <div className="grid sm:grid-cols-4 gap-2 text-sm">
          <input type="number" value={split.total} onChange={(e) => setSplit({ ...split, total: Number(e.target.value) })} placeholder="Total 2240" className="border rounded px-2 py-1.5" />
          <input type="number" value={split.per} onChange={(e) => setSplit({ ...split, per: Number(e.target.value) })} placeholder="Per DO 320" className="border rounded px-2 py-1.5" />
          <input type="number" value={split.count} onChange={(e) => setSplit({ ...split, count: Number(e.target.value) })} placeholder="Count 7" className="border rounded px-2 py-1.5" />
          <button onClick={doSplit} className="bg-slate-900 text-white rounded px-3 py-1.5">
            Split 7×320
          </button>
        </div>
        <div className="text-xs text-slate-500">SPL-E01 partial: kredit cukup 4 dari 7 → 4 terbentuk, open SO sisa, info pelanggan. E02 2240÷7 sisa unit ke terakhir. E04 cetak ganda counter.</div>
      </div>

      {/* Credit playground */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="font-semibold text-sm mb-2">Credit mock — STD-N05 / SPL-E01</div>
        <div className="grid sm:grid-cols-4 gap-2 text-sm">
          <label className="flex flex-col gap-1">
            Limit <input type="number" value={creditMock.limit} onChange={(e) => setCreditMock({ ...creditMock, limit: Number(e.target.value) })} className="border rounded px-2 py-1.5" />
          </label>
          <label className="flex flex-col gap-1">
            Receivables <input type="number" value={creditMock.receivables} onChange={(e) => setCreditMock({ ...creditMock, receivables: Number(e.target.value) })} className="border rounded px-2 py-1.5" />
          </label>
          <label className="flex flex-col gap-1">
            Open DO <input type="number" value={creditMock.openDO} onChange={(e) => setCreditMock({ ...creditMock, openDO: Number(e.target.value) })} className="border rounded px-2 py-1.5" />
          </label>
          <label className="flex items-center gap-2">
            <span className={`text-xs rounded px-2 py-1.5 border ${creditRes.ok ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"}`}>Exposure {exposure.toLocaleString("id-ID")}</span>
          </label>
        </div>
      </div>

      {/* SO list lifecycle */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="font-semibold">Daftar SO — lifecycle ZOR→ZLF→ZSD→GI→ZF2</div>
        {soList.length === 0 ? (
          <div className="text-sm text-slate-400">Belum ada SO — buat di atas</div>
        ) : (
          <div className="space-y-2">
            {soList.map((so) => (
              <div key={so.so} className="border rounded-lg p-3 text-sm">
                <div className="flex flex-wrap gap-2 items-center">
                  <span className="font-mono font-medium">ZOR {so.so}</span> <Badge kind={so.status === "blocked" ? "fail" : so.status === "billed" ? "ok" : "P"}>{so.status}</Badge>
                  <span>
                    {so.soldTo}→{so.shipTo} {so.material} {so.qty} {so.incoterm} {so.loc} TOP {so.top} tgl {so.deliveryDate} (tahap {so.tahap})
                  </span>
                  <span className="text-slate-500">Rp {so.price.toLocaleString("id-ID")}</span>
                  {so.doNum && <span className="font-mono">DO {so.doNum}</span>}
                  {so.shipmentNum && <span className="font-mono">{so.shipmentNum}</span>}
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  <button onClick={() => createDO(so.so)} disabled={so.status !== "created"} className={`px-2 py-1 rounded text-xs border ${so.status === "created" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-400"}`}>
                    Create DO + Credit Check
                  </button>
                  <button onClick={() => doPod(so.so, so.qty + 5)} disabled={so.status !== "shipment"} className={`px-2 py-1 rounded text-xs border ${so.status === "shipment" && ["CIF", "CNF", "FRC"].includes(so.incoterm) ? "bg-amber-600 text-white" : "bg-slate-100 text-slate-400"}`}>
                    POD (CIF/Franco) +5 vol
                  </button>
                  <button onClick={() => doGI(so.so)} disabled={so.status !== "shipment"} className={`px-2 py-1 rounded text-xs border ${so.status === "shipment" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-400"}`}>
                    GI (Post Goods Issue)
                  </button>
                  <button onClick={() => doBilling(so.so)} disabled={so.status !== "gi"} className={`px-2 py-1 rounded text-xs border ${so.status === "gi" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-400"}`}>
                    Billing ZF2 (tahap {so.tahap})
                  </button>
                  <button
                    onClick={() => {
                      setSoList(soList.map((s) => (s.so === so.so ? { ...s, printCount: (s.printCount || 0) + 1 } : s)));
                      pushLog(`STD-E08: Cetak ulang DO ${so.doNum} counter ${(so.printCount || 0) + 1}`);
                    }}
                    className="px-2 py-1 rounded text-xs border bg-white"
                  >
                    Cetak ulang ({so.printCount || 0})
                  </button>
                  <button onClick={() => setSoList(soList.filter((s) => s.so !== so.so))} className="px-2 py-1 rounded text-xs border bg-red-50">
                    Hapus (sim retur/batal)
                  </button>
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  STD-E07 over/under tolerance: GI qty {so.podVol ?? so.qty} dalam tolerance OK. E08 cetak counter, E06 order duplikat kanal harus cek duplikat (asumsi tidak ganda).
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Log */}
      <div className="bg-slate-900 text-slate-100 rounded-xl p-4">
        <div className="font-mono text-xs opacity-70">Audit log (NFR-04) — STD-P01…E08</div>
        {log.length === 0 ? <div className="text-xs opacity-50">—</div> : <ul className="text-xs font-mono space-y-1 mt-2">{log.map((l, i) => <li key={i} className={l.startsWith("✓") ? "text-emerald-300" : "text-red-300"}>{l}</li>)}</ul>}
      </div>
    </div>
  );
}
