import { useEffect, useState } from "react";
import { Badge } from "../components/Badge";
import { validateCustomerNumber, validateShipToOwnership } from "../lib/validators";

// --- helpers ---
function usePersist<T>(key: string, initial: T) {
  const [val, setVal] = useState<T>(() => {
    try {
      const s = localStorage.getItem(key);
      return s ? (JSON.parse(s) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(val));
  }, [key, val]);
  return [val, setVal] as const;
}

// --- Customer Tab ---
function CustomerTab() {
  const [, setSeed] = useState<any>(null);
  const [list, setList] = usePersist<any[]>("sgg_customers", []);
  const [form, setForm] = useState({ id: "", group: "ZSG1", name: "", status: "active" as string, soldTo: "" });
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/customers.json`)
      .then((r) => r.json())
      .then((j) => {
        setSeed(j);
        if (list.length === 0) setList(j.customers);
      });
  }, []);

  function handleCreate() {
    setMsg(null);
    const num = Number(form.id);
    // N01 duplicate check (display)
    if (list.some((c) => c.id === form.id || c.name.toLowerCase() === form.name.toLowerCase())) {
      setMsg("✗ CUS-N01: duplikat nomor/nama — create dibatalkan, user diberi tahu");
      return;
    }
    const rangeErr = validateCustomerNumber(num, form.group);
    if (rangeErr) {
      setMsg(`✗ ${rangeErr} (CUS-N02)`);
      return;
    }
    if (form.group === "ZSG2" && form.soldTo) {
      const shipErr = validateShipToOwnership(form.id, form.soldTo);
      if (shipErr) {
        setMsg(`✗ ${shipErr} (CUS-N03)`);
        return;
      }
    }
    if (!form.name.trim()) {
      setMsg("✗ CUS-N05: field wajib kosong");
      return;
    }
    // E01 boundary demo handled via range check
    setList([...list, { id: form.id, accountGroup: form.group, name: form.name, status: form.status, soldTo: form.soldTo || undefined }]);
    setMsg(`✓ CUS-P01: ${form.group} ${form.id} tersimpan`);
    setForm({ id: "", group: "ZSG1", name: "", status: "active", soldTo: "" });
  }

  function toggleBlock(id: string) {
    setList(list.map((c) => (c.id === id ? { ...c, status: c.status === "blocked" ? "active" : "blocked" } : c)));
  }

  return (
    <div className="space-y-3">
      <div className="text-xs text-slate-500">
        Pola Maintain: <b>Check (display duplikat)</b> → <b>Maintain (create/change/block)</b> §4. Semua N-case tidak menyimpan dokumen.
      </div>

      <div className="grid lg:grid-cols-3 gap-3 text-sm">
        <input placeholder="Nomor (mis 150)" value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} className="border rounded px-2 py-1.5" />
        <select value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value })} className="border rounded px-2 py-1.5 bg-white">
          <option>ZSG1</option>
          <option>ZSG2</option>
          <option>ZSP1</option>
          <option>ZSP2</option>
          <option>ZST1</option>
          <option>ZST2</option>
          <option>ZTRA</option>
        </select>
        <input placeholder="Nama customer" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border rounded px-2 py-1.5" />
        <input placeholder="Sold-to induk (untuk ZSG2 ship-to)" value={form.soldTo} onChange={(e) => setForm({ ...form, soldTo: e.target.value })} className="border rounded px-2 py-1.5" />
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="border rounded px-2 py-1.5 bg-white">
          <option value="active">active</option>
          <option value="blocked">blocked (CUS-N04)</option>
        </select>
        <button onClick={handleCreate} className="bg-emerald-600 text-white rounded px-3 py-1.5 font-medium">
          Create (dengan display-check)
        </button>
      </div>
      {msg && <div className={`text-xs rounded px-3 py-2 border ${msg.startsWith("✓") ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-red-50 border-red-200 text-red-800"}`}>{msg}</div>}

      <div className="flex flex-wrap gap-2 text-xs">
        <button onClick={() => setForm({ id: "99", group: "ZSG1", name: "Test", status: "active", soldTo: "" })} className="border rounded px-2 py-1 bg-red-50">
          Uji 99 ZSG1 → CUS-E01 fail
        </button>
        <button onClick={() => setForm({ id: "399", group: "ZSG1", name: "Boundary 399", status: "active", soldTo: "" })} className="border rounded px-2 py-1 bg-emerald-50">
          399 ZSG1 → E01 ok
        </button>
        <button onClick={() => setForm({ id: "150012034", group: "ZSG2", name: "Toko Baru", status: "active", soldTo: "150" })} className="border rounded px-2 py-1 bg-slate-50">
          CUS-P02: 150-012-034 milik 150 ✓
        </button>
        <button onClick={() => setForm({ id: "160012034", group: "ZSG2", name: "Toko Salah", status: "active", soldTo: "150" })} className="border rounded px-2 py-1 bg-red-50">
          Ship-to 160… milik 150 → CUS-N03
        </button>
      </div>

      <div className="border rounded overflow-auto max-h-[320px]">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-white text-xs text-slate-500 border-b">
            <tr>
              <th className="text-left p-2">ID</th>
              <th className="text-left p-2">Group</th>
              <th className="text-left p-2">Nama</th>
              <th className="text-left p-2">Status</th>
              <th className="text-left p-2">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map((c: any) => (
              <tr key={c.id} className="border-t">
                <td className="p-2 font-mono">{c.id}</td>
                <td className="p-2">{c.accountGroup}</td>
                <td className="p-2">
                  {c.name} {c.soldTo && <span className="text-xs text-slate-500">→ sold-to {c.soldTo}</span>}
                </td>
                <td className="p-2">{c.status === "blocked" ? <Badge kind="fail">blocked</Badge> : <Badge kind="ok">active</Badge>}</td>
                <td className="p-2">
                  <button onClick={() => toggleBlock(c.id)} className="text-xs border rounded px-2 py-0.5 bg-white">
                    {c.status === "blocked" ? "Unblock" : "Block"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="text-xs text-slate-500">
        <Badge kind="N">CUS-N04</Badge> SO untuk customer blocked (ID 150) → ditolak. Coba buat SO di <code>/sim</code> dengan sold-to 150 setelah block.
        <br />
        <Badge kind="E">CUS-E02</Badge> Customer di dua sales org = master general sama, sales area data terpisah — di prototipe ditampilkan sebagai dua row group berbeda.
      </div>
    </div>
  );
}

// --- Vehicle Tab ---
function VehicleTab() {
  const [seed, setSeed] = useState<any>(null);
  const [list, setList] = usePersist<any[]>("sgg_vehicles", []);
  const [form, setForm] = useState({ vehicleId: "", mot: "304", rfid: "", supir: "", capacity: 30, ekspeditur: "" });
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/vehicles.json`)
      .then((r) => r.json())
      .then((j) => {
        setSeed(j);
        if (list.length === 0) setList(j.vehicles);
      });
  }, []);

  function handleCreate() {
    setMsg(null);
    if (list.some((v) => v.vehicleId === form.vehicleId)) {
      setMsg("✗ VEH-N01: Vehicle ID duplikat — dibatalkan");
      return;
    }
    if (form.rfid && list.some((v) => v.rfid === form.rfid)) {
      setMsg("✗ VEH-N02: RFID duplikat — ditolak [ASUMSI unik]");
      return;
    }
    if (seed && !seed.motOptions.some((m: any) => m.code === form.mot)) {
      setMsg("✗ VEH-N03: MOT tidak ada di tabel");
      return;
    }
    // E03 capacity check (mis 50t di MOT 101 = 8t)
    const motCap: Record<string, number> = { "101": 8, "304": 30, "402": 5000, "403": 99999 };
    if (motCap[form.mot] && form.capacity > motCap[form.mot]) {
      setMsg(`✗ VEH-E03: Kapasitas ${form.capacity}t > tipe MOT ${form.mot} (${motCap[form.mot]}t) — warning/ditolak`);
      return;
    }
    // E01 kapal tanpa RFID boleh kosong
    setList([...list, { vehicleId: form.vehicleId, mot: form.mot, rfid: form.rfid || null, supir: form.supir, capacity: form.capacity, ekspeditur: form.ekspeditur }]);
    setMsg(`✓ VEH-P01: ${form.vehicleId} tersimpan`);
    setForm({ vehicleId: "", mot: "304", rfid: "", supir: "", capacity: 30, ekspeditur: "" });
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="grid lg:grid-cols-3 gap-2">
        <input placeholder="Vehicle ID (plat / ID unik)" value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })} className="border rounded px-2 py-1.5" />
        <select value={form.mot} onChange={(e) => setForm({ ...form, mot: e.target.value })} className="border rounded px-2 py-1.5 bg-white">
          <option value="101">101 Truck ¾ 8t</option>
          <option value="304">304 Tronton Panjang 30t</option>
          <option value="402">402 Voyage Charter Curah</option>
          <option value="403">403 Time Charter</option>
        </select>
        <input placeholder="RFID (unik, kosong untuk kapal)" value={form.rfid} onChange={(e) => setForm({ ...form, rfid: e.target.value })} className="border rounded px-2 py-1.5" />
        <input placeholder="Nama supir" value={form.supir} onChange={(e) => setForm({ ...form, supir: e.target.value })} className="border rounded px-2 py-1.5" />
        <input type="number" placeholder="Capacity ton" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} className="border rounded px-2 py-1.5" />
        <input placeholder="Ekspeditur" value={form.ekspeditur} onChange={(e) => setForm({ ...form, ekspeditur: e.target.value })} className="border rounded px-2 py-1.5" />
      </div>
      <button onClick={handleCreate} className="bg-emerald-600 text-white rounded px-3 py-1.5 text-sm font-medium">
        Create Vehicle (12 field)
      </button>
      {msg && <div className={`text-xs rounded px-3 py-2 border ${msg.startsWith("✓") ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-red-50 border-red-200 text-red-800"}`}>{msg}</div>}
      <div className="flex gap-2 text-xs">
        <button onClick={() => setForm({ vehicleId: "TRK-001", mot: "304", rfid: "RFID-100001", supir: "", capacity: 30, ekspeditur: "" })} className="border rounded px-2 py-1 bg-red-50">
          Duplikat ID TRK-001 → VEH-N01
        </button>
        <button onClick={() => setForm({ vehicleId: "TRK-NEW", mot: "304", rfid: "RFID-100001", supir: "", capacity: 30, ekspeditur: "" })} className="border rounded px-2 py-1 bg-red-50">
          RFID duplikat → VEH-N02
        </button>
        <button onClick={() => setForm({ vehicleId: "TRK-NEW", mot: "999", rfid: "RFID-999", supir: "", capacity: 30, ekspeditur: "" })} className="border rounded px-2 py-1 bg-red-50">
          MOT 999 → VEH-N03
        </button>
        <button onClick={() => setForm({ vehicleId: "TRK-NEW", mot: "101", rfid: "RFID-NEW", supir: "", capacity: 50, ekspeditur: "" })} className="border rounded px-2 py-1 bg-amber-50">
          50t di MOT 101 (8t) → VEH-E03
        </button>
      </div>

      <div className="border rounded overflow-auto max-h-[300px]">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-white border-b">
            <tr>
              <th className="text-left p-2">ID</th>
              <th className="text-left p-2">MOT</th>
              <th className="text-left p-2">RFID</th>
              <th className="text-left p-2">Supir</th>
              <th className="text-left p-2">Cap</th>
            </tr>
          </thead>
          <tbody>
            {list.map((v: any) => (
              <tr key={v.vehicleId} className="border-t">
                <td className="p-2 font-mono">{v.vehicleId}</td>
                <td className="p-2">{v.mot}</td>
                <td className="p-2">{v.rfid ?? <span className="text-slate-400">— (kapal)</span>}</td>
                <td className="p-2">{v.supir}</td>
                <td className="p-2">{v.capacity}t</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="text-xs text-slate-500">
        <Badge kind="E">VEH-E01</Badge> Kapal tanpa RFID/STNK boleh kosong. <Badge kind="E">E02</Badge> Plat berganti ID tetap → history tetap by ID.
      </div>
    </div>
  );
}

// --- Pricing Tab ---
function PricingTab() {
  const [records, setRecords] = usePersist<any[]>("sgg_pricing", []);
  const [, setSeed] = useState<any>(null);
  const [form, setForm] = useState({ level: "1" as string, priceList: "2", soldTo: "100", shipPoint: "2401", district: "102401", top: "Z030", incoterm: "FOT", material: "M-OPC-BAG-001", price: 65000 });

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/pricing.json`)
      .then((r) => r.json())
      .then((j) => {
        setSeed(j);
        if (records.length === 0) setRecords(j.conditionRecords);
      });
  }, []);

  function handleCreate() {
    // PRC-N02: duplikat key harus overwrite bukan duplikat, tapi di prototipe kita cek display dulu
    const key = `${form.level}-${form.priceList}-${form.soldTo}-${form.shipPoint}-${form.district}-${form.top}-${form.incoterm}-${form.material}`;
    const exists = records.some((r) => `${r.level}-${r.keys.priceList ?? ""}-${r.keys.soldTo ?? ""}-${r.keys.shipPoint}-${r.keys.salesDistrict}-${r.keys.top ?? ""}-${r.keys.incoterm}-${r.keys.material}` === key);
    if (exists) {
      // overwrite = update price
      setRecords(
        records.map((r) =>
          `${r.level}-${r.keys.priceList ?? ""}-${r.keys.soldTo ?? ""}-${r.keys.shipPoint}-${r.keys.salesDistrict}-${r.keys.top ?? ""}-${r.keys.incoterm}-${r.keys.material}` === key ? { ...r, price: Number(form.price) } : r,
        ),
      );
      return;
    }
    if (Number(form.price) <= 0) {
      alert("PRC-N03: harga 0/negatif ditolak");
      return;
    }
    const rec: any = {
      id: `PRC-${Date.now()}`,
      level: Number(form.level),
      keys: {
        priceList: form.level === "1" ? form.priceList : undefined,
        soldTo: form.level === "1" ? form.soldTo : undefined,
        shipPoint: form.shipPoint,
        salesDistrict: form.district,
        top: form.level !== "3" ? form.top : undefined,
        incoterm: form.incoterm,
        material: form.material,
      },
      price: Number(form.price),
      validFrom: "2025-01-01",
      validTo: "9999-12-31",
    };
    setRecords([...records, rec]);
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="grid lg:grid-cols-4 gap-2">
        <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className="border rounded px-2 py-1.5 bg-white">
          <option value="1">Level 1 (spesifik)</option>
          <option value="2">Level 2</option>
          <option value="3">Level 3 (umum)</option>
        </select>
        <input placeholder="PriceList" value={form.priceList} onChange={(e) => setForm({ ...form, priceList: e.target.value })} className="border rounded px-2 py-1.5" />
        <input placeholder="SoldTo" value={form.soldTo} onChange={(e) => setForm({ ...form, soldTo: e.target.value })} className="border rounded px-2 py-1.5" />
        <input placeholder="ShipPoint" value={form.shipPoint} onChange={(e) => setForm({ ...form, shipPoint: e.target.value })} className="border rounded px-2 py-1.5" />
        <input placeholder="District" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="border rounded px-2 py-1.5" />
        <input placeholder="TOP" value={form.top} onChange={(e) => setForm({ ...form, top: e.target.value })} className="border rounded px-2 py-1.5" />
        <input placeholder="Incoterm" value={form.incoterm} onChange={(e) => setForm({ ...form, incoterm: e.target.value })} className="border rounded px-2 py-1.5" />
        <input placeholder="Material" value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} className="border rounded px-2 py-1.5" />
      </div>
      <div className="flex gap-2 items-center">
        <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="border rounded px-2 py-1.5 w-32" />
        <button onClick={handleCreate} className="bg-emerald-600 text-white rounded px-3 py-1.5">
          Create/Overwrite (PRC-N02)
        </button>
        <span className="text-xs text-slate-500">Harga 0 → PRC-N03 ditolak. Duplikat key = overwrite.</span>
      </div>

      <div className="border rounded overflow-auto max-h-[280px]">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-white border-b">
            <tr>
              <th className="text-left p-2">Lvl</th>
              <th className="text-left p-2">Keys</th>
              <th className="text-left p-2">Price</th>
              <th className="text-left p-2">Valid</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r: any) => (
              <tr key={r.id} className="border-t">
                <td className="p-2">{r.level}</td>
                <td className="p-2 font-mono text-[11px]">
                  {JSON.stringify(r.keys)}
                </td>
                <td className="p-2">Rp {Number(r.price).toLocaleString("id-ID")}</td>
                <td className="p-2">
                  {r.validFrom}→{r.validTo}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="text-xs text-slate-500">
        <Badge kind="P">PRC-P01/P02</Badge> Level 1 ditemukan → pakai, jika tidak fallback 2→3. <Badge kind="N">PRC-N01</Badge> tidak ada di 3 level → incompletion. <Badge kind="E">E01</Badge> validity inklusif.
      </div>
    </div>
  );
}

// --- Hierarchy Tab ---
function HierarchyTab() {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/hierarchy.json`)
      .then((r) => r.json())
      .then(setData);
  }, []);
  if (!data) return <div>…</div>;
  return (
    <div className="space-y-3 text-sm">
      <table className="w-full border rounded">
        <thead className="text-xs text-slate-500">
          <tr>
            <th className="text-left p-2">Kode 9 digit</th>
            <th className="text-left p-2">Deskripsi</th>
          </tr>
        </thead>
        <tbody>
          {data.hierarchies.map((h: any) => (
            <tr key={h.code} className="border-t">
              <td className="p-2 font-mono">{h.code}</td>
              <td className="p-2">{h.desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="text-xs text-red-600">
        <Badge kind="N">PHI-N01</Badge> {data.invalidExamples[0].code} = Terak Bag → ditolak (tidak ada di tabel)
        <br />
        <Badge kind="E">PHI-E01</Badge> “Type II Jumbp” → dikoreksi “Jumbo” saat konversi
      </div>
    </div>
  );
}

// --- Main ---
export function MasterPage() {
  const [tab, setTab] = useState<"cust" | "veh" | "price" | "hier">("cust");
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Master Data — Fase 1</h1>
      <p className="text-sm text-slate-500">Pola §4: Check/Display duplikat → Maintain (create/change/block). Semua data persist di localStorage (tanpa backend).</p>

      <div className="flex gap-2 text-sm">
        {(["cust", "veh", "price", "hier"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded border ${tab === t ? "bg-slate-900 text-white" : "bg-white"}`}>
            {t === "cust" ? "Customer (CUS-*)" : t === "veh" ? "Vehicle (VEH-*)" : t === "price" ? "Pricing (PRC-*)" : "Hierarchy (PHI-*)"}
          </button>
        ))}
      </div>

      <Card title={tab === "cust" ? "Customer Master" : tab === "veh" ? "Vehicle Master (12 field)" : tab === "price" ? "Sales Pricing (3 level)" : "Product Hierarchy"}>
        {tab === "cust" ? <CustomerTab /> : tab === "veh" ? <VehicleTab /> : tab === "price" ? <PricingTab /> : <HierarchyTab />}
      </Card>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
      <div className="font-semibold">{title}</div>
      {children}
    </div>
  );
}
