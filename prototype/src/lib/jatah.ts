export type JatahKey = { district: string; shipTo: string; material: string; month: string };

export function checkJatah(
  key: JatahKey,
  qty: number,
  planning: { district: string; shipTo: string; material: string; month: string; quota: number }[],
  actuals: { district: string; shipTo: string; material: string; month: string; actual: number }[],
  isStandardBag: boolean,
): { ok: boolean; sisa: number; msg: string } {
  if (!isStandardBag) return { ok: true, sisa: Infinity, msg: "JTD-E03: curah/proyek/ekspor tidak dicek" };
  const plan = planning.find((p) => p.district === key.district && p.shipTo === key.shipTo && p.material === key.material && p.month === key.month);
  if (!plan) return { ok: false, sisa: 0, msg: "JTD-N02: jatah bulan ini belum diupload → block (konfirmasi)" };
  const act = actuals.find((a) => a.district === key.district && a.shipTo === key.shipTo && a.material === key.material && a.month === key.month);
  const used = act ? act.actual : 0;
  const sisa = plan.quota - used;
  if (qty > sisa) return { ok: false, sisa, msg: `JTD-N01: SO ${qty} > sisa ${sisa} → ditolak` };
  if (qty === sisa) return { ok: true, sisa: 0, msg: `JTD-E01: SO tepat sisa ${sisa} → diterima, sisa 0` };
  return { ok: true, sisa: sisa - qty, msg: `JTD-P01: SO ${qty} dalam sisa ${sisa} → diterima, sisa ${sisa - qty}` };
}

export function isStandardBag(material: string): boolean {
  // hanya M-OPC-BAG* adalah bag, curah tidak
  return material.includes("BAG");
}
