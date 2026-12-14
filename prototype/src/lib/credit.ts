/** Rumus §5.6 */
export type ExposureInput = {
  receivables: number; // AR
  specialLiabilities: number; // DP
  openDOValue: number;
  openBillingGagal: number;
};

export function calcExposure(i: ExposureInput): number {
  return i.receivables - i.specialLiabilities + i.openDOValue + i.openBillingGagal;
}

export function checkCredit(args: {
  exposure: number;
  doValue: number;
  limit: number;
  arOverdueDays?: number;
  arOverdueLimitDays?: number;
}): { ok: boolean; overBy: number; msg: string } {
  const overBy = args.exposure + args.doValue - args.limit;
  if (args.arOverdueDays !== undefined && args.arOverdueLimitDays !== undefined) {
    if (args.arOverdueDays > args.arOverdueLimitDays) {
      return { ok: false, overBy, msg: `AR lewat ${args.arOverdueDays} hari > batas ${args.arOverdueLimitDays} → DO diblok` };
    }
  }
  if (overBy > 0) {
    return { ok: false, overBy, msg: `Credit limit over Rp ${overBy.toLocaleString("id-ID")} (exposure ${args.exposure.toLocaleString("id-ID")} + DO ${args.doValue.toLocaleString("id-ID")} - limit ${args.limit.toLocaleString("id-ID")})` };
  }
  return { ok: true, overBy, msg: `OK — limit terpakai ${((args.exposure / args.limit) * 100).toFixed(1)}%` };
}
