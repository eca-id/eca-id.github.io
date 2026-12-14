export type Company = "SP" | "SG" | "ST";

export interface Range {
  doc: string;
  total: string;
  SP: string;
  SG: string;
  ST: string;
  note?: string;
}

function parseRange(s: string): [number, number] {
  const [a, b] = s.split("-").map((x) => Number(x.replace(/\./g, "")));
  return [a, b];
}

export function isInRange(num: number, rangeStr: string): boolean {
  const [lo, hi] = parseRange(rangeStr);
  return num >= lo && num <= hi;
}

export function getCompanyForNumber(num: number, range: Range): Company | null {
  if (isInRange(num, range.SP)) return "SP";
  if (isInRange(num, range.SG)) return "SG";
  if (isInRange(num, range.ST)) return "ST";
  return null;
}

export function validateNumber(docType: string, num: number, ranges: Range[]): { valid: boolean; company: Company | null; msg: string } {
  const r = ranges.find((x) => x.doc.includes(docType));
  if (!r) return { valid: false, company: null, msg: `Tipe ${docType} tidak ada di Lampiran A` };
  const c = getCompanyForNumber(num, r);
  if (!c) return { valid: false, company: null, msg: `Nomor ${num} di luar interval ${r.total} (SP:${r.SP} SG:${r.SG} ST:${r.ST})` };
  // boundary check: first/last
  return { valid: true, company: c, msg: `Valid → ${c}` };
}

export function nextNumber(last: number, rangeStr: string): number | null {
  const [lo, hi] = parseRange(rangeStr);
  if (last < lo) return lo;
  if (last >= hi) return null; // overflow → harus error, tidak loncat
  return last + 1;
}
