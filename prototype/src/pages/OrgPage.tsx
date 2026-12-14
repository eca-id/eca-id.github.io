import { useEffect, useState } from "react";
import { Badge, Card } from "../components/Badge";

type Org = {
  salesOrganizations: { code: string; name: string; companyCode: string }[];
  distributionChannels: { code: string; name: string }[];
  divisions: { code: string; name: string }[];
  salesOffices: { code: string; province: string }[];
  salesDistricts_sample: { code: string; name: string; office: string; note?: string }[];
  salesGroups: { code: string; name: string; salesOrg: string }[];
  shippingPoints: { code: string; name: string; type: string; company: string; note?: string }[];
};

export function OrgPage() {
  const [org, setOrg] = useState<Org | null>(null);
  const [q, setQ] = useState("");
  const [districtFilter, setDistrictFilter] = useState("");

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/org.json`)
      .then((r) => r.json())
      .then(setOrg);
  }, []);

  if (!org) return <div className="text-sm text-slate-500">Memuat org.json…</div>;

  const districts = org.salesDistricts_sample.filter((d) => !q || d.name.toLowerCase().includes(q.toLowerCase()) || d.code.includes(q));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Struktur Organisasi [DOC-1]</h1>
        <Badge kind="E">ORG-E01…E05 tercakup</Badge>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card title="Sales Organization" subtitle="ORG-01 — satu sales org = satu company code [§3.1.1]">
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-500">
              <tr>
                <th className="text-left py-1">Kode</th>
                <th className="text-left py-1">Nama</th>
                <th className="text-left py-1">CoCd</th>
              </tr>
            </thead>
            <tbody>
              {org.salesOrganizations.map((o) => (
                <tr key={o.code} className="border-t">
                  <td className="py-1 font-mono">{o.code}</td>
                  <td className="py-1">{o.name}</td>
                  <td className="py-1">{o.companyCode}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="text-xs text-slate-500 mt-2">
            <Badge kind="P">ORG-P01</Badge> Cust ZSG1 di 2000/10/20 buat SO bag → ok
            <br />
            <Badge kind="N">ORG-N01</Badge> Cust 2000/10/20 coba SO di 3000/10/20 → ditolak (tidak di-assign)
          </div>
        </Card>

        <Card title="Distribution Channel" subtitle="ORG-02 — 5 channel sama untuk 3 sales org">
          <ul className="text-sm space-y-1">
            {org.distributionChannels.map((c) => (
              <li key={c.code} className="flex justify-between border-b py-1">
                <span className="font-mono">{c.code}</span> <span>{c.name}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Division" subtitle="ORG-03 — 4 division sama">
          <ul className="text-sm space-y-1">
            {org.divisions.map((d) => (
              <li key={d.code} className="flex justify-between border-b py-1">
                <span className="font-mono">{d.code}</span> <span>{d.name}</span>
              </li>
            ))}
          </ul>
          <div className="text-xs text-slate-500 mt-2">Sales Area = Org × Channel × Division = 60 kombinasi (3×5×4) [ORG-04]. Customer & material harus di-assign ke sales area [ORG-05].</div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card
          title="Sales Office 32 provinsi"
          subtitle="ORG-06 — 1010 Aceh … 1041 Papua"
          action={<Badge kind="P">ORG-P03 auto-determine office/district/group</Badge>}
        >
          <div className="max-h-64 overflow-auto text-sm border rounded">
            <table className="w-full">
              <thead className="sticky top-0 bg-white text-xs text-slate-500">
                <tr>
                  <th className="text-left p-2">Kode</th>
                  <th className="text-left p-2">Provinsi</th>
                </tr>
              </thead>
              <tbody>
                {org.salesOffices.map((o) => (
                  <tr key={o.code} className="border-t">
                    <td className="p-2 font-mono">{o.code}</td>
                    <td className="p-2">{o.province}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card
          title="Sales District (sample)"
          subtitle="ORG-07 · ORG-E01 duplikat nama by kode, E02 normalisasi, E05 case beda"
          action={<input placeholder="Cari kode/nama (coba Sukaraja)" value={q} onChange={(e) => setQ(e.target.value)} className="border rounded px-2 py-1 text-sm" />}
        >
          <div className="max-h-64 overflow-auto text-sm border rounded">
            <table className="w-full">
              <thead className="sticky top-0 bg-white text-xs text-slate-500">
                <tr>
                  <th className="text-left p-2">Kode</th>
                  <th className="text-left p-2">Nama</th>
                  <th className="text-left p-2">Office</th>
                </tr>
              </thead>
              <tbody>
                {districts.map((d) => (
                  <tr key={d.code} className="border-t">
                    <td className="p-2 font-mono">{d.code}</td>
                    <td className="p-2">
                      {d.name} {d.note && <span className="text-xs text-amber-600">· {d.note}</span>}
                    </td>
                    <td className="p-2">{d.office}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-xs text-slate-500 mt-2">
            <Badge kind="E">E01</Badge> “Sukaraja” muncul 2 kode 223002 & 225003 — pilih by kode, bukan nama.
            <br />
            <Badge kind="E">E02</Badge> 151008 “Kab. Batanghari” ternormalisasi (format kacau di dokumen).
            <br />
            <Badge kind="E">E05</Badge> “MUARA TAWEH” 301014 vs “MUARA TEWEH” 311016 = district berbeda.
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card title="Sales Group" subtitle="ORG-08 — 100 Gresik / 200 Padang / 300 Tonasa">
          <ul className="text-sm space-y-1">
            {org.salesGroups.map((g) => (
              <li key={g.code} className="flex justify-between border-b py-1">
                <span className="font-mono">{g.code}</span> <span>{g.name}</span> <span className="text-slate-500">→ {g.salesOrg}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Shipping Point 62 (sample 10)" subtitle="ORG-09 · prefix 24xx SG, 34/36/38 SP, 44/46/48 ST + ORG-E03 multi-plant">
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-500">
              <tr>
                <th className="text-left py-1">Kode</th>
                <th className="text-left py-1">Nama</th>
                <th className="text-left py-1">Tipe</th>
              </tr>
            </thead>
            <tbody>
              {org.shippingPoints.map((s) => (
                <tr key={s.code} className="border-t">
                  <td className="py-1 font-mono">{s.code}</td>
                  <td className="py-1">
                    {s.name} {s.note && <span className="text-xs text-slate-500">· {s.note}</span>}
                  </td>
                  <td className="py-1">{s.type}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="text-xs text-slate-500 mt-2">
            TPP = 62 kode identik [ORG-10]. <Badge kind="E">ORG-E03</Badge> satu shipping point &gt;1 plant → plant determination tetap 1 plant per delivery.
          </div>
        </Card>
      </div>

      <Card title="Uji Negative & Edge (opsional interaktif)">
        <div className="grid sm:grid-cols-3 gap-3 text-sm">
          <div className="border rounded p-3">
            <div className="font-medium">ORG-N01</div>
            <div className="text-slate-600">Customer 2000/10/20 coba SO di 3000/10/20</div>
            <input placeholder="HH: sales area tidak di-assign → error" value={districtFilter} onChange={(e) => setDistrictFilter(e.target.value)} className="mt-2 w-full border rounded px-2 py-1" />
            {districtFilter === "3000/10/20" && <div className="mt-2 text-red-600">✗ Ditolak: customer tidak di-assign ke sales area tersebut</div>}
            {districtFilter && districtFilter !== "3000/10/20" && <div className="mt-2 text-emerald-600">✓ Diterima (jika masih 2000/10/20)</div>}
          </div>
          <div className="border rounded p-3">
            <div className="font-medium">ORG-N02</div>
            <div className="text-slate-600">Division di luar 10/20/30/90</div>
            <div className="mt-2 text-red-600">✗ Dropdown hanya 10/20/30/90 — pick lain = disabled</div>
          </div>
          <div className="border rounded p-3">
            <div className="font-medium">ORG-E04</div>
            <div className="text-slate-600">Channel 20 STO + Division 90 kantong</div>
            <div className="mt-2 text-amber-600">Edge: diizinkan jika material relevan — tidak ada blokir implisit</div>
          </div>
        </div>
      </Card>
    </div>
  );
}
