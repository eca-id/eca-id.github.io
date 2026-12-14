export type DoItem = { doNumber: string; soNumber: string; soldTo: string; createdAt: string; validDays: number; qty: number };

export function isDoExpired(item: DoItem, now: Date = new Date()): boolean {
  const created = new Date(item.createdAt);
  const expiry = new Date(created);
  expiry.setDate(expiry.getDate() + item.validDays);
  // E01: tepat di valid date masih valid, keesokan hari baru expired
  return now > expiry;
}

export function daysLeft(item: DoItem, now: Date = new Date()): number {
  const created = new Date(item.createdAt);
  const expiry = new Date(created);
  expiry.setDate(expiry.getDate() + item.validDays);
  const diff = expiry.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export const BILLING_STAGES = [
  { tahap: "I", fromDay: 1, toDay: 6, invoicing: "7 00:00" },
  { tahap: "II", fromDay: 7, toDay: 12, invoicing: "13 00:00" },
  { tahap: "III", fromDay: 13, toDay: 18, invoicing: "19 00:00" },
  { tahap: "IV", fromDay: 19, toDay: 24, invoicing: "25 00:00" },
  { tahap: "V", fromDay: 25, toDay: 31, invoicing: "1 00:00 bulan depan" },
] as const;

export function getTahap(day: number) {
  if (day >= 1 && day <= 6) return "I";
  if (day >= 7 && day <= 12) return "II";
  if (day >= 13 && day <= 18) return "III";
  if (day >= 19 && day <= 24) return "IV";
  return "V";
}

export function stageRange(tahap: string) {
  return BILLING_STAGES.find((s) => s.tahap === tahap);
}
