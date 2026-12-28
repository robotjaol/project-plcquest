<div align="center">

# ⚡ PLC QUEST

**Akademi Pemrograman PLC, Ladder Diagram & Simulasi Otomasi Industri 2D dalam Bahasa Indonesia**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7_Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Bank Soal](https://img.shields.io/badge/Bank_Soal-7.188+_Tantangan-58CC02?style=flat-square)](#-ringkasan-fitur--statistik)
[![Unit Tests](https://img.shields.io/badge/Tests-21%2F21_Passing-22C55E?style=flat-square)](#-pengujian-otomatis)
[![License: MIT](https://img.shields.io/badge/License-MIT-FFC800?style=flat-square)](#lisensi)

Pelajari, uji, simulasikan, dan diagnosis **Ladder Diagram** standar **IEC 61131-3** dari nol hingga mahir. Dilengkapi **scan engine PLC deterministik**, **visualisasi mesin industri 2D live (`requestAnimationFrame`)**, **HMI Touch Panel Designer**, **ekspor multi-vendor**, dan **efek suara mekanik Web Audio API** — 100% berjalan lokal di peramban tanpa akun.

[Galeri Tangkapan Layar](#-tangkapan-layar-lengkap) · [Fitur Utama](#-ringkasan-fitur--statistik) · [Arsitektur](#-arsitektur--struktur-proyek) · [Mulai Cepat](#-mulai-cepat) · [Pengujian](#-pengujian-otomatis) · [Berkontribusi](#-berkontribusi)

</div>

---

## 📋 Daftar Isi

1. [Tangkapan Layar Lengkap](#-tangkapan-layar-lengkap)
2. [Ringkasan Fitur & Statistik](#-ringkasan-fitur--statistik)
3. [5 Halaman Utama & Fungsinya](#-5-halaman-utama--fungsinya)
4. [Kurikulum 11 World](#-kurikulum-11-world)
5. [Maskot BitBot & Efek Audio Web Audio API](#-maskot-bitbot--efek-audio-web-audio-api)
6. [Arsitektur & Struktur Proyek](#-arsitektur--struktur-proyek)
7. [Teknologi yang Digunakan](#-teknologi-yang-digunakan)
8. [Mulai Cepat](#-mulai-cepat)
9. [Pengujian Otomatis](#-pengujian-otomatis)
10. [Peta Jalan Pengembangan](#-peta-jalan-pengembangan)
11. [Berkontribusi](#-berkontribusi)
12. [Lisensi](#-lisensi)

---

## 📸 Tangkapan Layar Lengkap

Semua tangkapan layar diambil langsung dari aplikasi aktif pada resolusi desktop `1440 × 900`.

### 1. Jalur Belajar (11 World · 34 Pelajaran · 1.058 Soal)
Jalur belajar terstruktur dengan lompatan bebas antar *World* (`W0`–`W10`), misi harian, jadwal ulasan adaptif SM-2, dan nyawa tak terbatas (`∞`).

![Jalur Belajar PLC QUEST](docs/screenshots/01-belajar-path.png)

### 2. Hub Latihan Spesialis & Studi Kasus Industri
Empat kategori keahlian spesialis (**Sensor & Instrumentasi**, **Maintenance & Troubleshooting**, **Programming Ladder**, **Situational Judgement** — masing-masing **1.020 soal** dalam 51 *stage*) serta kartu **Studi Kasus Industri Terintegrasi** (`CS-01` s.d. `CS-10`).

![Hub Latihan Spesialis](docs/screenshots/02-latihan-hub.png)

### 3. Sesi Latihan Interaktif + Maskot BitBot Frameless
Setiap soal memiliki ilustrasi rekayasa 2D yang **unik secara deterministik** dengan tombol **`Uji Sinyal`** aktif di dalam kanvas. Umpan balik jawaban disampaikan langsung oleh **BitBot** dalam balon bicara *frameless* tanpa banner bawah yang mengganggu.

![Sesi Latihan dengan Ilustrasi Unik dan Maskot BitBot](docs/screenshots/03-latihan-soal-mascot.png)

### 4. Simulator PLC — Lab Skenario (10 Mesin 2D Live)
Simulasi mesin industri nyata berbasis `requestAnimationFrame` (inersia RPM motor, kontak mekanik kontaktor, palang *interlock*, sirine berputar, gelombang cairan tangki, silinder pneumatik, konveyor berjalan) yang **tersinkronisasi langsung** dengan animasi aliran arus hijau pada Ladder Diagram.

![Simulator PLC Lab Skenario Motor Start-Stop](docs/screenshots/04-simulator-lab.png)

### 5. Rakit Ladder, HMI Touch Panel Designer & Ekspor Multi-Vendor
Editor *drag-free* hingga 6 *network* dengan panel **HMI Touch Panel Designer** untuk menghubungkan *Pushbutton*, *Pilot Lamp*, dan *Tank Level Gauge* ke alamat memori PLC (`I0.0`, `M0.0`, `Q0.0`, `D100`), dilengkapi modal **Ekspor Kode** ke **Siemens S7-1200 STL (`.awl`)**, **Schneider EcoStruxure (`.il`)**, dan **Mitsubishi GX Works (`.txt`)**.

![Rakit Ladder dan HMI Touch Panel Designer](docs/screenshots/05-simulator-builder-hmi.png)

### 6. Lengkapi Rumpang (1.020 Tantangan + Visualisasi Kasus Nyata Live)
Setiap tantangan Ladder rumpang terhubung langsung ke **mesin 2D interaktif nyata** (*Motor Start-Stop*, *Two-Hand Safety Press*, *Alarm Latch SET/RST*, *Cross-Interlock*, *TON Conveyor*, *MOV Recipe Transfer*, *GEQ High-Limit Tank*, *ADD Math Silos*, *EQU Mode Selector*). Pengguna dapat menekan input lapangan, menggeser register analog, dan memutar ulang setiap *test vector* sambil melihat efek nyatanya secara langsung.

![Lengkapi Rumpang dengan Simulasi Live Two-Hand Press](docs/screenshots/06-simulator-rumpang.png)

### 7. Galeri 1.020 Kasus PLC + HMI 2D Industri
Jelajahi dan simulasikan **1.020 skenario industri 2D** lintas 5 domain (*Konveyor*, *Tangki & Pompa*, *Motor Drive*, *Oven & HVAC*, *Pres & Robotik*) lengkap dengan filter kategori, lompatan nomor cepat (`1–1020`), dan notasi multi-vendor.

![Galeri 1.020 Kasus PLC dan HMI 2D](docs/screenshots/07-simulator-hmi-cases.png)

### 8. Buku Dasar Live & Pustaka Instruksi Multi-Vendor
Buku panduan interaktif 6 bab (**Elektrikal**, **Scan Cycle**, **Ladder**, **Timer/CTU**, **Analog 4–20 mA**, **Safety**) yang dilengkapi animasi 2D interaktif yang bisa diklik langsung, serta pencarian sintaks lintas **Siemens, Allen-Bradley, Mitsubishi, Omron, Schneider, dan IEC 61131-3**.

![Buku Dasar Live dan Pustaka Instruksi](docs/screenshots/08-instruksi-buku-live.png)

### 9. Analitik Progres, Peta Penguasaan & Backup/Restore JSON
Dashboard terpadu untuk memantau progres kurikulum utama, 4 kategori latihan spesialis, tantangan rumpang, kasus HMI 2D, grafik penguasaan per instruksi (`Recharts`), serta fitur ekspor/impor **Backup & Restore JSON** lintas perangkat.

![Analitik Belajar dan Peta Penguasaan Instruksi](docs/screenshots/09-analitik-backup.png)

---

## ✨ Ringkasan Fitur & Statistik

| Dimensi | Jumlah | Keterangan |
| :--- | :---: | :--- |
| **Kurikulum Utama (`Belajar`)** | **1.058 soal** | 11 *World* (`W0`–`W10`), 34 pelajaran, lompatan bebas antar *World* |
| **Latihan Spesialis (`Latihan`)** | **4.080 soal** | 4 track × 1.020 soal × 51 *stage* dengan ilustrasi SVG unik interaktif |
| **Studi Kasus Troubleshooting** | **10 kasus** | Terintegrasi di halaman `Latihan` (`CS-01` s.d. `CS-10`) |
| **Tantangan Lengkapi Rumpang** | **1.020 tantangan** | Dilengkapi **visualisasi mesin 2D nyata live** & uji vektor otomatis |
| **Kasus PLC + HMI 2D** | **1.020 kasus** | 5 kategori industri × notasi multi-vendor |
| **Lab Skenario Simulator** | **10 mesin 2D** | Fisika `requestAnimationFrame` sinkron siklus *scan* PLC |
| **Lemari Maskot BitBot** | **108 item** | 6 kategori × 18 item gratis (Topi, Kacamata, Pakaian, Chassis, Alat, Aura) |
| **Buku Dasar Live** | **6 bab** | Animasi 2D interaktif untuk Elektrikal, Scan Cycle, Ladder, Timer, Analog, Safety |
| **Ekspor Kode Vendor** | **3 format** | Siemens S7-1200 STL (`.awl`), Schneider EcoStruxure (`.il`), Mitsubishi GX Works (`.txt`) |
| **Total Tantangan Aktif** | **7.188+ item** | Teruji deterministik di `src/engine/*.test.ts` |

---

## 🧭 5 Halaman Utama & Fungsinya

Navigasi disusun ramping menjadi **5 tab utama** di desktop dan mobile:

1. **Belajar** — Jalur belajar bertahap dari dasar kelistrikan panel 24 VDC hingga komunikasi industri dan PID.
2. **Latihan** — 4 kategori latihan mendalam (*Sensor*, *Maintenance*, *Programming Ladder*, *Situational Judgement*) plus *Studi Kasus Industri Terintegrasi*.
3. **Simulator** — 4 mode praktik lengkap: **Lab Skenario**, **Rakit Ladder (+ HMI Designer & Ekspor Kode)**, **Lengkapi Rumpang (dengan simulator 2D real-time)**, dan **HMI 2D (1.020 kasus)**.
4. **Instruksi** — **Buku Live** (6 bab beranimasi), **Instruksi**, **Vendor** (perbandingan padanan pabrikan), **Simbol**, dan **Glosarium**.
5. **Analitik** — Ringkasan progres menyeluruh, grafik akurasi percobaan pertama vs akhir, jadwal ulasan SM-2, dan *Backup/Restore* JSON.

---

## 🗺️ Kurikulum 11 World

| World | Topik Utama |
| :---: | :--- |
| **World 0** | Fundamental Listrik & Kontrol Industri (24 VDC, MCB, Kontaktor, TOR, E-Stop, Sensor) |
| **World 1** | Fundamental & Arsitektur PLC (Scan Cycle, PNP/NPN, Sinking/Sourcing, Multi-Vendor) |
| **World 2** | Ladder Logic dari Nol (`NO`, `NC`, Seri/Paralel, Seal-In Start-Stop, `SET`/`RST`) |
| **World 3** | PLC Timer & Counter (`TON`, `TOF`, `TP`, `RTO`, `CTU`, `CTD`, Rising Edge) |
| **World 4** | Manipulasi Data & Matematika (`MOV`, `ADD`, `SUB`, `MUL`, `DIV`, `CMP`, `EQU`, `GEQ`, `LEQ`, `LIM`, `SCALE`) |
| **World 5** | Pemrograman Ladder Lanjut (`FC`/`FB`, Data Block, FIFO/LIFO, State Machine, Interrupt) |
| **World 6** | Kontrol Motor Industri (DOL, Forward-Reverse, Star-Delta, Konveyor Berurutan, VFD) |
| **World 7** | Sensor, Sinyal Analog & Instrumentasi (4–20 mA, Live Zero, Filtering, Hysteresis, PT100) |
| **World 8** | PID, Kontrol Proses & Otomasi Lanjut (SP/PV/MV, Tuning, Anti-Windup, Cascade) |
| **World 9** | Komunikasi Industri (Modbus RTU/TCP, Register Map, PROFINET, EtherNet/IP, Timeout) |
| **World 10** | Studi Kasus Industri & Troubleshooting (`CS-01` s.d. `CS-10`) |

---

## 🤖 Maskot BitBot & Efek Audio Web Audio API

- **BitBot & 108 Item Lemari**: Klik avatar BitBot di pojok kanan atas untuk mengganti kombinasi Topi/Helm, Kacamata, Pakaian, Warna Chassis, Alat Tangan, dan Aura — seluruh item tersedia langsung tanpa *paywall* atau *grind*.
- **Splash Screen & Balon Ucapan Frameless**: Animasi pembuka interaktif dan notifikasi benar/salah bebas *boxy footer banner*.
- **Web Audio API Synthesizer (Tanpa File MP3 Eksternal)**:
  - `playSwitchClick(on)` — bunyi klik mekanik *toggle switch* saat menekan tombol input & navigasi.
  - `playRelayClick(energized)` — bunyi *clack* elektromagnetik kontaktor/relay yang hanya berbunyi pada tepi transisi nyata (*edge-triggered*).
  - `playSuccessPop()` — bunyi *pop* keberhasilan memuaskan saat jawaban atau uji rangkaian lulus.
  - `playBell()` & `playTrumpet()` — lonceng harmonik dan fanfare perayaan saat menyelesaikan pelajaran.

---

## 🧱 Arsitektur & Struktur Proyek

Logika *scan cycle* PLC, progresi belajar (SM-2), pembuatan soal/kasus prosedural, dan ekspor multi-vendor dipisahkan sepenuhnya dari komponen UI agar mudah diuji unit menggunakan `node:test`.

```text
plc-quest/
├── docs/
│   └── screenshots/                    # 9 tangkapan layar terbaru untuk dokumentasi
├── src/
│   ├── engine/                         # Pure TypeScript engines + unit tests (21/21 pass)
│   │   ├── plcEngine.ts                # Scan cycle deterministik IEC 61131-3
│   │   ├── ladderSandbox.ts            # Builder program & validator vektor uji
│   │   ├── ladderExporter.ts           # Ekspor STL Siemens, IL Schneider, GX Mitsubishi
│   │   ├── progression.ts              # XP, streak harian & penjadwalan SM-2
│   │   ├── soundEngine.ts              # Web Audio API synth (switch, relay, pop, bell, trumpet)
│   │   └── *.test.ts                   # Pengujian unit otomatis
│   ├── data/                           # Kurikulum, pabrik prosedural & referensi vendor
│   │   ├── curriculum.ts               # 11 World & 34 pelajaran
│   │   ├── questions.ts                # 1.058 soal kurikulum utama
│   │   ├── practiceTracks.ts           # 4 × 1.020 soal spesialis
│   │   ├── ladderChallenges.ts         # Tantangan rumpang kurasi #1–#10
│   │   ├── blankChallengeFactory.ts    # Pabrik 1.020 tantangan Lengkapi Rumpang
│   │   ├── hmiCasesFactory.ts          # Pabrik 1.020 kasus PLC + HMI 2D
│   │   ├── simulations.ts              # 10 skenario mesin industri
│   │   ├── caseStudies.ts              # 10 studi kasus troubleshooting nyata
│   │   ├── instructions.ts             # Pustaka instruksi multi-vendor
│   │   ├── vendors.ts & glossary.ts    # Profil pabrikan & glosarium
│   │   └── mascotWardrobe.ts           # 108 item kustomisasi BitBot
│   ├── store/
│   │   ├── usePlcStore.ts              # State terpusat (Zustand)
│   │   └── indexedDb.ts                # Persistensi lokal (IndexedDB + fallback localStorage)
│   ├── components/
│   │   ├── diagrams/                   # LadderDiagram, ProcessStage, PracticeQuestionVisual, HMI
│   │   ├── simulator/                  # BlankChallengeLiveStage, HmiDesignerPanel, LadderExportModal
│   │   ├── mascot/                     # BitBotMascot, MascotFeedbackOverlay, Wardrobe, SplashScreen
│   │   ├── layout/                     # TopNav (5 tab) & MobileNav
│   │   └── views/                      # Belajar, Latihan, Simulator, Instruksi, LiveHandbook, Analitik
│   ├── types/                          # Definisi tipe ketat TypeScript
│   ├── App.tsx
│   ├── index.css                       # Sistem desain Tailwind v4 & keyframe animasi spring
│   └── main.tsx
├── package.json
└── vite.config.ts
```

---

## 🛠️ Teknologi yang Digunakan

| Lapisan | Teknologi |
| :--- | :--- |
| **UI Framework** | React 19 + TypeScript (Strict Mode) |
| **Build Tool** | Vite 8 |
| **Styling & Motion** | Tailwind CSS v4 + CSS Spring Keyframes (`prefers-reduced-motion` aware) |
| **Live 2D Animation** | SVG + `requestAnimationFrame` DOM-ref mutations (60 fps tanpa re-render React berlebih) |
| **State & Persistence** | Zustand 5 + IndexedDB (`localStorage` fallback) + JSON Backup/Restore |
| **Data Visualization** | Recharts 3 |
| **Icons** | Lucide React |
| **Audio Engine** | Web Audio API (zero external audio assets) |
| **Testing** | Node.js built-in test runner (`node:test` + `tsx`) |

---

## 🚀 Mulai Cepat

Pastikan **Node.js 20+** sudah terpasang.

```bash
# 1. Clone repositori
git clone https://github.com/<username>/plc-quest.git
cd plc-quest

# 2. Pasang dependensi
npm install

# 3. Jalankan server pengembangan (port 3000)
npm run dev
```

Buka `http://localhost:3000` di peramban.

### Perintah Pengembangan Lainnya

```bash
# Pemeriksaan tipe TypeScript ketat
npm run lint

# Build produksi
npm run build

# Pratinjau hasil build produksi
npm run preview
```

---

## 🧪 Pengujian Otomatis

Seluruh mesin inti (*scan cycle* PLC, validasi 1.020 tantangan rumpang, 1.020 kasus HMI 2D, 4×1.020 soal latihan, ekspor kode 3 vendor, serta penjadwalan SM-2) diuji langsung lewat:

```bash
npx --yes tsx --test src/engine/*.test.ts
```

Hasil cakupan pengujian saat ini: **21 / 21 lulus** (`0` gagal).

---

## 🗺️ Peta Jalan Pengembangan

- [ ] Dukungan impor/ekspor proyek Ladder JSON antar pengguna
- [ ] Penambahan instruksi lanjut `PID_Compact` & simulasi kurva respons *step* *real-time*
- [ ] Mode tantangan *time-attack* mingguan lokal & ekspor sertifikat PDF pencapaian
- [ ] Dukungan *branch* paralel bersarang penuh di editor Rakit Ladder
- [ ] Mode PWA penuh agar dapat dipasang luring (*offline*) di tablet teknisi lapangan

---

## 🤝 Berkontribusi

Kontribusi sangat terbuka untuk insinyur otomasi, pengajar vokasi, mahasiswa teknik elektro/mekatronika, dan pengembang frontend:

1. *Fork* repositori ini.
2. Buat *branch* fitur baru (`git checkout -b fitur/tambah-skenario-pid`).
3. Pastikan `npm run lint`, `npm run build`, dan `npx --yes tsx --test src/engine/*.test.ts` lulus tanpa error.
4. Kirim *Pull Request* dengan deskripsi perubahan serta tangkapan layar bila menyentuh UI.

---

## 📄 Lisensi

Dirilis di bawah lisensi **MIT** — bebas digunakan, dipelajari, dimodifikasi, dan disebarluaskan untuk keperluan pendidikan maupun pengembangan pribadi.

---

<div align="center">

Dibuat dengan semangat untuk memajukan literasi otomasi industri & pemrograman PLC di Indonesia.

</div>
