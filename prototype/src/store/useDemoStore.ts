import { create } from "zustand";

type Role = "Admin Sales" | "Admin Finance" | "Accounting" | "Distribusi" | "Master Data Admin";

type State = {
  role: Role;
  setRole: (r: Role) => void;
  lastDocNumbers: Record<string, number>;
  bumpDoc: (key: string, company: "SP" | "SG" | "ST") => number;
};

const initialNumbers: Record<string, number> = {
  "ZOR-SP": 11000000,
  "ZOR-SG": 17000000,
  "ZOR-ST": 24000000,
  "ZEX-SP": 17000000,
  "ZEX-SG": 11000000,
  "ZEX-ST": 24000000,
  "ZPR-SP": 11000000,
  "ZPR-SG": 17000000,
  "ZPR-ST": 24000000,
  "ZCQ-SP": 1400000,
  "ZCQ-SG": 1000000,
  "ZCQ-ST": 1700000,
  "ZLF-SP": 70000000,
  "ZLF-SG": 74000000,
  "ZLF-ST": 77000000,
  "ZNL-SP": 70000000,
  "ZNL-SG": 74000000,
  "ZNL-ST": 77000000,
  "ZNLC-SP": 70000000,
  "ZNLC-SG": 74000000,
  "ZNLC-ST": 77000000,
  "ZUB1-SP": 5100000000,
  "ZUB1-SG": 5140000000,
  "ZUB1-ST": 5170000000,
  "ZIC1-SP": 5300000000,
  "ZIC1-SG": 5340000000,
  "ZIC1-ST": 5370000000,
  "ZTS-SP": 11000000,
  "ZTS-SG": 17000000,
  "ZTS-ST": 24000000,
  "ZTS1-SP": 5400000000,
  "ZTS1-SG": 5440000000,
  "ZTS1-ST": 5470000000,
  "ZFC-SP": 11000000,
  "ZFC-SG": 17000000,
  "ZFC-ST": 24000000,
  "ZDR-SP": 5000000,
  "ZDR-SG": 5400000,
  "ZDR-ST": 5700000,
  "ZCR-SP": 5000000,
  "ZCR-SG": 5400000,
  "ZCR-ST": 5700000,
  "ZRE-SP": 5000000,
  "ZRE-SG": 5400000,
  "ZRE-ST": 5700000,
  "ZRK-SP": 5000000,
  "ZRK-SG": 5400000,
  "ZRK-ST": 5700000,
  "ZL2-SP": 941000000,
  "ZL2-SG": 944000000,
  "ZL2-ST": 947000000,
  "ZG2-SP": 941000000,
  "ZG2-SG": 944000000,
  "ZG2-ST": 947000000,
  "ZLR-SP": 70000000,
  "ZLR-SG": 74000000,
  "ZLR-ST": 77000000,
  "ZCD-SP": 180000000,
  "ZCD-SG": 184000000,
  "ZCD-ST": 187000000,
  "FIN-SP": 1,
  "FIN-SG": 1,
  "FIN-ST": 1,
};

export const useDemoStore = create<State>((set, get) => ({
  role: "Admin Sales",
  setRole: (r) => set({ role: r }),
  lastDocNumbers: initialNumbers,
  bumpDoc: (key, company) => {
    const k = `${key}-${company}`;
    const cur = get().lastDocNumbers[k] ?? 0;
    const next = cur + 1;
    set({ lastDocNumbers: { ...get().lastDocNumbers, [k]: next } });
    return next;
  },
}));
