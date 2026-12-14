/** Guard untuk N/E cases — dipakai di form */

export function validateCustomerNumber(num: number, group: string): string | null {
  const ranges: Record<string, [number, number]> = {
    ZSG1: [100, 399],
    ZSG2: [100000000, 399999999],
    ZSP1: [400, 699],
    ZSP2: [400000000, 699999999],
    ZST1: [700, 999],
    ZST2: [700000000, 999999999],
    ZTRA: [1000, 9999],
  };
  const r = ranges[group];
  if (!r) return `Account group ${group} tidak dikenal`;
  if (num < r[0] || num > r[1]) return `Nomor ${num} di luar range ${group} [${r[0]}-${r[1]}] (CUS-N02)`;
  return null;
}

export function validateShipToOwnership(shipTo: string, soldTo: string): string | null {
  // SG & ST: XXXYYYZZZ, SP: XXXYYYZZZ dengan ZZZ kosong tapi district valid
  if (!shipTo.startsWith(soldTo.slice(0, 3))) return `Ship-to ${shipTo} bukan milik sold-to ${soldTo} (CUS-N03)`;
  return null;
}

export function validateIncoterm(loc: string | undefined): string | null {
  if (!loc || loc.trim() === "") return "Incoterm lokasi mandatory (STD-N04)";
  return null;
}

export function validateDistrictMatrix(district: string, allowed: Set<string>): string | null {
  if (!allowed.has(district)) return `Sales district ${district} dilarang matrix area (STD-N03)`;
  return null;
}

export function validateHargaFound(price: number | null): string | null {
  if (price === null) return "Harga tidak ditemukan — SO incomplete (PRC-N01 / STD-N07)";
  if (price <= 0) return "Harga 0/negatif ditolak (PRC-N03) [ASUMSI]";
  return null;
}

export function validateBatchBoundary(deliveryDate: string, stage: { from: string; to: string }): boolean {
  // STD-E03: 6 23:59 vs 7 00:01
  return deliveryDate >= stage.from && deliveryDate <= stage.to;
}
