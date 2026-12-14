# Plan Real — Implementasi SAP SD SGG (Ditunda / Parked)

> **Status: TUNDA — tidak dieksekusi sekarang.** Dokumen ini adalah *blueprint* eksekusi real SAP bila prototipe (`plan-prototype.md`) selesai dan pertanyaan §12 terjawab.
> **Sumber kebenaran:** `project_spec.md` (turunan DOC-1/2/3) + prototipe sebagai referensi UAT.
> **Metodologi:** SAP Activate (Prepare → Explore → Realize → Deploy → Run), dipetakan ke ASAP 2009. Rollout per company: **SG (2000) → SP (3000) → ST (4000)** atau paralel dengan template.

---

## 0. Prasyarat Masuk Fase Real

* [ ] Prototipe lulus smoke §10 untuk ketiga company.
* [ ] Semua temuan §12 terjawab tertulis (terutama: range ZEX terbalik, findoc C/O vs 1/2, overlap number range, tarif pajak terkini, batas MOT 45 ton, cek kredit di GI vs DO).
* [ ] Akses sistem: S/4HANA (atau ECC) sandbox + dev + QA, CTS, dan otorisasi per peran (§2).
* [ ] Keputusan: S/4HANA Greenfield vs Brownfield, dan integrasi legacy (order online, booking online, RFID, timbangan) via middleware (SAP BTP Integration Suite / PO / custom API).

---

## 1. Arsitektur Target

```
[ Aplikasi Turunan (Legacy) ]  ←→  [ SAP BTP IS / PI/PO / API Gateway ]  ←→  [ S/4HANA SD ]
  - Order Online                    - IDoc / RFC / OData / REST            - Org Structure (SPRO)
  - Booking Online                  - Queue & retry idempotent               - Master Data (MDG/BP)
  - Manajemen Shipment (RFID,       - Mapping STO/Interco/Shipment           - Pricing (VK11/VK13)
    timbangan, SIPS/SJ)             - Billing batch job                      - Credit Management (FSCM)
  - Cetak DO/SIPS/SJ (legacy)       - Print (Adobe Forms / Smartforms)       - Shipment (LE-TRA)
                                                                    [ FI-CO ] [ MM ] [ PM-Equipment ]
```

**BTP/Integration layer wajib** untuk memenuhi `NFR-03` (idempotent retry, tidak ada SO/DO ganda) dan `NFR-09` (fallback manual tetap didukung).

---

## 2. Roadmap 6 Tahap SAP Activate

### Tahap A — Prepare & Validate Blueprint (4–6 minggu)

**Goal:** Tutup gap antara `project_spec.md` dan konfigurasi SAP.

* Workshop penutup §12 (15 temuan) — hasilkan **Decision Log** yang mengikat.
* Validasi Lampiran A: buat matrix number range per company × tipe dokumen di SPRO (`SNRO`), pastikan objek number range terpisah (temuan #3: ZDR/ZCR/ZRE/ZRK sharing range, dsb.).
* Kunci tarif pajak &incoterm: konfigurasi pajak `FTXP` (A0–A3) tidak hardcode (`NFR-08`), validity 01.01.1990–31.12.9999 → update ke tarif berlaku.
* Tentukan kebijakan susut, selisih GI–GR, retur curah, duplikasi order online, closing fiskal (§12 #14).

**Deliverable:** `Decision Log` + `Gap List` + `Number Range Matrix` final.

**Coverage P/N/E:** Validasi semua ID di §3–§7 sebagai *test design* sebelum build.

---

### Tahap B — Explore: Org Structure & Master Data Config (4–5 minggu)

**Konfigurasi (SPRO) — §3 & §4:**

| Objek | Transaksi / Config |
|---|---|
| Sales Org 2000/3000/4000 → Company Code | `EC01` / `OVX5` |
| Dist Channel 10/20/30/40/50, Division 10/20/30/90, Sales Area 60 kombinasi | `OVXB/OVXC/OVXD`, assign `OVXA` |
| Sales Office 1010–1041, District 6-digit, Group 100/200/300 | `OVX1/OVX2/OVX3` + `VOR1` district |
| Shipping Point 62 + TPP 62 (`OIL8` / `LE-TRA`) | `OVL2`, assign ke plant |
| Customer Master (BP) | `BP` + account group ZSG1/ZSG2/ZSP1/ZSP2/ZST1/ZST2/ZTRA, number range, partner function |
| Vehicle sebagai Equipment (PM) | `IE01` + 12 field custom (enh. vehicle), RFID unik via enhancement |
| Pricing | `V/07` condition type, access sequence 3 level (§4.3), `VK11` record, tax determination |
| Shipment Cost | `VI01` + access sequence 3 level, PPN 0/1, exclude charter |
| Product Hierarchy 9-digit | `V/05`, validasi `PHI-N01` |
| MOT 100–403 | `OVRO` |
| Credit Limit + Financial Document | `FD32`, `UKM_BP` (FSCM) + findoc category C/O type 1/2 |
| Conveyor → Shipping Point | `Equipment` + assign, validasi `CNV-N01` |
| AAG, SIS, ZID | `OVK5/OVK3`, `V/08` |

**Konversi awal (LSMW / Migration Cockpit):** Customer, Pricing, Freight, Vehicle, Open SO/DO (§7.3) — dengan normalisasi typo "Jumbp" dll. + error log `ENH-N02/N03`.

**Test Tahap B:**
* `ORG-P/N/E`, `CUS-P/N/E`, `VEH-P/N/E`, `PRC-P/N/E`, `SHC-P/N/E`, … — semua P/N/E §4 harus hijau di QA via `SE16` + manual create.

---

### Tahap C — Realize: Proses Penjualan Inti (6–8 minggu)

**Config dokumen (§5 & §6, Lampiran A):**

* Tipe SO: ZOR, ZEX, ZPR, ZTS, ZFC, ZRE + Contract ZCQ; Delivery: ZLF/ZLFE/ZNL/ZNLC/ZFC/ZLR; Shipment: ZSD/ZSL/ZSTD/ZSTL; Billing: ZF2/ZF2X/ZF2P/ZIV/ZTS/ZFC + ZL2/ZG2/ZRE; PO: ZUB1/ZIC1/ZTS1 + PR ZRTS.
* Copying control (SO→DO, DO→Billing), incompletion log, text determination, output determination, partner determination.
* Pricing & tax determination, account determination (AAG customer×material → G/L).
* Credit check pada DO + GI (§5.6, temuan #8: putuskan cek di GI atau tidak) — `OVA8`.
* Split DO enhancement (ABAP, prioritas Tinggi #1) — satu klik N DO.
* Billing bertahap: job `VF06` scheduled 5 tahap (§5.7) — `SM37` + variant per sales org.
* Incoterm mandatory lokasi, TOP proposal dari master.

**Integrasi legacy (paralel):**
* Interface 1: Booking Online ↔ S/4 (Tinggi)
* Interface 2: Manajemen Shipment ↔ S/4 (Tinggi) — RFID, timbangan, SIPS/SJ, auto shipment + GI
* Interface 3: Order Online → SO blocked (Sedang)
* Interface 4: Create DO + Credit Check (Sedang)
* Semua interface idempotent + error queue (lihat `NFR-03`).

**Test Tahap C — Smoke inti:**
* `STD-P01–P05`, `STD-N01–N07`, `STD-E01–E08` (FOT/FOB/CIF/Franco + POD + 30-hari DO + tahap billing)
* `SPL-P/N/E` (split + partial credit `SPL-E01`)
* Harus lulus untuk **ketiga company** (§11).

---

### Tahap D — Realize: Proses Lanjutan & Pelengkap (5–6 minggu)

**Urutan prioritas (sesuai §10):**

1.  **STO & Batam** (§6.2) — PO ZUB1, movement 641, shipment ZSTD/ZSTL, GR, invoice Batam post-shipment.
2.  **Ekspor** (§6.3) — findoc L/C, allowed over draft, ZEX→ZLFE→ZSL→ZF2X langsung.
3.  **Project** (§6.4) — ZCQ validity + remaining qty, ZPR copy, kontainer trigger.
4.  **Intercompany** (§6.5) — ZIC1→ZNLC→ZIV→IV, plus interco Batam.
5.  **Third Party** (§6.6) — ZTS→ZRTS auto→ZTS1→MIRO→ZTS (guard `TPS-N01`).
6.  **FOC, Debit/Credit/Return/Invoice Correction** (§6.7–6.11) — ZFC, ZDR→ZL2, ZCR→ZG2, ZRE→ZLR→ZRE credit (blocked stock), ZRK→ZG2.
7.  **Shipment Cost & Settlement** (§6.16) — settlement + alokasi PO servis bulan sama.
8.  **Jatah Distributor** (§6.17) — upload bulanan (di luar SAP) → cek di SO; hanya standar+bag.
9.  **Rebate** (§6.18) — agreement → settlement → CMR blocked (bukan credit memo).
10. **Manajemen Shipment & Kontainer** (§6.19, §6.15) — RFID, tolerance SJ.
11. **Form 12 + Report 41 + Enhancement 12** (§7) — prioritas Tinggi dulu.

**Test:** `STO-*`, `EXP-*`, `PRJ-*`, `ICO-*`, `TPS-*`, `FOC-*`, `DMR/CMR/RET/ICR-*`, `SCS-*`, `JTD-*`, `REB-*`, `SHP-*`, `CTN-*`, `ONL-*`, `ENH-*`.

---

### Tahap E — Deploy: Data, Uji & Cutover (4–5 minggu)

**Data migration final:**
* Konversi 6 objek (§7.3) + master lain (district, shipping point, conveyor, MOT, tax) — rehearsal 2×, checksum vs prototipe.
* Open SO/DO migration dengan harga frozen vs re-pricing (keputusan `ENH-E02`).

**Test bertingkat (§10):**
1.  **Unit & Integration** — per scenario P/N/E di dev.
2.  **SIT cross-module** — SD↔MM (PO jasa, MIRO, mvt 641), SD↔FI-CO (billing posting, AR, FP), SD↔PM (vehicle/equipment).
3.  **UAT** — key user SG/SP/ST menjalankan smoke §10 untuk ketiga company; semua N-case tidak menghasilkan dokumen; semua E-case terdokumentasi.
4.  **Performance & Soak** — split DO massal, billing tahap jam 00.00, RFID concurrent.
5.  **Regression penomoran** — `ENH-P01/E05` + Lampiran A boundary (pertama/terakhir/terakhir+1, no overlap).

**Cutover plan:** freeze legacy order, final delta migration, go/no-go checklist §11.

---

### Tahap F — Run (Hypercare & Handover)

* Hypercare 4–8 minggu: monitor `SM13` (update), `SM58` (RFC), `SLG1` (interface), credit exposure, billing posting gagal (`ACC-N01`), audit cetak DO (`NFR-04`).
* NFR audit: `NFR-01` penomoran, `NFR-02` jurnal, `NFR-05` otorisasi, `NFR-06` job on-time, `NFR-10` duplikasi.
* Training: pakai prototipe sebagai *training sandbox* + manual per peran (§2).
* Enhancement backlog Sedang/Medium dirilis iteratif.

---

## 3. Matriks Penanganan Positive / Negative / Edge (Real)

| Jenis | Perlakuan di SAP | Bukti uji |
|---|---|---|
| **Positive** | Config + master + dokumen terbentuk, nomor di range company, jurnal FI terposting, stok bergerak (641), shipment/GR terbentuk. | Screenshot `VA03/VL03N/VF03` + `FB03` jurnal. |
| **Negative** | Dokumen **tidak tersimpan**, pesan error spesifik (via `OVA8`, incompletion, user-exit), otorisasi menolak (`DMR-N03`). Diuji dengan `SE38` unit + UAT script. | Log `SLG1`, `SM21`, pesan `V1/V2`. |
| **Edge** | Boundary `SE16` + job timing (00.00), promo `ENH-E01` 45 ton, `STD-E03` 23:59 vs 00:01, `CUS-E01` range batas, `FIN-E01` toggle. Keputusan §12 dicatat di `Decision Log` dan diimplement sebagai variant config. | E-case matrix dengan expected result explicit, bukan "TBD". |

**Prinsip:** Tidak ada N-case yang lulus sebagai P; tidak ada E-case yang dibiarkan "asumsi diam-diam" — semua asumsi [ASUMSI] di spec harus jadi config atau workshop decision.

---

## 4. Estimasi Usaha Real (kasar, untuk sizing)

| Area | Usaha |
|---|---|
| Org & master data config + konversi 6 objek | 3–4 orang × 4 minggu |
| Pricing/credit/jatah/penomoran | 2 orang × 3 minggu |
| 21 skenario bisnis + copying control | 4–5 orang × 8 minggu |
| 12 enhancement (ABAP) | 2–3 ABAP × 6–8 minggu (Split DO #1 paling berat) |
| 4 interface + middleware + RFID/timbangan | 2 integrator + 1 legacy dev × 6 minggu |
| 12 form + 41 report | 1–2 dev × 4 minggu (Tinggi dulu) |
| Testing (SIT/UAT/regression penomoran) | 2 QA + key users × 4 minggu |
| Cutover & hypercare | 4 minggu |

*Total kalender: ~6–8 bulan untuk template satu company, +1–2 bulan per rollout company tambahan. Angka ini indikatif — final tergantung keputusan S/4 vs ECC dan ketersediaan legacy API.*

---

## 5. Keputusan Parked (yang tidak dikerjakan sekarang)

* Tidak ada config SPRO.
* Tidak ada development ABAP / Integration.
* Tidak ada migration ke sistem prod.
* Prototipe adalah **gate**: real hanya dibuka setelah Decision Log §12 final dan UAT prototipe hijau.

---

## 6. Cara Mengaktifkan Kembali Plan Ini

1.  Buka `plan-prototype.md` dan pastikan semua DoD hijau.
2.  Jadwalkan workshop §12 dengan pemilik blueprint (Perdana Consulting / SGG).
3.  Buat worktree/branch baru `real` dan ikuti Tahap A→F di atas; tiap tahap buat checklist harian yang merujuk ID `STD-*`, `EXP-*`, dll.
4.  Pakai prototipe sebagai **oracle** — setiap config real harus menghasilkan nomor & jurnal yang konsisten dengan simulasi dummy.

---

*Dokumen ini sengaja ringkas di level roadmap. Detail FS/TS per enhancement dan mapping SPRO akan ditulis di Tahap A setelah Decision Log final.*
