# SGG SAP SD — Prototipe

Prototipe modul **SAP Sales & Distribution Semen Gresik Group** (Semen Gresik 2000, Semen Padang 3000, Semen Tonasa 4000) — dummy data, tanpa backend SAP, deploy di GitHub Pages.

**Live:** `https://eca-id.github.io` (root — dari `prototype/`)

**Sumber:** `project_spec.md` (turunan 3 Buku Blueprint 2009) · **Plan:** `plan-prototype.md` (Fase 0→7) & `plan-real.md` (parked)

## Jalankan lokal

```bash
cd prototype
npm install
npm run dev      # http://127.0.0.1:5173/
npm run build    # → prototype/dist/
```

## Struktur

```
prototype/
├── src/
│   ├── pages/      # Dashboard, Org, Master, Rules, Sales, Special, Memo, Logistics, Reports
│   ├── lib/        # pricing, credit, numberRange, jatah, doLifecycle, validators
│   ├── components/ # Layout, demos
│   └── store/      # zustand (role, doc numbers Lampiran A)
├── public/data/    # org, customers, materials, pricing, vehicles, hierarchy, jatah, etc.
└── vite.config.ts  # base "/"
```

## Coverage

- **Org:** 3 sales org, 60 sales area, 32 office, 62 shipping point, TPP (ORG-P01…E05)
- **Master 14 objek:** customer ZSG1/ZTRA, vehicle 12 field RFID, pricing 3-level A0-A3, hierarchy 9-digit
- **Aturan lintas:** jatah, matrix, credit `exposure=AR-DP+openDO+openBillingGagal`, DO 30 hari, billing 5 tahap
- **21 proses:** Standar FOT/FOB/CIF/Franco (ZOR→ZLF→ZSD→ZF2), STO (ZUB1→ZNL 641), Ekspor L/C (ZEX→ZLFE→ZSL→ZF2X), Project ZCQ→ZPR, Interco ZIC1→ZIV, Third Party ZTS→ZRTS→MIRO, FOC ZFC, Memo ZDR/ZCR→ZL2/ZG2, Return ZRE→ZLR, Correction ZRK, Shipment Cost, Rebate, Manajemen Shipment RFID, Kontainer, Order Online
- **Pelengkap:** 12 form, 41 report, 6 konversi, 4 interface, 12 enhancement — semua P/N/E diuji

## Deploy

Push ke `main` → GitHub Actions (`.github/workflows/deploy.yml`) build `prototype/` → Pages.

## Plan

- `plan.md` — index
- `plan-prototype.md` — eksekusi bertahap (aktif, 7 fase)
- `plan-real.md` — implementasi SAP real (ditunda, SAP Activate)
