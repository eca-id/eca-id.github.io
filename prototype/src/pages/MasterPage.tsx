import { useEffect, useState } from "react";
import { Badge, Card } from "../components/Badge";
import { validateCustomerNumber, validateShipToOwnership } from "../lib/validators";

export function MasterPage() {
  const [customers, setCustomers] = useState<any>(null);
  const [materials, setMaterials] = useState<any>(null);
  const [tryNum, setTryNum] = useState(350);
  const [tryGroup, setTryGroup] = useState("ZSP1");
  const [shipTo, setShipTo] = useState("150012034");
  const [soldTo, setSoldTo] = useState("150");

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/customers.json`)
      .then((r) => r.json())
      .then(setCustomers);
    fetch(`${import.meta.env.BASE_URL}data/materials.json`)
      .then((r) => r.json())
      .then(setMaterials);
  }, []);

  const cMsg = validateCustomerNumber(tryNum, tryGroup);
  const sMsg = validateShipToOwnership(shipTo, soldTo);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Master Data [DOC-2]</h1>
      <p className="text-sm text-slate-500">Fase 1 — pola <i>Check/Display → Maintain</i>. Fase 0 hanya pratinjau validasi CUS-*, PHI-*, MOT-*. CRUD penuh di Fase 1.</p>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card title="Customer validation" subtitle="CUS-N02, CUS-N03, CUS-E01, CUS-N04 blocked">
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-3 gap-2">
              <input type="number" value={tryNum} onChange={(e) => setTryNum(Number(e.target.value))} className="border rounded px-2 py-2" />
              <select value={tryGroup} onChange={(e) => setTryGroup(e.target.value)} className="border rounded px-2 py-2 bg-white">
                <option>ZSG1</option>
                <option>ZSP1</option>
                <option>ZST1</option>
                <option>ZTRA</option>
                <option>ZSG2</option>
              </select>
              <div className={`rounded px-2 py-2 border text-xs ${cMsg ? "bg-red-50 border-red-200 text-red-700" : "bg-emerald-50 border-emerald-200 text-emerald-700"}`}>{cMsg ?? "✓ Dalam range"}</div>
            </div>
            <div className="flex gap-2 text-xs">
              <button onClick={() => { setTryNum(99); setTryGroup("ZSG1"); }} className="border rounded px-2 py-1 bg-red-50">99 ZSG1 → fail (CUS-E01)</button>
              <button onClick={() => { setTryNum(399); setTryGroup("ZSG1"); }} className="border rounded px-2 py-1 bg-emerald-50">399 ZSG1 → ok (batas)</button>
              <button onClick={() => { setTryNum(350); setTryGroup("ZSP1"); }} className="border rounded px-2 py-1">350 ZSP1 → ok (tapi CUS-N02 kalau pakai ZSG1)</button>
              <button onClick={() => { setTryNum(350); setTryGroup("ZSG1"); }} className="border rounded px-2 py-1 bg-red-50">350 ZSG1 → fail (harusnya ZSP1)</button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <input value={soldTo} onChange={(e) => setSoldTo(e.target.value)} placeholder="soldTo" className="border rounded px-2 py-2" />
              <input value={shipTo} onChange={(e) => setShipTo(e.target.value)} placeholder="shipTo" className="border rounded px-2 py-2" />
              <div className={`rounded px-2 py-2 border text-xs ${sMsg ? "bg-red-50 border-red-200 text-red-700" : "bg-emerald-50 border-emerald-200 text-emerald-700"}`}>{sMsg ?? "✓ Ship-to milik sold-to"}</div>
            </div>
            <div className="text-xs text-slate-500">
              Pola SG: <code>XXXYYYZZZ</code> = sold-to + ship-to langganan + toko (CUS-P02). <Badge kind="N">CUS-N03</Badge> ship-to milik sold-to lain → gagal. <Badge kind="N">CUS-N04</Badge> customer blocked 150 → SO ditolak.
            </div>
          </div>
        </Card>

        <Card title="Customer list (dummy)">
          {!customers ? (
            "…"
          ) : (
            <table className="w-full text-sm">
              <thead className="text-xs text-slate-500">
                <tr>
                  <th className="text-left py-1">ID</th>
                  <th className="text-left py-1">Group</th>
                  <th className="text-left py-1">Nama</th>
                  <th className="text-left py-1">Status</th>
                </tr>
              </thead>
              <tbody>
                {customers.customers.map((c: any) => (
                  <tr key={c.id} className="border-t">
                    <td className="py-1 font-mono">{c.id}</td>
                    <td className="py-1">{c.accountGroup}</td>
                    <td className="py-1">{c.name}</td>
                    <td className="py-1">
                      {c.status === "blocked" ? <Badge kind="fail">blocked</Badge> : <Badge kind="ok">active</Badge>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      <Card title="Materials & Hierarchy" subtitle="PHI-P01 valid, PHI-N01 Terak Bag ditolak, E01 Jumbp→Jumbo">
        {!materials ? (
          "…"
        ) : (
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-500">
              <tr>
                <th className="text-left py-1">Kode</th>
                <th className="text-left py-1">Deskripsi</th>
                <th className="text-left py-1">Hierarchy</th>
                <th className="text-left py-1">Div</th>
              </tr>
            </thead>
            <tbody>
              {materials.materials.map((m: any) => (
                <tr key={m.code} className="border-t">
                  <td className="py-1 font-mono">{m.code}</td>
                  <td className="py-1">{m.desc}</td>
                  <td className="py-1 font-mono">{m.hierarchy}</td>
                  <td className="py-1">{m.division}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="text-xs text-slate-500 mt-2">
          <Badge kind="N">PHI-N01</Badge> Hierarchy <code>200200200</code> = Terak Bag → tidak ada di tabel → ditolak. Fokus Fase 1 akan buat guard ini di form.
        </div>
      </Card>
    </div>
  );
}
