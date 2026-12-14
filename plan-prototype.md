# Plan Prototipe — SAP SD SGG di GitHub Pages (Dummy Data)

> **Tujuan:** Mensimulasikan modul SAP SD Semen Gresik Group secara fungsional di `eca-id.github.io` (static site) dengan **dummy data** JSON, tanpa backend SAP. Fokus: alur dokumen + validasi + determinasi pricing/credit/jatah terlihat dan bisa diuji Positive / Negative / Edge case sesuai `project_spec.md`.
> **Status:** EKSEKUSI AKTIF — incremental phase 0 → 7
> **Stack yang direkomendasikan:** Vite + TypeScript + React (atau Astro) + Tailwind + shadcn, state di `localStorage`/`IndexedDB` (Dexie), data dummy di `/public/data/*.json`, build static `dist/` deploy ke `gh-pages` branch. Alternatif zero-build: vanilla JS + JSON juga sah.

---

## 0. Prinsip Desain Prototipe

| Prinsip | Keputusan |
|---|---|
| **Tidak ada backend** | Semua logika di client. Shipment interface, billing batch, dan background job disimulasikan via tombol / `setInterval` atau GitHub Actions cron yang hanya update JSON. |
| **Deterministik & auditable** | Tiap action (create SO, split DO, GI, billing) menghasilkan log + nomor dokumen sesuai `Lampiran A` (cek range per company). |
| **Traceability P/N/E** | Setiap fase wajib lulus checklist `project_spec.md` §3-§7 (ID seperti `ORG-P01`, `CUS-N01`, `STD-E01`). UI menampilkan badge lulus/gagal. |
| **Dummy data realistis tapi minimal** | 3 sales org × 1-2 distributor + ship-to, 2-3 material per division, 1 plant/shipping point per company, 1 truk RFID + 1 kapal, 1 L/C + 1 guarantee, semua kombinasi `tax customer 0/1/2/3`. |
| **Bahasa UI** | Indonesia, istilah SAP dipertahankan (SO ZOR, DO ZLF, FP, dll.). |

---

## 1. Struktur Repo & Data Dummy

```
/ (root gh-pages)
├── index.html
├── src/
│   ├── pages/          # /org, /master, /so, /do, /shipment, /billing, /reports
│   ├── components/     # DocTimeline, CreditBadge, PricingBreakdown, NumberRangeCheck
│   ├── lib/
│   │   ├── pricing.ts       # access sequence 3 level + tax A0-A3
│   │   ├── credit.ts        # exposure = AR - DP + openDO + openBillingGagal
│   │   ├── numberRange.ts   # validasi Lampiran A
│   │   ├── jatah.ts         # cek sales index distributor
│   │   └── validators.ts    # semua N01-Nxx
│   └── store/          # Zustand / Jotai persisten
├── public/data/
│   ├── org.json                    # ORG-01 s/d ORG-10
│   ├── customers.json              # ZSG1/ZSG2/ZSP1/... + ZTRA
│   ├── materials.json              # hierarchy 9 digit + AAG + tax material
│   ├── pricing.json                # condition records level 1-3 + validity
│   ├── shipmentCost.json           # level 1-3 + kode PPN 0/1
│   ├── vehicles.json               # 12 field + RFID
│   ├── creditLimits.json           # limit + financial documents
│   ├── districtMatrix.json         # allowed/forbidden sales district
│   ├── jatahIndex.json             # planning vs actual per district/ship-to/material
│   └── openDocs.json               # seed SO/DO open untuk demo
└── tests/
    └── cases.spec.ts    # 1 test per ID di spec (§3-§7)
```

**Seed minimal (contoh):**

* Customer: `100` (ZSG1 SG distributor), `100100100` ship-to toko `100` (pola XXXYYYZZZ), `400` Padang, `700` Tonasa, `1005` ZTRA (STO/interco), plus 1 customer blocked untuk `CUS-N04`.
* Material: OPC Bag `100110200`, OPC Curah `100110100`, Terak Curah `100200100` (tanpa Bag), Kantong 3ply `300300320`.
* Pricing: minimal 1 record level-1 (lengkap), 1 level-2, 1 level-3 untuk fallback `PRC-P01/P02`.
* Tax: 4 customer (tax 0,1,2,3) × 2 material (tax 0,1) untuk menguji tabel §4.3.

---

## 2. Roadmap Bertahap (7 Fase)

> Aturan: **fase N tidak boleh dimulai sebelum semua P/N/E fase N-1 hijau**. Tiap fase deliver halaman + logika + test badge.

### Fase 0 — Scaffolding & Org Structure (Minggu 1)

**Goal:** Site hidup di `https://eca-id.github.io` dengan navigasi dan data org.

**Tasks:**
1.  `vite create` / Astro init, Tailwind, routing (hash router agar gh-pages aman), deploy via `gh-pages` atau `peaceiris/actions-gh-pages`.
2.  Render **Struktur Organisasi** (§3): 3 sales org, 5 channel, 4 division, 60 sales area, 32 sales office, district (dengan duplicate name handling), shipping point 62 + TPP identik.
3.  Halaman `/org` dengan filter `ORG-P01` → `ORG-P03` dan validasi `ORG-N01` → `N03`.
4.  Komponen `NumberRangeCheck` (dipakai semua fase) — validasi nomor per company.

**Coverage P/N/E:**

| ID | Skenario | Cara uji di prototipe |
|---|---|---|
| ORG-P01–P03 | Positif | Buat SO dummy di sales area valid → badge hijau |
| ORG-N01–N03 | Negatif | Dropdown sales area: customer 2000/10/20 coba pilih 3000/10/20 → toast "ditolak: tidak di-assign" |
| ORG-E01–E05 | Edge | Search district "Sukaraja" muncul 2 kode; format 151008 ternormalisasi; shipping point multi-plant → toggle plant determination |

**Deliverable:** `/org` live, `tests/cases.spec.ts` untuk ORG-* hijau.

**Edge yang wajib dihandle:** fallback pencarian by kode bukan nama, normalisasi district CSV, `E03` shipping point → plant determination tetap 1 plant.

---

### Fase 1 — Master Data Browser & Maintain (Minggu 2-3)

**Goal:** CRUD dummy untuk 14 objek §4, dengan pola *Check (display duplikat) → Maintain*.

**Tasks:**
1.  Halaman `/master/customers`, `/master/vehicles`, `/master/pricing`, dst. — tabel + drawer form.
2.  Validasi number range per account group (`CUS-P01`–`CUS-E02`), relasi ship-to vs sold-to (`CUS-N03`), block flag (`CUS-N04`), TOR mandatory.
3.  Vehicle 12 field + RFID unik (`VEH-N02` asumsi unik), MOT guard (`VEH-N03`).
4.  Pricing engine: access sequence 3 level + tax matrix A0–A3 + validity inclusive (`PRC-E01`), overwrite bukan duplikat (`PRC-N02`).
5.  Shipment cost 3 level + PPN 0/1 + charter excluded (`SHC-E01`).
6.  Loader untuk typo "Jumbp" → "Jumbo" (`PHI-E01`), `PHI-N01` Terak Bag ditolak.

**Coverage:**

| Objek | P | N | E |
|---|---|---|---|
| Customer | CUS-P01–P04 | CUS-N01–N05 | CUS-E01–E05 |
| Vehicle | VEH-P01–P02 | VEH-N01–N03 | VEH-E01–E03 |
| Pricing | PRC-P01–P04 | PRC-N01–N03 | PRC-E01–E06 |
| Shipment Cost | SHC-P01–P02 | SHC-N01–N02 | SHC-E01–E03 |
| Hierarchy | PHI-P01 | PHI-N01–N02 | PHI-E01–E02 |
| MOT | MOT-P01 | MOT-N01 | MOT-E01–E02 |
| Credit Limit | CRL-P01–P02 | CRL-N01–N02 | CRL-E01–E04 |
| CG/PriceList | CGP-P01 | CGP-N01–N02 | CGP-E01–E02 |
| Conveyor | CNV-P01 | CNV-N01–N02 | CNV-E01–E02 |
| AAG/SIS | ACC-P01–P02 | ACC-N01 | ACC-E01–E02 |
| Financial Doc | FIN-P01–P02 | FIN-N01–N02 | FIN-E01–E02 (pillihan DOC-2 vs DOC-3 diekspos sebagai toggle) |

**UI Negative handling:** form `onSubmit` → cek duplikat → modal "Dibatalkan: duplikat" (sesuai §4 pola maintain). Toast merah untuk N-case, bukan silent.

**Deliverable:** Semua master bisa di-create/change/block dan diuji via `tests/cases.spec.ts`.

---

### Fase 2 — Pricing, Credit & Aturan Lintas Proses (Minggu 3-4)

**Goal:** Mesin determinasi pusat (§5) yang dipakai semua sales flow.

**Tasks:**
1.  `lib/pricing.ts`: fungsi `resolvePrice({priceList,soldTo,shipPoint,district,TOP,incoterm,material,date})` → fallback level 1→2→3, hitung PPN/PPh22/sumbangan pihak ke-3 = harga tebus (`PRC-P04`), pembulatan konsisten (`PRC-E05`).
2.  `lib/credit.ts`: `exposure = AR - DP + openDO + openBillingGagal`, `exposure + nilaiDO > limit → block` dengan pesan `selisih = exposure+DO-limit` (`STD-N05`), risk category `high risk, no approval`.
3.  `lib/numberRange.ts`: lookup tabel Lampiran A, cek `nomor pertama/terakhir/terakhir+1 error`, overlap detection (`ENH-P01`).
4.  Validasi lintas proses (§5.4): jatah distributor, matrix area penjualan, channel ship-to, harga & address book wajib, SO block need approval.
5.  DO lifecycle: masa berlaku 30 hari default, override per sold-to/SO, item DO expired → sisa SO (`STD-E01/E02`).
6.  Billing batch 5 tahap (§5.7) disimulasikan: tombol "Run Billing Tahap I (tgl 7 00.00)" yang memproses delivery tgl 1–6. Pengecualian Batam/ekspor langsung (§5.7).

**Coverage:** PRC-*, CRL-*, STD-E01–E08 (khusus delivery/billing), SPL-E01 (partial credit), ENH-E03 (jaminan naik/turun prospektif).

**Test harness:** storybook/playground untuk pricing: ganti TOP/incoterm/district → lihat harga berubah; slider untuk credit limit ambang.

---

### Fase 3 — Penjualan Standar FOT/FOB/CIF/Franco (Minggu 4-6) — *Inti E2E*

**Goal:** Alur `ZOR → ZLF → ZSD/ZSL → ZF2` jalan untuk SG/SP/ST, darat & laut, dengan POD.

**Flow UI (`/sales/standard`):**
```
[Create SO ZOR] → (optional Split DO) → [Create DO ZLF + Credit Check]
→ [Auto Shipment ZSD/ZSL + RFID trigger] → [POD update volume/waktu jika CIF/Franco]
→ [GI] → [Billing Tahap] → [Rekap + Faktur Pajak]
```

**Tasks:**
1.  Form SO ZOR: sold-to → ship-to filtered milik sold-to, sales office/district/group auto-determine, TOP/incoterm mandatory lokasi, delivery date auto.
2.  Split DO enhancement (§6.13): input "7 DO × 320 zak dari 2.240 zak", cek kredit per DO, partial success info ke pelanggan (`SPL-E01`).
3.  Manajemen shipment mock: panel RFID check-in, loading start/end, segel curah, tally/B-L untuk kapal. Shipment darat `ZSD 0001`, laut `ZSL 0003`.
4.  POD: update volume & waktu, billing pakai volume POD (`STD-P03` [ASUMSI]).
5.  Billing bertahap: cron button + rekap print (PDF mock) + FP.

**Coverage:**

| ID | Jenis | Detail prototipe |
|---|---|---|
| STD-P01–P05 | Positif | Create SO; DO via shipment; POD laut; billing tahap; order online → SO blocked |
| STD-N01–N07 | Negatif | Ship-to invalid; jatah over; matrix forbid; incoterm tanpa lokasi; credit over; billing sebelum GI; harga tidak ada → incompletion log |
| STD-E01–E08 | Edge | DO 31 hari expired; override DO validity; batas tahap 6 23:59 vs 7 00:01; bulan 28/29/30/31; 31 Des → 1 Jan fiskal; duplikat kanal; tolerance over/under; cetak ulang DO counter |

**Acceptance fase ini:** Satu SO standar FOT & satu CIF sampai billing lulus untuk **ketiga company** (SP/SG/ST).

---

### Fase 4 — STO, Ekspor, Project, Intercompany (Minggu 6-8)

**Goal:** 4 skenario dokumen berbeda tipe PO & shipment.

| Skenario | Dokumen | Halaman | P/N/E kunci |
|---|---|---|---|
| **STO** (§6.2) | PO ZUB1 → DO ZNL (641) → ZSTD/ZSTL → GR | `/sales/sto` | STO-P01–P03, N01–N04, E01–E04 (GR qty < GI susut, lead time in-transit) |
| **STO Batam** | Sama + invoice+FP setelah shipment complete (tidak bertahap) | — | STO-P03, N04 |
| **Ekspor** (§6.3) | Findoc L/C + ZEX → ZLFE → ZSL → ZF2X langsung | `/sales/export` | EXP-P01–P03, N01–N04, E01–E06 (over draft %, limit kumulatif, kurs) |
| **Project** (§6.4) | Contract ZCQ → ZPR → ZLF → billing ZF2P | `/sales/project` | PRJ-P01–P02, N01–N03, E01–E03 (volume & validity, kontainer) |
| **Intercompany** (§6.5) | PO ZIC1 → ZNLC → 641 → ZSTD/ZSTL → ZIV → GR → IV | `/sales/interco` | ICO-P01–P02, N01–N02, E01–E03 (Batam exception) |

**Tasks:**
1.  Financial Document form untuk ekspor: issuing bank, nilai L/C, allowed over draft %, TOP; bandingkan L/C vs SO (warning/error).
2.  Contract ZCQ: field validity, sisa qty berkurang per SO, harga kontrak locked.
3.  STO: movement type 641 mock (stok asal −, tujuan +), in-transit badge untuk laut berminggu-minggu.
4.  Number range terpisah per company diuji di tiap create (Lampiran A).

**Negative yang wajib terlihat:** STO antar company ditolak; L/C expired ditolak; SO project melebihi sisa qty ditolak; interco ZTRA selain ZTRA ditolak.

---

### Fase 5 — Third Party, FOC, Memo, Return, Invoice Correction (Minggu 8-10)

| Skenario | Dokumen | P/N/E kunci |
|---|---|---|
| **Third Party** (§6.6) | ZTS → PR ZRTS otomatis → ZTS1 → MIRO → ZTS billing (hanya setelah MIRO) | TPS-P01–P02, N01–N03, E01–E03 (sinkron qty, cancel propagation) |
| **Free of Charge** (§6.7) | ZFC + usage indicator; referensi retur | FOC-P01–P02, N01–N03, E01–E03 (billing 0 tetap ada) |
| **Debit Memo** (§6.8) | ZDR (ref invoice) → ZL2 | DMR-P01–P02, N01–N03, E01–E03 |
| **Credit Memo** (§6.9) | ZCR (ref billing, tanpa schedule line) → ZG2 | CMR-P01–P02, N01–N02, E01–E03 |
| **Return** (§6.10) | ZRE → ZLR → ZRE credit + blocked stock | RET-P01–P03, N01–N03, E01–E03 (curah tidak fisik) |
| **Invoice Correction** (§6.11) | ZRK → ZG2 langsung (tidak bertahap) | ICR-P01, N01–N02, E01–E03 (FP retur) |

**Tasks:**
1.  Simulasi PR otomatis saat ZTS disimpan (nomor `8200000000–8299999999`).
2.  Guard `Billing sebelum MIRO → ditolak` (TPS-N01) — tombol billing disabled dengan tooltip.
3.  Status flow untuk DMR/CMR/ICR: `blocked → rejected / approved → ZL2/ZG2` + audit trail.
4.  Return: stok blocked badge, aksi "scrap / jadikan available".

---

### Fase 6 — Shipment Cost, Jatah, Rebate, Manajemen Shipment Legacy (Minggu 10-11)

| Area | P/N/E |
|---|---|
| **Shipment Cost & Settlement** (§6.16) | SCS-P01–P02, N01–N03, E01–E03 (trigger harian T-2, alokasi PO servis bulan sama) |
| **Jatah Distributor** (§6.17) | JTD-P01, N01–N02, E01–E04 (hanya standar+bag, curah tidak dicek) |
| **Rebate** (§6.18) | REB-P01, N01–N02, E01–E03 (CMR diblok, bukan credit memo) |
| **Manajemen Shipment** (§6.19) | SHP-P01–P02, N01–N03, E01–E05 (RFID, tolerance SJ, retry idempotent) |
| **Kontainer** (§6.15) | CTN-P01–P02, N01–N02, E01–E02 (Equipment master status) |
| **Order Online** (§6.14) | ONL-P01, N01–N03, E01–E03 (idempotent retry, harga SAP vs legacy) |

**Mock interface panel** di `/shipment`: list truck RFID, matching (cek index ekspeditur + credit), interface #1 create DO, timbang kosong → SIPS, muat → timbang isi → toleransi bag → SJ, seal curah, interface #2 shipment+GI+GR.

---

### Fase 7 — Form, Report, Konversi, Enhancement & Polish (Minggu 11-12)

**Form (12) §7.1:** Print preview untuk Invoice, FP & Lampiran, Debit/Credit Memo, SIPS, SJ, Timbang, Rincian Tagihan/Klaim, PPL — priority Tinggi dulu. Di prototipe: template HTML → Print/PDF (window.print).

**Report (41) §7.2:** Halaman `/reports` dengan filter sales org / shipping point / sold-to / district — semua report Sedang, buat sebagai tabel + export CSV. Contoh wajib: `Daftar DO Outstanding`, `Daftar Credit Limit`, `Realisasi per Conveyor`, `Kinerja Ekspeditur`.

**Konversi (6) §7.3:** Halaman `/convert` — upload CSV → validasi → error log (ENH-N02/N03) + normalisasi typo.

**Interface status (4) §7.4:** Dashboard "Interface Health" — booking online, shipment, order online, create DO+credit — dengan retry & idempotency badge (`NFR-03`).

**Enhancement (12) §7.5:** Checklist khusus:
* ENH-02 nomor per company, ENH-05 SO expired job, ENH-07 VMS ship-to check, ENH-08/09 sales index, ENH-10 index ekspeditur, ENH-11 timbangan, ENH-12 RFID.

**Polish NFR (§8):**
* NFR-01 penomoran tidak overlap, NFR-02 posting jurnal vs exposure, NFR-04 audit cetak DO, NFR-05 otorisasi per peran (toggle role di header), NFR-06 job tepat waktu, NFR-08 tarif pajak konfigurabel.

**Coverage E2E akhir:** Jalankan **Test Plan §10** urutan smoke: Standar FOT → CIF (POD) → STO → Ekspor L/C → Project → Interco → Third Party → FOC → Memo → Return → Invoice Correction untuk **ketiga company**.

---

## 3. Strategi Penanganan Positive / Negative / Edge

### Positive (P)
* Happy path selalu punya tombol utama warna primer, data seed valid, dan badge hijau "LULUS".
* Tiap create menampilkan nomor dokumen di range company yang benar (cek Lampiran A).

### Negative (N)
* **Tidak pernah menyimpan dokumen.** Form tetap di modal dengan pesan error spesifik (mapping ke `CUS-Nxx` dll.), toast merah, dan log di `console + UI audit`.
* Guard di level `validators.ts` — unit test memastikan N-case me-throw, bukan silent fail.
* Contoh: `STD-N05` credit over → DO tidak terbentuk, pesan `credit limit over Rp X = exposure+DO-limit`.

### Edge (E)
* Boundary test dieksekusi via playground: input nilai tepat di batas (100/399 untuk ZSG1, qty = sisa jatah, trailer 45 ton, DO 31 hari, delivery 6 23:59 vs 7 00:01).
* Keputusan ambigu (§12) diekspos sebagai **toggle asumsi** di `/settings` (mis. FIN-E01: pakai DOC-2 `000001-999999` vs DOC-3 `0001-9999`; MOT 45 ton masuk 106 atau 107; tarif PPN hardcode vs tabel).
* Setiap E-case punya dokumentasi "Keputusan prototipe: …" link ke §12.

---

## 4. Definisi Selesai (DoD) per Fase

* [ ] Semua ID P/N/E fase tersebut punya test case di `tests/cases.spec.ts` dan hijau di CI.
* [ ] Uji manual untuk **3 company (SP/SG/ST)** lulus.
* [ ] Tidak ada N-case yang menghasilkan dokumen.
* [ ] Nomor dokumen selalu di interval company.
* [ ] Halaman ter-deploy di `eca-id.github.io/<phase>` dan bisa didemo tanpa login.

---

## 5. Deployment ke GitHub Pages

```bash
npm run build        # vite build → dist/
npm run preview      # cek hash router
npx gh-pages -d dist # atau via GitHub Actions: peaceiris/actions-gh-pages@v3
```

* `vite.config.ts`: `base: "/"` (user site) atau `"/<repo>/"` jika project site.
* Actions cron (opsional) untuk simulasi billing tahap & SO expired job: `.github/workflows/cron.yml` → update `public/data/openDocs.json` jam 00.00 WIB.

---

## 6. Risiko Prototipe & Mitigasi

| Risiko | Mitigasi |
|---|---|
| Data dummy tidak realistis → pricing/credit tidak terasa | Seed dari tabel asli §4 + §5, plus 1-2 record per access level |
| Terlalu banyak form/report → scope creep | Prioritas Tinggi dulu (Invoice, FP, SIPS, SJ); report Medium dibuat bertahap |
| Ambiguitas §12 (range terbalik ZEX, findoc) | Toggle asumsi + catatan di UI, tidak dibiarkan implisit |
| GitHub Pages static → tidak bisa simulasi retry/interface persis | Mock queue di IndexedDB + badge "retry idempotent" (ONL-E01, SHP-E02) |

---

## 7. Next Step Setelah Prototipe Selesai

* UAT internal pakai checklist §10–§11 (ketiga company, semua P/N/E terdokumentasi).
* Kumpulkan pertanyaan §12 untuk dijawab sebelum masuk **Plan Real (SAP)**.
* Prototype menjadi **referensi UAT & training** — bukan throwaway; screen & nomor dokumen dipakai untuk validasi blueprint real.

---

*File ini adalah plan eksekusi prototipe. Untuk implementasi SAP sungguhan, lihat `plan-real.md` (ditunda).*
