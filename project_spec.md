# Project Spec — SAP Sales & Distribution (SD) Semen Gresik Group (SGG)

> Spesifikasi ini disusun dari tiga dokumen Business Blueprint (Buku 3, Perdana Consulting, 2009) di folder Drive "ECA":
>
> | Kode | File | Isi | Versi / Tanggal |
> |---|---|---|---|
> | **DOC-1** | PBB SD Struktur Data.doc (3.1 Struktur Organisasi) | Sales org, channel, division, sales area, office, district, group, shipping point, transportation planning point (29 hal.) | 1.0 – 10 Agu 2009 |
> | **DOC-2** | PBB SD Master Data.doc (3.2 Master Data) | 14 objek master data (customer, vehicle, pricing, shipment cost, dst.) (53 hal.) | 1.0 – 10 Agu 2009 |
> | **DOC-3** | PBB SD Business process.doc (3.3 Proses Bisnis) | 21 skenario proses bisnis + daftar Form/Report/Konversi/Interface/Enhancement (110 hal.) | 1.0 – 20 Agu 2009 |
>
> Referensi `[DOC-n §x.y]` menunjuk bagian dokumen sumber. Hal yang **tidak tertulis** di blueprint ditandai **[ASUMSI]** atau dikumpulkan di Bagian 12 (Temuan & pertanyaan terbuka). Gambar flowchart di dokumen sumber berupa gambar, sehingga isinya tidak ikut terbaca; alur di spec ini diambil dari teks narasi.

---

## 1. Ringkasan

**Tujuan.** Mengimplementasikan modul SAP SD untuk tiga perusahaan Semen Gresik Group — Semen Gresik (SG), Semen Padang (SP), Semen Tonasa (ST) — termasuk integrasi dengan aplikasi turunan (legacy) untuk order online, booking online, dan manajemen shipment (RFID, timbangan, surat jalan). Blueprint ini menjadi dasar desain teknis, kustomisasi, dan testing [DOC-3 Tujuan].

**Karakter bisnis.** Penjualan semen (curah, bag, jumbo), terak/klinker, dan kantong lewat distributor, proyek, ekspor, dan antar-perusahaan; pengiriman darat (truk, kereta) dan laut (kapal); penagihan bertahap (5 tahap per bulan); kontrol kredit ketat saat pembuatan DO.

**Cakupan modul SD:**

| Area | Isi |
|---|---|
| Struktur organisasi | 3 sales org, 5 distribution channel, 4 division, sales area, 32 sales office, ratusan sales district, 3 sales group, 62 shipping point (= 62 transportation planning point) |
| Master data | Customer, Vehicle, Pricing, Shipment Cost, Product Hierarchy, Mode of Transport, Credit Limit, Customer Group, Price List, Conveyor, Product Allocation, Account Assignment Group, SIS, Financial Document |
| Proses bisnis | Penjualan Standar (FOT/FOB/CIF-CNF/Franco), STO (+Batam), Ekspor, Project, Intercompany, Third Party, Free of Charge, Debit Memo, Credit Memo, Return, Invoice Correction, Faktur Pajak & Invoice, Split DO, Order Online, Manajemen Kontainer, Credit Limit Check, Shipment Cost & Settlement, Jatah Distributor, Rebate, Manajemen Shipment |
| Pelengkap | 12 form, 41 report, 6 konversi, 4 interface, 12 enhancement |

**Di luar cakupan SD (dirujuk ke modul lain):** biaya bongkar muat & PO jasa (MM), Invoice Verification/MIRO & pembayaran vendor (MM/FI-CO), pembukuan AR/jurnal (FI-CO), master vehicle & kontainer (Equipment di PM), kalkulasi jatah distributor (di luar SAP), seluruh proses legacy (order online, matching, timbang).

---

## 2. Aktor & Peran

| Peran | Tanggung jawab (dari blueprint) |
|---|---|
| Customer / Distributor / Pelanggan | Mengajukan order (manual: telepon, email, faks, SMS; atau online), menerima barang, invoice, faktur pajak |
| Admin Sales | Create SO/Contract, Debit/Credit Memo Request, SO Return, Invoice Correction Request; informasi reject ke customer |
| Admin Finance | Billing, tanda tangan rekap billing tahapan, dasar faktur pajak |
| Accounting | Approve/reject request, buat Debit/Credit Memo & Credit Memo Return, rekap billing bulanan (laporan pajak, AR, laporan penjualan) |
| Purchasing / Pengadaan | PO Intercompany/Third Party/Service, Post Invoice Receipt (MIRO) |
| Distribusi (Seksi Ops Gudang) | PO STO, monitor kontainer, update status kontainer, shipment cost |
| Master Data Administrator (per objek) | Check (display) lalu Maintain (create/change/block) |
| Pejabat berwenang | Release SO blocked, block release kredit |
| Aplikasi turunan (legacy) | Order online, booking online, manajemen shipment, cetak DO/SIPS/Surat Jalan |

---

## 3. Struktur Organisasi [DOC-1]

### 3.1 Requirement

| ID | Requirement |
|---|---|
| ORG-01 | Sales Organization: **2000** Semen Gresik, **3000** Semen Padang, **4000** Semen Tonasa. Setiap sales org dipetakan ke **satu** company code [§3.1.1]. |
| ORG-02 | Distribution Channel: **10** Distributor, **20** Stock Transfer, **30** Export, **40** Inter Company Sales, **50** Direct Selling (mis. sales project) [§3.1.2]. |
| ORG-03 | Division: **10** Semen Curah, **20** Semen Bag, **30** Terak, **90** Lainnya (kantong) [§3.1.3]. |
| ORG-04 | Sales Area = Sales Org × Channel × Division. Semua 3 sales org memiliki 5 channel × 4 division yang sama (60 kombinasi) [§3.1.4]. |
| ORG-05 | Customer dan material **harus** di-assign ke sales area; customer hanya dapat bertransaksi di sales area yang di-assign [§3.1.4]. |
| ORG-06 | Sales Office 1010–1041 mewakili 32 provinsi (Aceh … Papua) [§3.1.5]. |
| ORG-07 | Sales District: kode 6 digit (prefix 2–3 digit per provinsi/wilayah + nomor urut), mencakup kecamatan/kabupaten/kota madya [§3.1.6]. Dipakai juga di access sequence harga & jatah distributor. |
| ORG-08 | Sales Group: **100** Gresik, **200** Padang, **300** Tonasa [§3.1.7]. |
| ORG-09 | Shipping Point (62 entri) dibedakan per alat transportasi, kondisi pengiriman, peralatan loading; satu shipping point dapat di-assign ke >1 plant. Prefix 24xx = SG, 34xx/36xx/38xx = SP, 44xx/46xx/48xx = ST [§3.1.8]. Kategori: Pabrik (2401, 2403, 3401, 4401), GP = Gudang Penyangga (26xx, 36xx, 46xx), UP = Unit Packing/pelabuhan (24xx, 34xx, 44xx), Pelabuhan/Transhipment (2402, 2404, 3802, 4802). |
| ORG-10 | Transportation Planning Point (62 entri) berisi kode yang sama dengan Shipping Point dan bertanggung jawab pada planning shipment [§3.1.9]. |

### 3.2 Kasus uji — Struktur Organisasi

| ID | Jenis | Skenario | Hasil yang diharapkan |
|---|---|---|---|
| ORG-P01 | Positif | Customer ZSG1 di sales area 2000/10/20 membuat SO bag | SO tersimpan, sales area terisi benar |
| ORG-P02 | Positif | Customer Padang di sales area 3000/30/10 membuat SO ekspor curah | Diterima |
| ORG-P03 | Positif | SO dengan sales office provinsi sesuai ship-to | Sales office, district, group otomatis ter-determine |
| ORG-N01 | Negatif | Customer di sales area 2000/10/20 mencoba SO di 3000/10/20 | Ditolak: customer tidak di-assign ke sales area tersebut |
| ORG-N02 | Negatif | SO dengan division di luar 10/20/30/90 | Ditolak/ tidak dapat dipilih |
| ORG-N03 | Negatif | Sales org tanpa company code | Konfigurasi tidak valid, dokumen tidak dapat diposting ke FI |
| ORG-E01 | Edge | Kode district terduplikasi secara nama (mis. "Sukaraja" 223002 dan 225003; "Banjarmasin" sebagai Kab. 301001) | Pemilihan berdasarkan **kode**, bukan nama; pencarian menampilkan keduanya |
| ORG-E02 | Edge | Entri district dengan format kacau di dokumen (151008 "Kab. Batanghari" terpisah baris) | Konversi data menormalkan ke satu record 151008 |
| ORG-E03 | Edge | Shipping point yang sama di-assign ke >1 plant | Plant determination tetap menghasilkan satu plant per delivery |
| ORG-E04 | Edge | Distribution channel 20 (STO) dengan division 90 (kantong) | Diizinkan jika master material relevan; tidak ada blokir implisit |
| ORG-E05 | Edge | Nama district dengan huruf besar/kecil berbeda ("MUARA TAWEH" 301014 vs "MUARA TEWEH" 311016) | Dua district berbeda (provinsi berbeda); tidak digabung |

---

## 4. Master Data [DOC-2]

**Pola umum semua master data (Maintain):** (1) *Check/Display* — administrator mencari duplikat (nomor, nama, kode); jika sudah ada, **pembuatan dibatalkan dan user diberi tahu**. (2) *Maintain* — *Create* (sesuai konvensi kode) atau *Change* (berdasarkan kode objek, atas permintaan form user). Untuk pricing, shipment cost: "Create" berarti overwrite condition record yang sudah ada, bukan duplikat.

### 4.1 Customer Master (§3.2.1)

**Struktur data:** General data, Company code data (akuntansi: reconciliation account, payment terms), Sales area data. Field sales area: Sales District, Sales Office, Sales Group, Customer Group, Currency, Price List, Shipping Condition, Delivering Plant, Relevant for POD, Under/Over-delivery Tolerance, Invoicing Dates, Incoterms, Terms of Payment, Credit Control Area, Account Assignment Group, Taxes, Rebate.

**Account group & penomoran:**

| Account Group | Nama | Number Range | Assignment |
|---|---|---|---|
| ZSG1 | SG Distributor (sold-to) | 100–399 | Internal |
| ZSG2 | SG Ship to Party | 100000000–399999999 | Eksternal |
| ZSP1 | SP Distributor | 400–699 | Internal |
| ZSP2 | SP Ship to Party | 400000000–699999999 | Eksternal |
| ZST1 | ST Distributor | 700–999 | Internal |
| ZST2 | ST Ship to Party | 700000000–999999999 | Eksternal |
| ZTRA | SGG Stock Transfer & InterCompany | 1000–9999 | Eksternal |

**Konvensi ship-to:** SG & ST: `XXX`(sold-to) `YYY`(ship-to langganan tetap) `ZZZ`(ship-to toko) → 9 digit. SP: `XXX`(sold-to) `YYY`(sales district) `ZZZ`(kosong). Sistem harus mengecek bahwa ship-to yang diinput **milik** sold-to-nya (untuk saluran distribusi).

**Partner function:** Sold-to, Ship-to, Payer, Bill-to. Jika semua fungsi dipegang satu pihak → satu master (sold-to). Jika berbeda → beberapa master terhubung; sold-to sebagai pemesan, ship-to sebagai alamat delivery.

**Perubahan yang didukung:** ubah isi data; **block** customer agar tidak dapat bertransaksi.

| ID | Jenis | Skenario | Hasil yang diharapkan |
|---|---|---|---|
| CUS-P01 | Positif | Buat distributor baru SG, nomor 150, group ZSG1 | Tersimpan, nomor dalam range 100–399 |
| CUS-P02 | Positif | Buat ship-to toko SG `150-012-034` (150012034) | Tersimpan; relasi ke sold-to 150 valid |
| CUS-P03 | Positif | Ubah payment terms Z030 → Z045 | Berlaku untuk SO berikutnya; SO lama tidak berubah |
| CUS-P04 | Positif | Customer ZTRA 1005 untuk plant penerima STO/interco | Dapat dipakai di PO intercompany |
| CUS-N01 | Negatif | Buat customer yang namanya/nomornya sudah ada | Proses create dibatalkan, user diberi tahu duplikat |
| CUS-N02 | Negatif | Nomor ZSP1 = 350 (di range SG) | Ditolak: di luar number range account group |
| CUS-N03 | Negatif | Ship-to `150-…` dipasangkan ke sold-to 160 | Cek ship-to vs sold-to gagal |
| CUS-N04 | Negatif | SO untuk customer yang di-block | Ditolak |
| CUS-N05 | Negatif | Create tanpa field wajib per account group | Error field wajib |
| CUS-E01 | Edge | Nomor persis batas range (100, 399, 400, 999, 1000, 9999) | Diterima; 99, 1000 di ZSG1, 10000 ditolak |
| CUS-E02 | Edge | Customer di dua company/sales org (SG & SP) | Master general sama, sales area data terpisah |
| CUS-E03 | Edge | Ship-to SP dengan ZZZ kosong dan district tidak ada di tabel | Ditolak atau district wajib valid [ASUMSI] |
| CUS-E04 | Edge | Customer di-block setelah SO open dibuat | SO open tidak bisa dilanjutkan ke DO; perlakuan pasti dikonfirmasi |
| CUS-E05 | Edge | Under/Over-delivery tolerance 0% & 100% | Perilaku GI tetap sesuai tolerance |

### 4.2 Vehicle Master (§3.2.2)

Disimpan sebagai **Equipment master di modul PM** (termasuk kontainer milik sendiri). Mobil/kereta/kapal milik ekspeditur. **12 field:** Vehicle ID, Vehicle Type, Mode of Transport, Trayek, Capacity, Nama Ekspeditur, RFID Number, Nama Supir, Warna Plat Nomor, Status Kepemilikan, Nomor STNK, Nomor Rangka Mesin. Konversi: Plat No, Jenis Alat Angkut, Ekspeditur, Area/Trayek, STNK, Nama Sopir, No SIM [DOC-3 §3.3.21.3].

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| VEH-P01 | Positif | Create truk Tronton Panjang (MOT 304) dengan RFID unik | Tersimpan |
| VEH-P02 | Positif | Ganti nama supir | Tersimpan; shipment baru memakai nama baru |
| VEH-N01 | Negatif | Vehicle dengan Vehicle ID/plat yang sama | Dibatalkan, duplikat |
| VEH-N02 | Negatif | RFID Number sudah terpakai kendaraan lain | Ditolak [ASUMSI: RFID unik] |
| VEH-N03 | Negatif | Mode of Transport tidak ada di tabel MOT | Ditolak |
| VEH-E01 | Edge | Kapal (tanpa RFID/STNK) | Field khusus truk boleh kosong [ASUMSI] |
| VEH-E02 | Edge | Plat nomor berganti, ID tetap | Riwayat shipment tetap terkait ID |
| VEH-E03 | Edge | Kapasitas melebihi kapasitas tipe MOT (mis. 50 ton di MOT 301 = 8 ton) | Peringatan/ditolak [ASUMSI] |

### 4.3 Sales Pricing (§3.2.3)

**Struktur harga jual (urut):** Product Harga → Discount → Biaya Tambahan → **Harga Jual** → PPN 10% → PPh 22 0,25% → Sumbangan Pihak Ke-3 → **Harga Tebus Distributor**. Sumbangan pihak ke-3 = dana yang dibayar produsen tetapi dibebankan ke konsumen untuk kas pemerintah daerah.

**Access sequence harga (dari paling spesifik):**
1. Price List / Sold-to / Ship Point (Plant) / Sales District / TOP / Incoterm / Material
2. Ship Point (Plant) / Sales District / TOP / Incoterm / Material
3. Ship Point (Plant) / Sales District / Incoterm / Material

**Pajak:** tax determination = kombinasi *Tax Customer* (0 tanpa pajak, 1 PPN, 2 PPh22, 3 PPN+PPh22) × *Tax Material* (0 tanpa pajak, 1 full tax). Berlaku 01.01.1990–31.12.9999.

| Tax Cust | Tax Mat | PPN (%) / kode | PPh22 (%) / kode |
|---|---|---|---|
| 0 | 0 | 0 / A0 | 0 / A0 |
| 1 | 0 | 0 / A0 | 0 / A0 |
| 2 | 0 | 0 / A0 | 0 / A0 |
| 3 | 0 | 0 / A0 | 0 / A0 |
| 0 | 1 | 0 / A0 | 0 / A0 |
| **1** | **1** | **10 / A1** | 0 / A0 |
| 2 | 1 | 0 / A0 | **0,25 / A2** |
| **3** | **1** | **10 / A3** | **0,25 / A3** |

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| PRC-P01 | Positif | SO dengan condition record kombinasi lengkap level-1 | Harga dari level-1 |
| PRC-P02 | Positif | Tidak ada record level-1, ada level-2 | Fallback ke level-2 |
| PRC-P03 | Positif | Customer tax=3, material tax=1 | PPN 10% (A3) + PPh22 0,25% |
| PRC-P04 | Positif | Harga tebus distributor dihitung | = harga jual + PPN + PPh22 + sumbangan pihak ke-3 (urutan sesuai struktur) |
| PRC-N01 | Negatif | Tidak ada condition record di ketiga level | SO tidak lengkap (incompletion log) / pesan harga tidak ditemukan |
| PRC-N02 | Negatif | Buat condition record dengan key yang sama tanpa display-check | Ditolak/overwrite hanya jika disengaja |
| PRC-N03 | Negatif | Harga negatif atau 0 | Ditolak/peringatan [ASUMSI] |
| PRC-E01 | Edge | Transaksi tepat pada Valid-from / Valid-to record | Termasuk dalam validity (inklusif) |
| PRC-E02 | Edge | Dua record valid overlap tanggal | Record paling spesifik/terbaru yang dipakai; konfirmasi aturan |
| PRC-E03 | Edge | Tarif PPN berubah di masa depan | Tarif **tidak** di-hardcode; ubah lewat tabel kode pajak (lihat §12) |
| PRC-E04 | Edge | Customer tax=2 & material tax=1 | PPN 0, PPh22 0,25 (kode A2) |
| PRC-E05 | Edge | Pembulatan PPN/PPh22 pada nilai kecil dan besar | Konsisten dengan faktur pajak (rupiah, tanpa selisih antara invoice dan FP) |
| PRC-E06 | Edge | Price list beda (Project vs Retail) untuk material sama | Harga mengikuti price list customer |

### 4.4 Shipment Cost (§3.2.4)

| MOT | Komponen biaya | Satuan |
|---|---|---|
| Laut | Freight (per ton), Freight Kapal Charter (per hari; **tidak masuk shipment**), OPP (per ton), OPT (per ton), Asuransi (per ton), Surveyor (per ton), Keagenan (value), PPN (%) | |
| Darat | Ongkos Angkut (per ton), PPN (%) | |

Access sequence biaya: (1) Service Agent / Shipping Point / Ship-to / Vehicle Type / Spec P. Indicator / Material; (2) tanpa Service Agent; (3) Shipping Point / Ship-to / Vehicle Type / Material. Tax: Tax Country Dep / Tax Destination / PPN (atau Serv. Provider Agent). Kode PPN: **1 = 10%**, **0 = 0%**. Biaya lain di FICO, ongkos bongkar muat di MM.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| SHC-P01 | Positif | Shipment darat dengan record ongkos angkut level-1 | Biaya terhitung per ton × qty + PPN |
| SHC-P02 | Positif | Shipment laut dengan semua komponen | Total = jumlah komponen + PPN |
| SHC-N01 | Negatif | Tidak ada record untuk kombinasi ekspeditur/vehicle | Shipment cost tidak dapat dibuat |
| SHC-N02 | Negatif | Kode PPN selain 0/1 | Ditolak |
| SHC-E01 | Edge | Freight kapal charter per hari | Tidak dimasukkan ke dokumen shipment (hanya di luar shipment) |
| SHC-E02 | Edge | Ship-to dengan tax destination 0% (mis. area bebas pajak) | PPN 0 |
| SHC-E03 | Edge | Qty 0,001 ton / sangat besar | Pembulatan konsisten |

### 4.5 Product Hierarchy (§3.2.5)

3 level: Group Product (100 Semen, 200 Terak, 300 Non Core) → Type Product (110 OPC, 120 PPC, 130 PCC, 140 SMC, 150 OWC, 160 Type II, 170 Type V, 180 WC, 190 SBC; 200 Terak; 300 Kantong) → Type Kemasan (100 Curah, 200 Bag, 250 Jumbo; untuk kantong: 300 5 Ply, 310 4 Ply, 320 3 Ply, 330 2 Ply, 340 Laminasi, 350 PP Woven). Kode = gabungan 9 digit (mis. 100110200 = OPC Bag). Terak hanya Curah (100) & Jumbo (250), tanpa Bag.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| PHI-P01 | Positif | Material OPC Bag diberi hierarchy 100110200 | Dipakai pricing & laporan |
| PHI-N01 | Negatif | Hierarchy 200200200 (Terak Bag) | Tidak ada di tabel → ditolak |
| PHI-N02 | Negatif | Buat duplikat 100110100 | Dibatalkan (duplikat) |
| PHI-E01 | Edge | Typo di dokumen: "Type II Jumbp" | Deskripsi dikoreksi menjadi "Jumbo" saat konversi |
| PHI-E02 | Edge | Hierarchy level 1/2 dipakai langsung di material | Hanya level 3 yang boleh di material [ASUMSI] |

### 4.6 Mode of Transport (§3.2.6)

Empat kelompok: **Truk Loosing** (100 general; 101 Truck ¾ 8 t; 102 Engkel 16 t; 103 Tronton Pendek 25 t; 104 Tronton Panjang 30 t; 105 Gandeng 40 t; 106 Trailer Pendek <45 t; 107 Trailer Panjang >45 t), **Kereta Api** (201 Gerbong Bag, 202 Wagon Curah), **Truk Darat** (300 general; 301–307 sama seperti di atas; 308 Truck Capsul; 309 Dump Truck), **Kapal** (401 Voyage Charter Bag, 402 Voyage Charter Curah, 403 Time Charter).

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| MOT-P01 | Positif | Vehicle memakai MOT 303 | Tersimpan |
| MOT-N01 | Negatif | MOT 999 | Ditolak |
| MOT-E01 | Edge | Trailer tepat 45 ton (batas "<45" vs ">45") | Tidak ada MOT yang tepat 45 t → aturan batas harus dikonfirmasi (§12) |
| MOT-E02 | Edge | MOT 403 Time Charter + freight per hari | Tidak masuk shipment cost |

### 4.7 Credit Limit (§3.2.7)

Fungsi: cek kredit multi-kriteria/titik waktu, notifikasi otomatis kondisi kritis, monitoring alokasi. Maintain: Check (transaksi *Customer Credit Limit Change*) → Maintain Credit Limit → Maintain **Financial Document for Guarantee** → **Update Credit Limit dari Guarantee & Validity** (enhancement: jaminan berupa deposito, sertifikat tanah, Askrindo, dll. dengan nama, nilai, validitas; menambah limit; juga saat nilai/validity berubah).

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| CRL-P01 | Positif | Set limit Rp 5 M untuk distributor | Tersimpan |
| CRL-P02 | Positif | Input jaminan deposito Rp 1 M valid 6 bulan | Limit naik Rp 1 M selama valid |
| CRL-N01 | Negatif | Jaminan tanpa nilai/validity | Ditolak |
| CRL-N02 | Negatif | Change limit untuk customer tidak ada | Error |
| CRL-E01 | Edge | Jaminan kedaluwarsa tengah bulan | Limit kembali turun (job/penyesuaian otomatis) |
| CRL-E02 | Edge | Nilai jaminan diubah ketika DO sudah dibuat | Limit baru berlaku untuk DO berikutnya; DO lama tidak diblok balik |
| CRL-E03 | Edge | Beberapa jaminan sekaligus, sebagian expired | Hanya yang valid dijumlahkan |
| CRL-E04 | Edge | Limit diturunkan di bawah exposure saat ini | Tersimpan; DO baru diblok sampai exposure turun |

### 4.8 Customer Group (§3.2.8) & Price List (§3.2.9)

**Customer Group:** 01 Distributor, 02 Export, 03 Inter Company, 04 Direct Selling, 05 Pabrikan, 06 Sosial, 90 Internal.
**Price List:** 1 Project, 2 Retail, 3 Sumbangan/Plant Use, 4 Harga Khusus, 5 Pabrikan. Pricing access sequence memakai price list untuk mencari harga.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| CGP-P01 | Positif | Customer group 01 + price list 2 | Harga retail berlaku |
| CGP-N01 | Negatif | Customer group 07 | Ditolak |
| CGP-N02 | Negatif | Customer tanpa price list pada sales area yang memerlukannya | SO incomplete / harga tidak ditemukan |
| CGP-E01 | Edge | Pindah customer dari Retail ke Project di tengah kontrak | Dokumen baru ikut price list baru; dokumen berjalan tidak berubah [ASUMSI] |
| CGP-E02 | Edge | Customer group 90 Internal untuk plant use di sales org lain | Diizinkan untuk STO/interco sesuai channel |

### 4.9 Conveyor / Loading Point (§3.2.10)

Conveyor = *loading point*, di-assign ke shipping point. Jenis: Conveyor Bag, Fluxo Filling (Curah), Line Jumbo Bag, Loader Crane Bag/Curah, Conveyor Semen Putih. Contoh: 2401 Pabrik Gresik → 11 conveyor; 2403 Pabrik Tuban → 28; 3401 Pabrik Indarung → 41 (11 bag/jumbo + 30 curah); 4401 Pabrik Tonasa → 21; dst. untuk UP/pelabuhan.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| CNV-P01 | Positif | Pilih conveyor Bag 3 di 2401 saat matching | Tersimpan di shipment |
| CNV-N01 | Negatif | Conveyor Curah dipakai untuk material bag | Ditolak [ASUMSI] |
| CNV-N02 | Negatif | Conveyor kode 99 di shipping point 2401 | Tidak ada → ditolak |
| CNV-E01 | Edge | Kode conveyor sama di shipping point berbeda (mis. "1") | Unik per kombinasi shipping point + kode |
| CNV-E02 | Edge | Conveyor di-nonaktifkan saat truk antre | Tidak bisa dipilih untuk matching baru; yang sudah ter-match diproses |

### 4.10 Product Allocation, Account Assignment Group, SIS (§3.2.11–§3.2.13)

- **Product Allocation:** kode **ZID** (Index Distributor) untuk LIS.
- **AAG Customer:** 01 Domestic Third Party Revenues, 02 Domestic Affco Revenues, 03 Export Third Party Revenues, 04 Export Affco Revenues.
- **AAG Material:** 01 Semen, 02 Terak, 03 Product lain. Kombinasi AAG customer × AAG material → mapping ke **G/L Account** revenue/pengurangan penjualan.
- **SIS:** Material Statistic Group 1 & Customer Statistic Group 1 = "Relevant for Statistic" (LIS).

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| ACC-P01 | Positif | Billing domestik semen (AAG 01 × 01) | Jurnal ke G/L revenue domestik |
| ACC-P02 | Positif | Billing ekspor terak (03 × 02) | Jurnal ke G/L revenue ekspor |
| ACC-N01 | Negatif | Kombinasi AAG tanpa G/L Account | Billing gagal posting FI → masuk "open billing gagal posting" (dihitung di credit exposure) |
| ACC-E01 | Edge | Customer tanpa statistic group | Transaksi tidak masuk LIS; tidak memblok proses |
| ACC-E02 | Edge | Kantong (AAG material 03) ke customer ekspor | Mapping G/L harus ada; uji eksplisit |

### 4.11 Financial Document (§3.2.14)

Bagian dari Foreign Trade; menyimpan data L/C sebagai master dan meng-assign ke dokumen SD. Dapat dipakai untuk **jaminan non-L/C** (sertifikat tanah, deposito, Askrindo). **Category:** C = Irrevocable Confirmed, O = Others. **Type:** 1 = Letter of Credit, 2 = Guarantee. **Number range:** keduanya 000001–999999.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| FIN-P01 | Positif | Buat findoc type 1 (L/C) dengan issuing bank, nomor, nilai, TOP | Nomor otomatis |
| FIN-P02 | Positif | Buat findoc type 2 (Guarantee) | Tersimpan; dapat dipakai update credit limit |
| FIN-N01 | Negatif | Findoc tanpa sold-to/nomor L/C | Ditolak |
| FIN-N02 | Negatif | Category selain C/O | Ditolak |
| FIN-E01 | Edge | Konflik dengan DOC-3 (type "C", range 0001–9999) vs DOC-2 (type 1/2, 000001–999999) | Harus diputuskan satu (lihat §12) |
| FIN-E02 | Edge | Nilai L/C sama persis dengan nilai SO | Diterima |

---

## 5. Aturan Lintas Proses (berlaku untuk banyak skenario)

### 5.1 Struktur dokumen
Setiap dokumen sales/delivery/billing terdiri dari **Header** (customer, tanggal, TOP, incoterm, currency, exchange rate, pricing) dan **Item** (material, qty, harga, plant, storage location, tolerance). **Text** header: Form Header, Header Note 1, Header Note 2, Pelabuhan Bongkar (DO juga Transport Information); text item: Material Sales Text, Item Text (DO juga Packing Note) [DOC-3 §3.3.1].

### 5.2 Otomatisasi saat proses SO
Pricing & tax, delivery date, shipping point, partner determination (Sold-to/Ship-to/Bill-to/Payer), account determination GL, incompletion log, output, text, incoterm, payment terms.

### 5.3 Payment Terms & Incoterm
| Payment Term | Arti |
|---|---|
| 0001 | Tunai |
| Z007 / Z030 / Z037 / Z045 / Z060 / Z075 | Jatuh tempo 7/30/37/45/60/75 hari |
| ZD01 | 7 hari net (1 hari disc 1%) |
| ZD02 | 15 hari net (<7 hari disc 1%) |
| ZD03 | 15 hari net (1 hari disc 1%) |
| ZD04 | 20 hari net (1 hari disc 1%) |
| ZD05 | 30 hari net (7 hari disc 1,5%) |
| ZD06 | 45 hari net (7 hari disc 1,5%) |
| ZD07 | 60 hari net (7 hari disc 1,5%) |

Incoterm: **FOT, FOB, FRC (Franco), CIF, CNF** — lokasi **mandatory**. Sistem mem-propose TOP & incoterm dari customer master.

### 5.4 Pengecekan saat SO dibuat
(a) Index jatah distributor (retail/standar, proyek, harga khusus), (b) pembatasan area penjualan (tabel matrix sales district), (c) saluran distribusi ship-to, (d) harga & address book (wajib), (e) SO Block oleh pejabat berwenang. SO dari order online lahir dengan status **block need approval**.

### 5.5 Delivery Order (DO)
- Dibuat setelah SO oleh admin sales; atau otomatis oleh manajemen shipment (interface create DO + cek kredit); atau dalam jumlah banyak lewat **Split DO**.
- **Masa berlaku DO default 30 hari**; jika habis, item DO **dihapus** sehingga timbul **sisa SO** yang bisa dibuat DO baru. Dapat diubah per sold-to dan/atau nomor SO.
- DO tidak dapat dicetak jika credit limit terlampaui. Setiap output DO memuat jumlah cetak di SAP; DO online dicetak dari aplikasi turunan, jangan dicetak ganda.
- Perpindahan kepemilikan terjadi pada **Post Goods Issue**.

### 5.6 Credit Limit Check [DOC-3 §3.3.16]
- **Credit exposure** = Receivables (AR) − Special liabilities (DP) + Sales value (open DO + open billing yang gagal posting ke FI).
- **Open SO tidak dihitung**; cek dilakukan saat **pembuatan DO** (dan pada shipment complete/GI).
- Cek: `credit exposure + nilai DO > credit limit` → DO tidak terbentuk; pesan "credit limit over sekian rupiah" = `exposure + nilai DO − limit`. Juga terblok bila ada AR melewati batas hari tertentu.
- Risk category: minimal **high risk, no approval** → DO tidak dibuat saat over.
- Credit limit % terpakai = exposure / limit. Billing meng-update credit limit customer secara otomatis [§3.3.12].

### 5.7 Billing Bertahap
| Tahap | Periode transaksi | Invoicing |
|---|---|---|
| I | tgl 1–6 | tgl 7 jam 00.00 |
| II | tgl 7–12 | tgl 13 jam 00.00 |
| III | tgl 13–18 | tgl 19 jam 00.00 |
| IV | tgl 19–24 | tgl 25 jam 00.00 |
| V | tgl 25–akhir bulan | tgl 1 jam 00.00 bulan berikutnya |

Output: invoice cetak **tanpa tanda tangan** ke customer; **rekap tahapan** dicetak & ditandatangani Admin Finance (soft copy otomatis terkirim) sebagai dasar **Faktur Pajak**; **rekap bulanan** dicetak oleh Admin Finance & Accounting sebagai dasar laporan pajak, pencatatan AR, laporan penjualan di Balance Sheet.
**Pengecualian (tidak bertahap):** Ekspor (langsung sesuai tanggal pengiriman), Intercompany ke **Batam**, STO Batam (cetak invoice & FP setelah shipment complete), Invoice Correction.

### 5.8 Penomoran dokumen
Tabel lengkap di **Lampiran A**. Prinsip: satu **tipe dokumen** untuk seluruh sales area; **interval number range dipecah per perusahaan** (SP/SG/ST) sehingga nomor billing/FP/SO/DO/shipment/shipment cost tidak bertabrakan antar company (enhancement #2).

### 5.9 Proses shipment otomatis
Shipment dibuat otomatis oleh SAP ketika *manajemen shipment* (legacy) men-trigger dengan data: nomor DO; tanggal & jam check-in (RFID/proximity); loading start/end; info segel (semen curah); vehicle type (nomor mobil/nama kapal); untuk laut: nama kapal, B/L, SIB, draft survey, tally, pelabuhan tujuan. Hasil: nomor shipment unik. Shipment darat: **ZSD (0001)**; laut: **ZSL (0003)**.

---

## 6. Proses Bisnis [DOC-3]

Format tiap skenario: **Aturan inti** → **Test case (P/N/E)**. Aturan umum yang sudah dijelaskan di Bagian 5 tidak diulang.

### 6.1 Penjualan Standar (§3.3.1) — FOT, FOB, CIF-CNF, Franco

| Incoterm | Syarat penyerahan | Pembeda |
|---|---|---|
| FOT | Sampai di atas truk | Shipment darat; cek-in RFID/proximity |
| FOB | Sampai di atas kapal | Data trigger tanpa RFID: cek-in, loading start/end, vehicle type |
| CIF-CNF | Sampai gudang distributor via kapal; insurance dan/atau freight ditanggung pengirim | Data kapal (B/L, SIB, draft survey, tally); **update shipment (volume & waktu) lewat POD** berdasarkan berita acara terima barang |
| Franco | Sampai gudang distributor via darat | Seperti FOT + POD |

Alur: Create SO (manual: telepon/email/faks/SMS, atau online) → [Split DO] → manajemen shipment (create DO + cek kredit) → Auto create shipment → POD (CIF/CNF/Franco) → Billing bertahap → rekap & faktur pajak → GI mengubah kepemilikan.
Dokumen: SO **ZOR**, DO **ZLF**, shipment **ZSD/ZSL**, shipment cost **ZCD/ZCL**, billing **ZF2**.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| STD-P01 | Positif | Admin sales buat SO ZOR FOT 100 ton OPC bag, ship-to valid, harga ada | SO tersimpan, nomor di range company |
| STD-P02 | Positif | DO dibuat via manajemen shipment, kredit cukup | DO terbentuk; shipment otomatis; GI → stok berkurang |
| STD-P03 | Positif | CIF kapal: update volume & waktu lewat POD | Shipment ter-update; billing memakai volume POD [ASUMSI] |
| STD-P04 | Positif | Tahap billing I pada tgl 7 00.00 untuk delivery tgl 1–6 | Billing terbentuk; rekap tahapan ditandatangani |
| STD-P05 | Positif | Order online disetujui → SO | SO tercipta status block need approval |
| STD-N01 | Negatif | SO tanpa ship-to / ship-to bukan milik sold-to | Ditolak |
| STD-N02 | Negatif | SO untuk customer melewati index jatah distributor | Ditolak/ diblok sesuai pengecekan |
| STD-N03 | Negatif | SO untuk sales district yang dilarang matrix area | Ditolak |
| STD-N04 | Negatif | Incoterm tanpa lokasi | Ditolak (lokasi mandatory) |
| STD-N05 | Negatif | DO saat credit exposure + DO > limit | DO tidak terbentuk, pesan selisih rupiah |
| STD-N06 | Negatif | Billing untuk DO yang belum GI | Tidak muncul di billing due list |
| STD-N07 | Negatif | Harga tidak ditemukan | SO incomplete, tidak bisa delivery |
| STD-E01 | Edge | DO berusia 31 hari | Item DO dihapus → muncul sisa SO; DO baru bisa dibuat |
| STD-E02 | Edge | Masa berlaku DO diubah khusus sold-to/SO tertentu | Mengikuti pengaturan khusus, bukan default 30 hari |
| STD-E03 | Edge | Delivery tgl 6 pukul 23.59 vs 7 00.01 | Masuk Tahap I vs Tahap II |
| STD-E04 | Edge | Bulan 28/29/30/31 hari (Tahap V) | Tahap V mencakup sampai akhir bulan; invoicing tgl 1 bulan berikutnya |
| STD-E05 | Edge | Delivery tgl 31 Des → invoicing 1 Jan | Periode fiskal pencatatan penjualan/pajak ditentukan sesuai posting date [ASUMSI] |
| STD-E06 | Edge | Order masuk dari dua kanal sekaligus (manual + online) untuk PO yang sama | Tidak ada SO ganda otomatis; cek duplikat [ASUMSI] |
| STD-E07 | Edge | Over/under-delivery dalam toleransi pada GI | GI diperbolehkan; billing sesuai qty GI |
| STD-E08 | Edge | Cetak ulang DO | Output mencatat jumlah cetak di SAP |

### 6.2 Stock Transfer Order (STO) & STO Batam (§3.3.2, §3.3.2.1)

STO = perpindahan stok antar gudang **dalam satu company**. Alur: Create PO STO (**ZUB1**) oleh distribusi (Seksi Ops Gudang) → [Split DO] → DO **ZNL** (interface create DO + cek kredit) → GI (**movement type 641**; mengurangi stok & nilai plant asal; menghasilkan material document + accounting document) → Auto shipment (**ZSTD** darat, **ZSTL** laut) → Goods Receipt (referensi nomor shipment; menambah stok & nilai plant penerima). Biaya bongkar muat/gudang → PO jasa (MM); ongkos angkut → shipment cost.
**Khusus Batam:** wajib invoice + Faktur Pajak untuk setiap penjualan maupun STO; dicetak oleh program enhancement setelah shipment complete (tidak ikut billing bertahap); nomor mengikuti number range invoice/FP.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| STO-P01 | Positif | PO ZUB1 SG Gresik → UP Banjarmasin (SG) | PO tersimpan |
| STO-P02 | Positif | GI 641 lalu GR di penerima | Stok asal −, stok tujuan +; kedua dokumen terbentuk |
| STO-P03 | Positif | STO ke Batam, shipment complete → cetak invoice & FP | Invoice + FP tercetak dengan nomor range |
| STO-N01 | Negatif | PO STO antar company berbeda (SG→SP) | Ditolak: seharusnya intercompany |
| STO-N02 | Negatif | GR sebelum GI/shipment | Ditolak |
| STO-N03 | Negatif | GI melebihi stok tersedia di plant asal | Ditolak / stok negatif diblok [ASUMSI] |
| STO-N04 | Negatif | Cetak invoice Batam sebelum shipment complete | Ditolak |
| STO-E01 | Edge | GR qty < qty GI (susut) | Selisih diproses; kebijakan susut dikonfirmasi |
| STO-E02 | Edge | Split DO dari satu PO ke beberapa DO | DO dibuat sesuai kapasitas muat |
| STO-E03 | Edge | STO laut: lead time antara GI & GR berminggu-minggu | Stok in-transit terlihat; tidak double count |
| STO-E04 | Edge | Plant pengirim = plant penerima | Ditolak |

### 6.3 Penjualan Ekspor (§3.3.3)

Pembayaran: transfer (TT) atau **L/C**. Alur: Create **Financial Document** (sold-to, ship-to, issuing bank, nomor, jenis, nilai L/C/TT, TOP; **allowed over draft %** untuk selisih volume muat) → SO **ZEX** (findoc di header) → sistem membandingkan data & nilai L/C vs SO → DO **ZLFE** → shipment (**ZSL 0003**) → Billing **ZF2X** langsung sesuai tanggal kirim; hardcopy invoice ke customer/issuing bank sesuai syarat pencairan L/C.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| EXP-P01 | Positif | L/C 1 juta USD, SO 900 ribu | SO tersimpan |
| EXP-P02 | Positif | SO dalam allowed over draft (mis. 5%) | Diterima |
| EXP-P03 | Positif | Billing ekspor pada tanggal kirim, bukan tahap | Billing langsung |
| EXP-N01 | Negatif | SO melebihi nilai L/C | Warning/error sesuai konfigurasi |
| EXP-N02 | Negatif | Data SO tidak cocok dengan findoc (produk/ship-to/bank) | Warning/error |
| EXP-N03 | Negatif | L/C kedaluwarsa | SO ditolak [ASUMSI] |
| EXP-N04 | Negatif | Billing sebelum GI | Tidak bisa |
| EXP-E01 | Edge | Nilai SO persis = limit L/C | Diterima |
| EXP-E02 | Edge | Nilai SO limit + over draft persis | Diterima; +0,01 ditolak/warning |
| EXP-E03 | Edge | Beberapa SO memakai satu L/C hingga limit habis | Sisa limit berkurang kumulatif |
| EXP-E04 | Edge | Pembayaran TT tanpa L/C | Findoc type/category O boleh, atau tanpa findoc [ASUMSI] |
| EXP-E05 | Edge | Currency asing dan exchange rate saat billing berbeda dari SO | Nilai dikonversi pada kurs billing; selisih kurs ke FI |
| EXP-E06 | Edge | Range ZEX Padang/Gresik terbalik dibanding order standar | Lihat §12 |

### 6.4 Penjualan Project (§3.3.4)

Kontrak berisi harga, batas volume, masa berlaku, kebutuhan kontainer. Alur: Create **Contract ZCQ** (sold-to, ship-to, produk, qty, harga, validity date, kebutuhan container) → SO **ZPR** merujuk kontrak (data disalin) → shipment → Billing bertahap **ZF2P**. Channel 50 (Direct Selling) + price list Project.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| PRJ-P01 | Positif | Contract 10.000 ton harga tetap 6 bulan; SO 500 ton | Data disalin; sisa kontrak 9.500 |
| PRJ-P02 | Positif | Beberapa SO sampai kontrak habis | Setiap SO mengurangi sisa |
| PRJ-N01 | Negatif | SO melebihi sisa qty kontrak | Ditolak/ warning |
| PRJ-N02 | Negatif | SO setelah validity berakhir | Ditolak |
| PRJ-N03 | Negatif | SO dengan harga di luar kontrak | Memakai harga kontrak, tidak bisa override tanpa wewenang |
| PRJ-E01 | Edge | SO tepat pada tanggal akhir kontrak | Diterima |
| PRJ-E02 | Edge | Kontrak dengan kebutuhan kontainer | Memicu manajemen kontainer (§6.15) |
| PRJ-E03 | Edge | Perubahan harga kontrak di tengah masa | Berlaku hanya untuk SO berikutnya |

### 6.5 Penjualan Intercompany (§3.3.5)

Antar company SGG (SP/SG/ST), darat atau laut. Alur: **PO Intercompany ZIC1** oleh requestor (vendor = pengirim, plant tujuan) → [Split DO] → DO **ZNLC** → GI (641) → shipment **ZSTD/ZSTL** → Billing **ZIV** (bertahap, **kecuali ke Batam**) → Goods Receipt → Invoice Verification (FI-CO).

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| ICO-P01 | Positif | SP menjual 1.000 ton ke ST; PO ZIC1 → … → GR | Seluruh alur selesai; stok & nilai pindah |
| ICO-P02 | Positif | Billing ZIV tahap | Invoice antar perusahaan tercipta |
| ICO-N01 | Negatif | Intercompany dengan customer account group selain ZTRA | Ditolak |
| ICO-N02 | Negatif | GR tanpa billing/DO | Ditolak |
| ICO-E01 | Edge | Intercompany ke Batam | Billing tidak bertahap |
| ICO-E02 | Edge | Selisih qty GI vs GR | Kebijakan selisih ke Invoice Verification |
| ICO-E03 | Edge | Intercompany ekspor kembali | Di luar cakupan [ASUMSI] |

### 6.6 Penjualan Third Party (§3.3.6)

Alur: SO **ZTS** → **PR otomatis** saat SO disimpan (nomor PR terlihat di schedule line; tipe **ZRTS**, range 8200000000–8299999999) → Purchasing buat PO **ZTS1** ke vendor (data dari PR) → vendor kirim langsung ke customer + dokumen delivery → vendor tagih (**MIRO** oleh Purchasing) → setelah barang diterima customer **dan** MIRO posted, Sales Admin terbitkan **billing ZTS** bertahap.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| TPS-P01 | Positif | SO ZTS disimpan | PR otomatis terbentuk |
| TPS-P02 | Positif | PO dari PR, MIRO, billing | Alur selesai; margin = billing − MIRO |
| TPS-N01 | Negatif | Billing sebelum MIRO | Tidak diperbolehkan |
| TPS-N02 | Negatif | PO tanpa referensi PR | Menyalahi alur; ditolak [ASUMSI] |
| TPS-N03 | Negatif | Vendor tidak ada | PO gagal |
| TPS-E01 | Edge | SO diubah qty setelah PR/PO dibuat | Perubahan harus tersinkron ke PR/PO |
| TPS-E02 | Edge | Vendor kirim sebagian | Billing parsial sesuai qty diterima |
| TPS-E03 | Edge | SO dibatalkan setelah PO dibuat | PR/PO harus dibatalkan manual/otomatis [ASUMSI] |

### 6.7 Penjualan Free of Charge (§3.3.7)

Untuk **donasi, sampel, pemakaian sendiri**, atau **penggantian material rusak** hasil retur. Analisa FOC oleh unit terkait dulu; SO **ZFC** dibuat setelah persetujuan. Header memuat **usage indicator** (sumbangan/sampel/pakai sendiri). Jika penggantian retur: nomor SO retur menjadi referensi dan data disalin. DO **ZFC**, billing **ZFC** (bertahap).

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| FOC-P01 | Positif | SO FOC donasi dengan persetujuan | Diterima, usage indicator = sumbangan |
| FOC-P02 | Positif | FOC penggantian barang rusak ber-referensi SO retur | Data disalin dari retur |
| FOC-N01 | Negatif | SO FOC tanpa persetujuan analisa | Tidak boleh dibuat [kontrol prosedural] |
| FOC-N02 | Negatif | Usage indicator kosong | Incomplete |
| FOC-N03 | Negatif | FOC referensi retur yang tidak ada | Ditolak |
| FOC-E01 | Edge | Penggantian dengan qty > qty retur | Ditolak/warning |
| FOC-E02 | Edge | Split DO FOC | Boleh |
| FOC-E03 | Edge | Billing FOC bernilai 0 (tidak ada revenue) | Dokumen tetap tercipta untuk stok/jurnal biaya |

### 6.8 Debit Memo (§3.3.8)

Untuk **kekurangan harga** (volume tetap): kelebihan pengiriman, salah invoice, dll. Alur: Admin Sales mengirim informasi debit memo + nomor invoice ke customer → customer verifikasi → **Debit Memo Request (ZDR)** (ref. invoice; data disalin; assign sales area/office/group) → **Reject** (jika Accounting menolak; admin sales informasikan customer) atau **Check & Create Debit Memo (ZL2)** oleh Accounting (ref. DMR) → **posting ke accounting otomatis** (menambah tagihan).

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| DMR-P01 | Positif | DMR ref. invoice, Accounting approve → ZL2 | Tagihan bertambah, AR naik |
| DMR-P02 | Positif | DMR di-reject | DMR berstatus rejected; tidak ada ZL2 |
| DMR-N01 | Negatif | DMR tanpa referensi invoice | Ditolak |
| DMR-N02 | Negatif | ZL2 dibuat tanpa DMR | Ditolak |
| DMR-N03 | Negatif | Dibuat oleh user bukan Accounting | Otorisasi menolak |
| DMR-E01 | Edge | Beberapa DMR atas satu invoice | Total tidak boleh melebihi batas wajar [ASUMSI] |
| DMR-E02 | Edge | DMR atas invoice periode lalu / periode FI sudah closed | Posting ke periode terbuka |
| DMR-E03 | Edge | Customer tidak setuju sesudah DMR dibuat | Reject sebelum ZL2 |

### 6.9 Credit Memo (§3.3.9)

Untuk komplain harga atau material diterima rusak. Alur: customer minta + nomor invoice → Admin Sales verifikasi → **Credit Memo Request (ZCR)** (ref. billing; header: customer, shipping point, currency, kurs; item: qty, harga, plant, sloc; **tanpa schedule line**) → persetujuan Accounting → **Reject** atau **Check & Create Credit Memo** (billing **ZG2**) → posting ke accounting otomatis (mengurangi tagihan).

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| CMR-P01 | Positif | CMR sesuai nilai klaim disetujui → ZG2 | AR berkurang |
| CMR-P02 | Positif | CMR di-reject | Tidak ada ZG2 |
| CMR-N01 | Negatif | CMR tanpa nomor billing referensi | Ditolak |
| CMR-N02 | Negatif | Nilai kredit > nilai invoice asal | Ditolak/ warning |
| CMR-E01 | Edge | Beberapa CMR parsial atas satu invoice | Total kumulatif ≤ nilai invoice |
| CMR-E02 | Edge | Credit memo untuk invoice yang sudah dibayar | Menjadi kredit di AR (dikompensasi) |
| CMR-E03 | Edge | Credit memo untuk transaksi valuta asing | Mengikuti kurs dokumen asal [ASUMSI] |

### 6.10 Return (§3.3.10)

Return = klaim pengembalian material **setelah billing**. Material kembali masuk ke **stok blocked** (tidak mempengaruhi stok available) untuk kemudian di-scrap atau dijadikan available. Alur: SO Return **ZRE** (ref. invoice) → DO Return **ZLR** → **Credit Memo Return** (billing ZRE, ref. DO Return; oleh Accounting) → posting ke accounting. Tanpa penggantian → credit memo mengoreksi nilai penjualan. Dengan penggantian: barang keliru → credit memo return + stok bertambah; barang rusak → **SO Free of Charge**.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| RET-P01 | Positif | Return tanpa penggantian | CM Return → AR turun; stok blocked + |
| RET-P02 | Positif | Return barang rusak + penggantian FOC | SO FOC dibuat dari referensi retur |
| RET-P03 | Positif | Stok blocked dipindah ke scrap/available | Stok available bertambah hanya setelah release |
| RET-N01 | Negatif | Retur tanpa invoice | Ditolak |
| RET-N02 | Negatif | Qty retur > qty invoice | Ditolak |
| RET-N03 | Negatif | CM Return sebelum DO Return | Ditolak |
| RET-E01 | Edge | Retur parsial dua kali atas satu invoice | Akumulasi ≤ qty invoice |
| RET-E02 | Edge | Retur dari ship-to yang berbeda dengan invoice | Ditolak / konfirmasi |
| RET-E03 | Edge | Semen curah retur (tidak dapat dikembalikan fisik) | Diproses sebagai credit memo/ FOC; kebijakan dikonfirmasi |

### 6.11 Invoice Correction (§3.3.11)

Mengubah nilai penjualan dengan **credit memo menghapus nilai invoice lalu debit memo dengan nilai baru**. Dimulai dari permintaan customer atau langsung oleh Admin Sales. Dokumen: SO Invoice Correction Request **ZRK** → reject atau Check & Create (billing **ZG2**) → posting otomatis. **Tidak mengikuti billing tahapan.**

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| ICR-P01 | Positif | Harga salah → koreksi disetujui | Invoice lama dikredit, baru ditagihkan |
| ICR-N01 | Negatif | Koreksi tanpa referensi billing | Ditolak |
| ICR-N02 | Negatif | Koreksi ditolak Accounting | Reject; tidak ada billing |
| ICR-E01 | Edge | Koreksi atas invoice yang sudah terbit faktur pajak | Faktur pajak pengganti/retur harus ditangani [ASUMSI] |
| ICR-E02 | Edge | Koreksi dilakukan 2× pada invoice sama | Referensi ke dokumen terbaru; tidak double kredit |
| ICR-E03 | Edge | Koreksi lintas tahap billing | Tetap langsung, bukan bertahap |

### 6.12 Faktur Pajak & Invoice (§3.3.12)

Create Billing (Admin Finance/keuangan; ref. delivery yang sudah GI) → Update FI (jurnal) & credit limit otomatis → Print Faktur Pajak (nama pembeli, alamat, NPWP, nama barang, harga jual, pajak) → Print Invoice (distributor, alamat, no invoice, tanggal, barang, harga, pajak). Keduanya dikirim bersama ke customer.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| INV-P01 | Positif | Billing via billing due list (filter sales org, shipping point, sold-to, billing date, type) | Billing terbentuk, FI ter-update, limit ter-update |
| INV-P02 | Positif | Cetak FP & invoice | Data lengkap (NPWP, pajak) |
| INV-N01 | Negatif | Customer tanpa NPWP | FP tidak dapat dicetak/peringatan |
| INV-N02 | Negatif | Billing gagal posting FI | Tetap terhitung di sales value credit exposure sampai diperbaiki |
| INV-E01 | Edge | Nomor billing/FP antar-company harus berbeda | Ranges per company (enhancement #2) |
| INV-E02 | Edge | Cetak ulang invoice/FP | Tercatat sebagai copy; nomor tidak berubah |
| INV-E03 | Edge | Selisih pembulatan invoice vs FP | Nol |

### 6.13 Split Delivery Order (§3.3.13)

Satu SO/PO → banyak DO sekaligus (enhancement, karena standar SAP R/3 membuat DO satu per satu). Input: nomor SO atau DO (dengan matchcode/search help), jumlah DO, qty per DO → check & validasi → DO terbentuk langsung + **cek kredit**. Contoh: SO 2.240 zak → 7 DO × 320 zak. DO tidak terbentuk bila over limit atau ada AR lewat hari; sebagian DO bisa terbentuk (ada **open SO**) dan **harus diinformasikan ke pelanggan**. Setelah itu → manajemen shipment → shipment otomatis (termasuk GR for production order (PP) & shipment complete (GI-SD)) → billing bertahap.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| SPL-P01 | Positif | SO 2.240 zak → 7 × 320 | 7 DO, total 2.240 |
| SPL-P02 | Positif | Split dari PO STO | DO STO terbentuk |
| SPL-N01 | Negatif | Total qty split > sisa SO | Ditolak |
| SPL-N02 | Negatif | Jumlah DO 0 atau qty 0 | Ditolak |
| SPL-N03 | Negatif | Customer over limit sejak DO pertama | Tidak ada DO terbentuk; pesan jelas |
| SPL-E01 | Edge | Kredit cukup untuk 4 dari 7 DO | 4 DO terbentuk, 3 tidak; open SO tersisa; informasi ke pelanggan |
| SPL-E02 | Edge | 2240 ÷ 7 tidak bulat (mis. 2.241) | Sisa unit masuk DO terakhir atau ditolak [ASUMSI] |
| SPL-E03 | Edge | Dua user menjalankan split pada SO sama bersamaan | Lock; tidak double |
| SPL-E04 | Edge | DO sudah dicetak di legacy lalu dicetak lagi di SAP | Tercatat jumlah cetak; peringatan |
| SPL-E05 | Edge | Split ulang pada SO yang sebagian DO-nya sudah GI | Hanya sisa open qty |

### 6.14 Order Online (§3.3.14)

Validasi & approval di aplikasi turunan (skema indeks distributor atau pejabat). Interface ke SAP → SO otomatis **status block need approval**. Data minimal: sold-to, ship-to, material, qty, satuan. **Harga diambil SAP**; cek harga di legacy = SAP. Matching nilai PO distributor vs credit limit, pembayaran, kompensasi dilakukan di legacy. SO dilaporkan balik ke legacy.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| ONL-P01 | Positif | Order disetujui → interface | SO tercipta (blocked), nomor dikirim balik |
| ONL-N01 | Negatif | Master data (ship-to/material) tidak valid | Interface error; legacy menerima pesan |
| ONL-N02 | Negatif | Harga legacy ≠ harga SAP | Order ditolak/ditandai |
| ONL-N03 | Negatif | Interface down | Antrian/retry; tanpa SO ganda |
| ONL-E01 | Edge | Retry berulang pada order yang sama | Idempotent: satu SO |
| ONL-E02 | Edge | Order saat proses billing tahapan berjalan | Tidak saling blok |
| ONL-E03 | Edge | Approval kedaluwarsa | SO tetap blocked |

### 6.15 Manajemen Kontainer (§3.3.15)

Untuk sales project dengan peminjaman kontainer/silo mini. Alur: Sales Project (admin sales) → bagian distribusi alokasi & monitor → minta Pengadaan membuat **PO Service** → update **status kontainer di Equipment Master** (dalam peminjaman, valid-to mengacu sales project; maintain saat peminjaman, setelah selesai, dan saat dipinjamkan ke pelanggan lain).

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| CTN-P01 | Positif | Kontainer dipinjam untuk project | Status = dipinjam; valid-to = akhir project |
| CTN-P02 | Positif | Project selesai | Status = available |
| CTN-N01 | Negatif | Kontainer dipinjamkan ke dua project bersamaan | Ditolak |
| CTN-N02 | Negatif | Peminjaman tanpa PO Service | Pengingat/ditolak [ASUMSI] |
| CTN-E01 | Edge | Project diperpanjang | Valid-to ikut diubah |
| CTN-E02 | Edge | Kontainer terlambat dikembalikan melewati valid-to | Status tetap dipinjam; ada alert |

### 6.16 Shipment Cost & Settlement (§3.3.17)

Trigger harian (mis. hari ini hitung shipment 2 hari lalu): list shipment per **ekspeditur** → **Create Shipment Cost** per nomor shipment → **Settle** setelah pengecekan → saat transfer settlement sistem **otomatis mengalokasikan PO servis/jasa** yang validity-nya dalam bulan yang sama. Enhancement: hanya **Item Category** sesuai ekspeditur yang tampil di shipment cost calculation.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| SCS-P01 | Positif | Hitung batch shipment ekspeditur X | Cost per shipment terbentuk |
| SCS-P02 | Positif | Settlement dengan PO servis valid bulan sama | PO ter-alokasi, settlement sukses |
| SCS-N01 | Negatif | Settlement tanpa pengecekan | Ditolak |
| SCS-N02 | Negatif | Tidak ada PO servis valid | Settlement gagal |
| SCS-N03 | Negatif | Shipment belum complete | Tidak masuk daftar |
| SCS-E01 | Edge | Shipment lintas bulan (kirim tgl 31, settlement tgl 2) | PO servis dicari pada bulan yang tepat |
| SCS-E02 | Edge | Item category tidak sesuai ekspeditur | Tidak muncul |
| SCS-E03 | Edge | Settlement diulang | Tidak double posting |

### 6.17 Jatah Distributor (§3.3.18)

Kalkulasi bulanan **di luar SAP**, hasilnya diinput ke SAP tiap bulan; SAP merekam **actual** dari penjualan. Membatasi besar order per **sales district × ship-to × material**. Hanya untuk **penjualan standar** dan **semen bag**. Enhancement: Sales Index Distributor (planning & actual) per area/distributor; **cek index saat SO**.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| JTD-P01 | Positif | SO dalam sisa jatah | Diterima; actual bertambah |
| JTD-N01 | Negatif | SO melebihi jatah | Ditolak/ diblok |
| JTD-N02 | Negatif | Jatah bulan ini belum diupload | Perilaku (blok semua/ bebas) dikonfirmasi |
| JTD-E01 | Edge | SO tepat sama dengan sisa jatah | Diterima; sisa 0 |
| JTD-E02 | Edge | SO dibatalkan/ retur | Actual dikoreksi kembali |
| JTD-E03 | Edge | SO curah/proyek/ekspor | Tidak dicek (hanya standar+bag) |
| JTD-E04 | Edge | SO di pergantian bulan (tgl 31 vs 1) | Memakai periode jatah sesuai tanggal SO |

### 6.18 Rebate Agreement (§3.3.19)

Rebate customer/volume: diskon setelah pelanggan mencapai volume/nilai tertentu pada produk & periode tertentu. Alur: Create Rebate Agreement → billing relevan otomatis ditandai → **Settlement** akhir periode (sistem hitung rebate) → **Credit Memo Request** sebesar rebate yang **diblok** untuk diproses lebih lanjut dengan credit memo. **Credit memo tidak dipakai untuk pemberian rebate** (alasan perpajakan); nilai rebate menjadi dasar discount/bonus lain.

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| REB-P01 | Positif | Target volume tercapai | Rebate dihitung; CMR diblok |
| REB-N01 | Negatif | Target tidak tercapai | Rebate 0 |
| REB-N02 | Negatif | Customer tanpa flag Rebate di master | Tidak ikut |
| REB-E01 | Edge | Volume tepat sama dengan target | Rebate berlaku |
| REB-E02 | Edge | Retur/credit memo setelah settlement | Rebate perlu dikoreksi [ASUMSI] |
| REB-E03 | Edge | Agreement berlaku lintas periode | Settlement per periode |

### 6.19 Manajemen Shipment (§3.3.20) — legacy ↔ SAP

Urutan: check-in truk (**RFID**) → **order matching** (jenis transportasi, **index ekspeditur**, **credit limit**) → interface #1: **create DO + cek kredit** di SAP (nomor DO dikembalikan) → timbang kosong (cetak **SIPS**) → muat (truk, kereta, kapal) → timbang isi → untuk **curah**: penyegelan; untuk **bag**: netto vs toleransi — **jika melebihi toleransi, Surat Jalan tidak bisa dicetak** → **Shipment Complete** → interface #2 ke SAP (shipment + GI + GR PP).

| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| SHP-P01 | Positif | Truk RFID terbaca, matching sukses, DO terbentuk, timbang OK | Surat Jalan tercetak; shipment di SAP |
| SHP-P02 | Positif | Semen curah: segel tercatat | Info segel masuk shipment |
| SHP-N01 | Negatif | RFID tidak terdaftar | Truk tidak masuk |
| SHP-N02 | Negatif | Credit over saat matching | DO tidak terbentuk; truk tidak ter-match |
| SHP-N03 | Negatif | Netto bag > toleransi | SJ tidak tercetak |
| SHP-E01 | Edge | Netto tepat sama dengan batas toleransi | Dapat dicetak |
| SHP-E02 | Edge | Interface #2 gagal setelah muat | Retry; tidak ada double GI |
| SHP-E03 | Edge | Truk batal setelah timbang kosong | SIPS/Surat Jalan (Cancel) tercatat |
| SHP-E04 | Edge | Proximity tag menggantikan RFID | Tetap diterima (data sumber: RFID, proximity atau lainnya) |
| SHP-E05 | Edge | Koneksi putus saat shipment complete | Data tertahan, tidak hilang |

---

## 7. Form, Report, Konversi, Interface, Enhancement [DOC-3 §3.3.21]

### 7.1 Form (12)
| # | Form | Aplikasi | Prioritas |
|---|---|---|---|
| 1 | List SO–DO (DO dalam satu SO) | SAP | Tinggi |
| 2 | Invoice | SAP | Tinggi |
| 3 | Lampiran Invoice per Invoice | SAP | Tinggi |
| 4 | Faktur Pajak & Lampiran | SAP | Tinggi |
| 5 | Debit Memo | SAP | Tinggi |
| 6 | Credit Memo | SAP | Tinggi |
| 7 | SIPS (Surat Izin Pemuatan Semen) | A. Turunan | Tinggi |
| 8 | SJ (Surat Jalan) | A. Turunan | Tinggi |
| 9 | Timbang (selisih isi–kosong) | A. Turunan | Tinggi |
| 10 | Rincian Tagihan (ongkos angkut, biaya gudang) | A. Turunan | Medium |
| 11 | Rincian Klaim (semen, kantong) | A. Turunan | Medium |
| 12 | PPL (permintaan pembayaran langsung ongkos, gudang, klaim) | A. Turunan | Medium |

### 7.2 Report (41, prioritas Sedang)
SAP: Daftar DO Outstanding; Faktur Penjualan (AR); Faktur Penjualan Discount (AR); Contract List; Price List; Penebusan Semen per Distributor; Pengeluaran DO–OF; Penjualan OF (release/unrelease); Unrelease Shipment per Distributor; Rekap Penjualan per Provinsi & Angkutan; Monitor Realisasi Pengiriman Darat; Rekap Outstanding (PO STO); Rekap Pengeluaran per Distributor per Tujuan; Realisasi Pengeluaran Internal; Rekap Faktur per Distributor per Type; Rekap Penjualan per Distributor per Kota/Provinsi per Type (+ variasi per provinsi, per kota per bulan, per syarat penyerahan, per provinsi per type); Daftar Credit Limit Distributor; Penjualan per District; Truck in Cargo per jenis kendaraan/trayek; Sisa Order per Distributor/Kota/Jenis/Pabrik; Jatah/Index Order per Ekspeditur/Daerah; Realisasi Pengiriman per Conveyor/Pabrik; Kinerja Ekspeditur; Realisasi Penjualan per Pabrik/Distributor/Jenis dan per Area/Jenis; Kredit Limit & Cek Credit Limit vs Sisa Order; Jatah Diskon; Customer Master; Jatah per LT per Kota; Display Harga; Display Release & Klaim; Display Faktur (tanggal terbit & jatuh tempo); Display Status SPJ.
A. Turunan: Truk Siap Masuk Pabrik (sudah matching); Posisi Truk in Conveyor; Surat Jalan (Cancel).

### 7.3 Konversi (6, prioritas Tinggi)
Customer Master (Sold-to, Ship-to, Affco/Plant); Pricing (harga jual, sesuai access sequence); Freight (ongkos angkut, sesuai access sequence); Master Vehicle; Open SO; Open DO.

### 7.4 Interface (4)
1. Booking Online SAP ↔ aplikasi turunan — **Tinggi**
2. Management Shipment — **Tinggi**
3. Customer Order Online — Sedang
4. Create DO & Check Credit Limit — Sedang

### 7.5 Enhancement (12)
| # | Enhancement | Prioritas |
|---|---|---|
| 1 | Split DO dari SO & PO (sesuai satuan muat truk) | Tinggi |
| 2 | Nomor Billing & FP berbeda per 3 company, juga SO, DO, Shipment, Shipment Cost & FP (sales org masing-masing) | Tinggi |
| 3 | Print Invoice & FP untuk STO ke Batam | Tinggi |
| 4 | Shipment Cost Calculation → hanya Item Category sesuai Expeditor | Tinggi |
| 5 | Check SO expired (SO punya valid date; background job validity) | Tinggi |
| 6 | Update Credit Limit dari Jaminan (nilai & validitas, otomatis, juga saat berubah) | Sedang |
| 7 | VMS Checking di SO (kode ship-to harus ada di VMS sold-to) | Sedang |
| 8 | Sales Index Distributor (Planning & Actual) | Sedang |
| 9 | Checking Sales Index Distributor Planning saat SO | Sedang |
| 10 | Index Ekspeditur sebagai dasar matching dengan order | Sedang |
| 11 | Timbangan Isi untuk semen curah & bag (selisih isi–kosong = kuantum surat jalan; toleransi) | Sedang |
| 12 | RFID Truck in Cargo (mesin baca ID tag vs master truck; cetak bukti in-cargo) | Sedang |

### 7.6 Kasus uji — Pelengkap
| ID | Jenis | Skenario | Hasil |
|---|---|---|---|
| ENH-P01 | Positif | Nomor billing company SP, SG, ST berada di range masing-masing | Tidak ada tabrakan |
| ENH-P02 | Positif | Background job SO expired berjalan | SO lewat valid date ditandai/ditutup |
| ENH-P03 | Positif | RFID cocok master truck | Bukti in-cargo tercetak |
| ENH-N01 | Negatif | Ship-to tidak ada di VMS sold-to | SO ditolak |
| ENH-N02 | Negatif | Konversi: customer dengan account group tidak valid | Ditolak di loader, masuk error log |
| ENH-N03 | Negatif | Konversi Open DO untuk SO yang tidak ada | Ditolak |
| ENH-E01 | Edge | SO expired tepat di valid date | Masih valid; kedaluwarsa hari berikutnya |
| ENH-E02 | Edge | Konversi Open SO dengan harga lama vs access sequence baru | Harga hasil konversi dipertahankan atau dihitung ulang — diputuskan |
| ENH-E03 | Edge | Nilai jaminan naik/turun saat DO berjalan | Update berlaku prospektif |
| ENH-E04 | Edge | RFID duplikat pada dua truk | Ditolak/alert |
| ENH-E05 | Edge | Nomor FP tidak boleh loncat/ ganda per company | Kontinuitas diaudit |

---

## 8. Non-Functional Requirements (turunan dari blueprint)

| ID | Kebutuhan | Dasar |
|---|---|---|
| NFR-01 | **Integritas penomoran**: tidak ada duplikat/overlap antar company untuk SO, DO, shipment, shipment cost, billing, FP, PO | DOC-3 enh. #2 |
| NFR-02 | **Akurasi finansial**: setiap billing memposting jurnal; kegagalan posting tetap terlihat di credit exposure | DOC-3 §3.3.16 |
| NFR-03 | **Konsistensi interface**: tidak ada SO/DO ganda pada retry; semua pesan error dikembalikan ke legacy | DOC-3 §3.3.14, §3.3.20 |
| NFR-04 | **Auditabilitas**: output DO mencatat jumlah cetak; setiap DMR/CMR/ICR punya status approve/reject yang tercatat | DOC-3 §3.3.13 |
| NFR-05 | **Otorisasi per peran** (Admin Sales, Finance, Accounting, Purchasing, Master Data Admin, Pejabat) | DOC-3, DOC-2 |
| NFR-06 | **Ketepatan waktu job**: billing tahapan pukul 00.00, background job SO expired, kalkulasi jatah bulanan | DOC-3 §3.3.1, enh. #5 |
| NFR-07 | **Kinerja**: split DO sekaligus (1 langkah) bukan manual satu per satu; billing bertahap untuk mengurangi beban bulanan | DOC-3 §3.3.13 |
| NFR-08 | **Konfigurabilitas pajak & tarif**: tarif pajak per kode, bukan hardcode; berlaku 01.01.1990–31.12.9999 pada konfigurasi awal | DOC-2 §3.2.3 |
| NFR-09 | **Ketersediaan interface** order/booking online dan RFID; prosedur fallback manual (SO manual via telepon/email dll. tetap didukung) | DOC-3 |
| NFR-10 | **Kualitas data master**: duplikasi dicegah via display-check; konversi menormalkan typo/format | DOC-2 |

---

## 9. Matriks Ringkas Tipe Dokumen

| Proses | SO/Request | Delivery | Shipment | Billing | Lainnya |
|---|---|---|---|---|---|
| Standar | ZOR | ZLF | ZSD / ZSL | ZF2 | Shipment cost ZCD / ZCL |
| STO / STO Batam | PO **ZUB1** | ZNL | ZSTD / ZSTL | (Batam: invoice+FP) | GI mvt **641**, GR |
| Ekspor | **ZEX** + Findoc | ZLFE | ZSL | ZF2X | — |
| Project | Contract **ZCQ**; SO **ZPR** | ZLF | ZSD / ZSL | ZF2P | — |
| Intercompany | PO **ZIC1** | ZNLC | ZSTD / ZSTL | ZIV | GI 641, GR, IV |
| Third Party | SO **ZTS**; PR **ZRTS**; PO **ZTS1** | — (vendor kirim) | — | ZTS | MIRO |
| Free of Charge | **ZFC** | ZFC | (ZSD/ZSL) | ZFC | — |
| Debit Memo | DMR **ZDR** | — | — | **ZL2** | — |
| Credit Memo | CMR **ZCR** | — | — | **ZG2** | — |
| Return | **ZRE** | **ZLR** | — | **ZRE** (credit for return) | Stok blocked |
| Invoice Correction | **ZRK** | — | — | **ZG2** | — |

---

## 10. Test Plan — Prioritas & Cakupan

1. **Smoke (end-to-end, positif):** Standar FOT → Standar CIF (POD) → STO → Ekspor L/C → Project → Interco → Third Party → FOC; Debit/Credit/Return/Invoice Correction.
2. **Kontrol keuangan (negatif & edge, prioritas tertinggi):** Credit limit (STD-N05, SPL-E01, SHP-N02), billing tahapan (STD-E03/E04), pajak (PRC-P03, PRC-E03–E05), kontrol L/C (EXP-N01, EXP-E02), jatah distributor (JTD-N01, JTD-E01).
3. **Integrasi legacy:** ONL-*, SHP-*, SPL-E04, ENH-P03.
4. **Master data & konversi:** CUS-*, VEH-*, PRC-*, ENH-N02/N03, ENH-E02.
5. **Regresi penomoran:** ENH-P01/E05 + Lampiran A (uji nomor pertama & terakhir tiap range, serta uji tidak ada overlap).
6. **Data uji minimum:** 3 sales org × (distributor internal+ship-to), ≥ 1 plant/shipping point per company, ≥ 1 truk RFID, 1 kapal, 1 L/C + 1 Guarantee, customer tax 0/1/2/3, material full-tax/no-tax, TOP 0001/Z030/ZD05, kontrak project aktif, customer dengan limit tepat di ambang.

---

## 11. Kriteria Penerimaan (Acceptance)

- Semua skenario di Bagian 6 lulus untuk **ketiga company** (SP, SG, ST), bukan hanya satu.
- Tidak ada kasus **Negatif** yang menghasilkan dokumen tersimpan.
- Semua kasus **Edge** terdokumentasi hasilnya; keputusan di Bagian 12 tertutup sebelum UAT.
- Nomor dokumen selalu berada di interval company yang benar.
- Jurnal billing/credit/debit memo sama dengan nilai invoice/FP; credit exposure sesuai rumus 5.6.
- Form/report/konversi/interface/enhancement berprioritas **Tinggi** selesai sebelum go-live; **Sedang/Medium** sesuai kesepakatan fase.

---

## 12. Temuan Inkonsistensi, Asumsi & Pertanyaan Terbuka

Temuan di bawah ini berasal dari pembacaan teks dokumen dan **perlu dikonfirmasi** ke pemilik blueprint sebelum desain teknis.

| # | Temuan | Dampak | Usulan |
|---|---|---|---|
| 1 | **Range SO Ekspor (ZEX) terbalik**: Padang 17.000.000–23.999.999, Gresik 11.000.000–16.999.999, sedangkan SO standar/project/third party/FOC: Padang 11–16,9 jt, Gresik 17–23,9 jt [DOC-3 Tabel 29 vs 2, 39, 54, 61] | Salah memetakan company ke range | Konfirmasi; samakan dengan SO standar atau dokumenkan alasan |
| 2 | **Range Financial Document berbeda**: DOC-3 Tabel 27 "type C, 0001–9999"; DOC-2 Tabel 22–24 "category C/O, type 1/2, 000001–999999" | Konfigurasi findoc ambigu | Pakai DOC-2 sebagai master; perbarui DOC-3 |
| 3 | **Range sama dipakai banyak tipe** (ZDR, ZCR, ZRE, ZRK = 5.000.000–5.999.999; ZG2, ZL2, ZRE-billing = 941–949,9 jt; ZLF/ZLFE/ZNL/ZNLC/ZFC/ZLR = 70–79,9 jt; semua shipment = 80–89,9 jt) | Jika objek number range dibagi satu, nomor bisa bentrok antar tipe | Pastikan setiap tipe punya number range object sendiri atau range digabung disengaja |
| 4 | Contract ZCQ: range tipe 1.000.000–4.999.999, namun alokasi per company hanya sampai 1.999.999 | Sisa range tak terpakai | Konfirmasi/ perluas |
| 5 | Kolom "No" tabel number range billing memakai 41/42/43 dan delivery 11/12/13, shipment 21–23, shipment cost 31–33 (bukan 01/02/03) | Kemungkinan kode internal; bukan masalah fungsional | Konfirmasi arti |
| 6 | **Tarif pajak 2009**: PPN 10%, PPh22 0,25%. Tarif berlaku saat ini bisa berbeda | Harga/faktur salah | Konfirmasi tarif saat implementasi; konfigurasi, jangan hardcode |
| 7 | Batas MOT trailer: "<45 ton" dan ">45 ton" (tepat 45 tidak tercakup) | Edge MOT-E01 | Putuskan 45 masuk kelompok mana |
| 8 | Cek kredit disebut pada pembuatan DO dan juga "Shipment Complete / GI" [§3.3.16] tetapi detail GI-check tidak dijelaskan | Ambigu titik cek | Konfirmasi apakah cek ulang pada GI |
| 9 | Perilaku **partial credit approval** (sebagian DO) hanya disebut di Split DO | Konsistensi | Jelaskan untuk non-split |
| 10 | "Service Order (SO) Return" di §B.2 Return — kemungkinan typo "Sales Order" | Terminologi | Koreksi dokumen |
| 11 | Footer DOC-2 "Halaman x Dari 54" sementara dokumen 53 halaman | Kosmetik | Koreksi |
| 12 | Flowchart (Gambar 1–25) tidak terbaca sebagai teks | Spec berbasis narasi saja | Cocokkan manual dengan gambar |
| 13 | Tabel Report/Form mencampur "SAP" dan "A. Turunan" tanpa spesifikasi layout | Estimasi usaha | Siapkan FS terpisah per form/report |
| 14 | Kebijakan **susut, selisih GI–GR, retur curah, kontrol duplikasi order online, tahun fiskal/closing** tidak dibahas | Edge belum ada aturan | Tetapkan di workshop |
| 15 | Duplikat/typo data master di Struktur Data: "Sukaraja" 223002 & 225003; "MUARA TAWEH" 301014 vs "MUARA TEWEH" 311016; "Halmahera Tangah"; "Type II Jumbp"; "Rotendao" | Kualitas data | Normalisasi sebelum konversi |

**Asumsi yang dipakai spec ini (bertanda [ASUMSI] di atas):** RFID unik per kendaraan; kendaraan non-truk tidak mensyaratkan RFID/STNK; billing memakai volume POD pada CIF/CNF/Franco; SO dari L/C kedaluwarsa ditolak; rasio hierarki produk hanya level 3 pada material; perilaku lock pada split DO konkuren; PR/PO third party ikut dibatalkan bersama SO.

---

## Lampiran A — Number Range Dokumen (per company)

Format: Padang (SP) / Gresik (SG) / Tonasa (ST).

| Tipe dokumen | Kode | Range total | SP | SG | ST |
|---|---|---|---|---|---|
| SO Standar | ZOR | 11.000.000–29.999.999 | 11.000.000–16.999.999 | 17.000.000–23.999.999 | 24.000.000–29.999.999 |
| SO Ekspor | ZEX | 11.000.000–29.999.999 | **17.000.000–23.999.999** | **11.000.000–16.999.999** | 24.000.000–29.999.999 |
| SO Project | ZPR | 11.000.000–29.999.999 | 11.000.000–16.999.999 | 17.000.000–23.999.999 | 24.000.000–29.999.999 |
| SO Third Party | ZTS | 11.000.000–29.999.999 | 11.000.000–16.999.999 | 17.000.000–23.999.999 | 24.000.000–29.999.999 |
| SO Free of Charge | ZFC | 11.000.000–29.999.999 | 11.000.000–16.999.999 | 17.000.000–23.999.999 | 24.000.000–29.999.999 |
| Contract Project | ZCQ | 1.000.000–4.999.999 | 1.400.000–1.699.999 | 1.000.000–1.399.999 | 1.700.000–1.999.999 |
| Debit Memo Request | ZDR | 5.000.000–5.999.999 | 5.000.000–5.399.999 | 5.400.000–5.699.999 | 5.700.000–5.999.999 |
| Credit Memo Request | ZCR | 5.000.000–5.999.999 | idem | idem | idem |
| SO Return | ZRE | 5.000.000–5.999.999 | idem | idem | idem |
| SO Invoice Correction | ZRK | 5.000.000–5.999.999 | idem | idem | idem |
| Delivery (Standar/Ekspor/STO/Interco/FOC/Return) | ZLF / ZLFE / ZNL / ZNLC / ZFC / ZLR | 70.000.000–79.999.999 | 70.000.000–73.999.999 | 74.000.000–76.999.999 | 77.000.000–79.999.999 |
| Shipment (darat/laut/STO) | ZSD, ZSL, ZSTD, ZSTL | 80.000.000–89.999.999 | 80.000.000–83.999.999 | 84.000.000–86.999.999 | 87.000.000–89.999.999 |
| Shipment Cost | ZCD, ZCL | 180.000.000–189.999.999 | 180.000.000–183.999.999 | 184.000.000–186.999.999 | 187.000.000–189.999.999 |
| Billing (Standar/Ekspor/Project/Interco/Third Party/FOC) | ZF2 / ZF2X / ZF2P / ZIV / ZTS / ZFC | 910.000.000–939.999.999 | 910.000.000–919.999.999 | 920.000.000–929.999.999 | 930.000.000–939.999.999 |
| Billing Debit/Credit Memo/Invoice Correction/Credit Return | ZL2 / ZG2 / ZRE | 941.000.000–949.999.999 | 941.000.000–943.999.999 | 944.000.000–946.999.999 | 947.000.000–949.999.999 |
| PO STO | ZUB1 | 5.100.000.000–5.199.999.999 | 5.100.000.000–5.139.999.999 | 5.140.000.000–5.169.999.999 | 5.170.000.000–5.199.999.999 |
| PO Intercompany | ZIC1 | 5.300.000.000–5.399.999.999 | 5.300.000.000–5.339.999.999 | 5.340.000.000–5.369.999.999 | 5.370.000.000–5.399.999.999 |
| PO Third Party | ZTS1 | 5.400.000.000–5.499.999.999 | 5.400.000.000–5.439.999.999 | 5.440.000.000–5.469.999.999 | 5.470.000.000–5.499.999.999 |
| Purchase Requisition TP | ZRTS | 8.200.000.000–8.299.999.999 | — (tanpa pemecahan per company) | — | — |
| Financial Document | Type 1 L/C, 2 Guarantee (DOC-2) / "C" (DOC-3) | 000001–999999 (DOC-2) / 0001–9999 (DOC-3) | — | — | — |

*Uji batas tiap range:* nomor pertama, nomor terakhir, nomor terakhir + 1 (harus error), dan pastikan nomor tidak melompat ke range company lain.

---

## Lampiran B — Daftar Kode Referensi Singkat

- **Movement type:** 641 (Goods Issue for delivery, STO/Interco).
- **Customer Group:** 01 Distributor, 02 Export, 03 Inter Company, 04 Direct Selling, 05 Pabrikan, 06 Sosial, 90 Internal.
- **Price List:** 1 Project, 2 Retail, 3 Sumbangan/Plant Use, 4 Harga Khusus, 5 Pabrikan.
- **Product Allocation:** ZID. **AAG Customer:** 01–04. **AAG Material:** 01–03. **Stat group:** 1.
- **Findoc Category:** C Irrevocable Confirmed, O Others; **Type:** 1 L/C, 2 Guarantee.
- **Kode pajak:** A0 (0), A1 (PPN 10), A2 (PPh22 0,25), A3 (PPN + PPh22).
- **Sales Org:** 2000 SG, 3000 SP, 4000 ST. **Sales Group:** 100/200/300. **Channel:** 10/20/30/40/50. **Division:** 10/20/30/90.