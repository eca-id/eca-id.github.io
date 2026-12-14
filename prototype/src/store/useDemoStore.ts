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
