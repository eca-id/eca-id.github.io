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
  "ZLF-SP": 70000000,
  "ZLF-SG": 74000000,
  "ZLF-ST": 77000000,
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
