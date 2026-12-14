export type PricingKey = {
  priceList?: string;
  soldTo?: string;
  shipPoint?: string;
  salesDistrict?: string;
  top?: string;
  incoterm?: string;
  material?: string;
  date?: string; // ISO
};

export type ConditionRecord = {
  id: string;
  level: 1 | 2 | 3;
  keys: PricingKey;
  price: number;
  validFrom: string;
  validTo: string;
};

export type TaxCode = "A0" | "A1" | "A2" | "A3";

export const taxMatrix: Record<string, TaxCode> = {
  "0-0": "A0",
  "1-0": "A0",
  "2-0": "A0",
  "3-0": "A0",
  "0-1": "A0",
  "1-1": "A1",
  "2-1": "A2",
  "3-1": "A3",
};

export const taxRate: Record<TaxCode, { ppn: number; pph22: number }> = {
  A0: { ppn: 0, pph22: 0 },
  A1: { ppn: 10, pph22: 0 },
  A2: { ppn: 0, pph22: 0.25 },
  A3: { ppn: 10, pph22: 0.25 },
};

function inValidity(date: string, from: string, to: string): boolean {
  return date >= from && date <= to; // inklusif PRC-E01
}

function match(record: ConditionRecord, q: PricingKey): boolean {
  const k = record.keys;
  // level 1: all fields required; level 2: without priceList+soldTo; level 3: without top
  if (record.level === 1) {
    return (
      k.priceList === q.priceList &&
      k.soldTo === q.soldTo &&
      k.shipPoint === q.shipPoint &&
      k.salesDistrict === q.salesDistrict &&
      k.top === q.top &&
      k.incoterm === q.incoterm &&
      k.material === q.material
    );
  }
  if (record.level === 2) {
    return (
      k.shipPoint === q.shipPoint &&
      k.salesDistrict === q.salesDistrict &&
      k.top === q.top &&
      k.incoterm === q.incoterm &&
      k.material === q.material
    );
  }
  // level 3
  return (
    k.shipPoint === q.shipPoint &&
    k.salesDistrict === q.salesDistrict &&
    k.incoterm === q.incoterm &&
    k.material === q.material
  );
}

export function resolvePrice(q: PricingKey, records: ConditionRecord[], date = q.date ?? new Date().toISOString().slice(0, 10)): ConditionRecord | null {
  // urut level 1→2→3, yang valid tanggal
  for (const level of [1, 2, 3] as const) {
    const hit = records.find((r) => r.level === level && inValidity(date, r.validFrom, r.validTo) && match(r, q));
    if (hit) return hit;
  }
  return null;
}

export function calcHargaTebus(args: {
  basePrice: number;
  ppnPct: number;
  pph22Pct: number;
  sumbangan: number;
}): { hargaJual: number; ppn: number; pph22: number; hargaTebus: number } {
  const hargaJual = args.basePrice;
  const ppn = Math.round((hargaJual * args.ppnPct) / 100);
  const pph22 = Math.round((hargaJual * args.pph22Pct) / 100);
  const hargaTebus = hargaJual + ppn + pph22 + args.sumbangan;
  return { hargaJual, ppn, pph22, hargaTebus };
}
