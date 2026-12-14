import { Badge, Card } from "../components/Badge";
import { CreditDemo } from "../components/CreditDemo";
import { NumberRangeDemo } from "../components/NumberRangeDemo";
import { PricingDemo } from "../components/PricingDemo";

export function DashboardPage() {
  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl p-5">
        <div className="text-sm text-emerald-100">Fase 0 · Scaffolding · Org & Aturan Lintas Proses</div>
        <h1 className="text-2xl font-bold mt-1">SAP SD SGG — Prototipe dummy di github.io</h1>
        <p className="text-emerald-50 text-sm mt-2 max-w-3xl">
          Mensimulasikan <b>3 sales org (2000 SG / 3000 SP / 4000 ST) × 5 channel × 4 division = 60 sales area</b>, 32 sales office, 62 shipping point, pricing 3-level + tax A0-A3,
          credit exposure, dan penomoran Lampiran A. Semua logika di client — tanpa backend SAP.
        </p>
        <div className="flex flex-wrap gap-2 mt-3 text-xs">
          <Badge kind="P">Positive: SO/DO valid</Badge>
          <Badge kind="N">Negative: ditolak</Badge>
          <Badge kind="E">Edge: batas & duplikat</Badge>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card title="Penomoran Lampiran A" subtitle="ENH-P01/E05 · ORG-N03 · CUS-E01 — uji pertama/terakhir/terakhir+1 per company">
          <NumberRangeDemo />
        </Card>
        <Card title="Credit Limit §5.6" subtitle="STD-N05 · SPL-E01 · CRL-E* — exposure + DO vs limit">
          <CreditDemo />
        </Card>
      </div>

      <Card title="Pricing & Tax §4.3" subtitle="PRC-P01…E06 · CGP-P01 — access sequence 1→2→3 + PPN/PPh22 + harga tebus">
        <PricingDemo />
      </Card>

      <div className="grid md:grid-cols-3 gap-4 text-sm">
        <Card title="Yang sudah hidup (Fase 0)">
          <ul className="list-disc pl-5 space-y-1 text-slate-600">
            <li>Vite + React + Tailwind + Router (hash-safe untuk gh-pages)</li>
            <li>Dummy JSON: <code>org.json</code>, <code>customers.json</code>, <code>materials.json</code>, <code>pricing.json</code>, <code>numberRanges.json</code></li>
            <li>Lib: <code>numberRange.ts</code>, <code>pricing.ts</code>, <code>credit.ts</code>, <code>validators.ts</code></li>
            <li>Playground interaktif untuk NFR-01, NFR-02, NFR-08</li>
          </ul>
        </Card>
        <Card title="Next — Fase 1 (Master Data)">
          <ul className="list-disc pl-5 space-y-1 text-slate-600">
            <li>CRUD customer ZSG1/ZSG2/ZSP1/ZST1/ZTRA + validasi CUS-N01…E05</li>
            <li>Vehicle 12 field + RFID unik (VEH-*)</li>
            <li>Product hierarchy + MOT + Conveyor</li>
          </ul>
        </Card>
        <Card title="Cara uji P/N/E">
          <ul className="list-disc pl-5 space-y-1 text-slate-600">
            <li><Badge kind="P">P</Badge> harga level-1 ditemukan → badge hijau</li>
            <li><Badge kind="N">N</Badge> nomor di luar range / ship-to salah → toast merah, dokumen tidak tersimpan</li>
            <li><Badge kind="E">E</Badge> batas 99/399/1000, district duplikat “Sukaraja”, DO 31 hari → playground boundary</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
