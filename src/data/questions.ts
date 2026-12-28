import type { LadderProgram, PlcQuestion, TimingSpec, VendorId } from '../types/plc';
import { SYMBOL_QUESTIONS } from './symbolQuestions';
import { generateCurriculumExpansion } from './practiceTracks';

function mkLadder(
  id: string,
  title: string,
  networks: LadderProgram['networks'],
  vendor: VendorId = 'IEC',
  plcFamily = 'IEC 61131-3 Generik',
  software = 'Model Edukasi'
): LadderProgram {
  return {
    id,
    title,
    vendor,
    plcFamily,
    software,
    modelNote: `Evaluasi deterministik (${vendor}): atas ke bawah, kiri ke kanan.`,
    networks,
  };
}

// ---------- CURATED HAND-CRAFTED CORE QUESTIONS (Worlds 0–10 + Cases) ----------
const CORE_QUESTIONS: PlcQuestion[] = [
  // WORLD 0: Electrical & Industrial Control Fundamentals
  {
    id: 'q-w0-1',
    worldId: 0,
    lessonId: 'w0-l1',
    instructionRef: 'NO',
    vendor: 'IEC',
    format: 'pilihan_ganda',
    difficulty: 'Pemula',
    prompt: 'Pada panel kontrol industri standar, tegangan kontrol DC yang paling umum digunakan untuk sensor dan input digital PLC adalah...',
    schematic: {
      id: 'sc-w0-1',
      title: 'Rangkaian Dasar 24 VDC Kontrol',
      kind: 'basic_circuit',
      caption: 'Sumber daya SMPS menurunkan 220 VAC menjadi 24 VDC untuk keamanan rangkaian kontrol.',
    },
    options: [
      { id: 'a', text: '24 VDC karena aman terhadap sentuhan dan stabil untuk sinyal digital' },
      { id: 'b', text: '380 VDC langsung dari saluran tiga fasa' },
      { id: 'c', text: '5 VAC tanpa penyearah' },
      { id: 'd', text: '1000 VDC untuk mengurangi rugi kabel' },
    ],
    correctIds: ['a'],
    explanation: 'Standar otomasi industri menggunakan 24 VDC (SELV) karena jauh lebih aman bagi teknisi dan tahan terhadap noise jika kabel terpisah dari jalur daya.',
    misconceptionByOption: {
      b: '380 V biasanya adalah tegangan AC tiga fasa untuk daya motor, bukan sinyal kontrol PLC.',
      c: '5 VAC terlalu kecil dan mudah terganggu noise induksi pada kabel pabrik panjang.',
      d: '1000 VDC sangat berbahaya bagi operator dan merusak kartu input PLC standar.',
    },
    xpValue: 10,
  },
  {
    id: 'q-w0-2',
    worldId: 0,
    lessonId: 'w0-l1',
    vendor: 'IEC',
    format: 'pilihan_ganda',
    difficulty: 'Pemula',
    prompt: 'Sebuah koil relay 24 VDC memiliki resistansi 480 Ω. Menurut Hukum Ohm (I = V / R), berapakah arus yang mengalir saat koil diberi tegangan?',
    options: [
      { id: 'a', text: '0,05 A (50 mA)' },
      { id: 'b', text: '0,5 A (500 mA)' },
      { id: 'c', text: '20 A' },
      { id: 'd', text: '2,4 A' },
    ],
    correctIds: ['a'],
    explanation: 'I = V / R = 24 V / 480 Ω = 0,05 A = 50 mA. Angka ini penting agar kita tidak membebani melebihi batas arus per titik output transistor PLC (umumnya 0,5 A).',
    xpValue: 12,
  },
  {
    id: 'q-w0-3',
    worldId: 0,
    lessonId: 'w0-l2',
    vendor: 'IEC',
    format: 'pilihan_ganda',
    difficulty: 'Pemula',
    prompt: 'Komponen proteksi manakah yang khusus dirancang untuk melindungi motor listrik dari panas berlebih akibat arus lebih yang berlangsung lama (bukan hubung singkat)?',
    schematic: {
      id: 'sc-w0-3',
      title: 'Rangkaian Daya Motor DOL',
      kind: 'dol_motor',
      caption: 'MCB melindungi hubung singkat, Kontaktor memutus beban, Thermal Overload melindungi motor dari beban lebih.',
    },
    options: [
      { id: 'a', text: 'Thermal Overload Relay (TOR / OL)' },
      { id: 'b', text: 'Lampu indikator pilot' },
      { id: 'c', text: 'Push button hijau NO' },
      { id: 'd', text: 'Encoder inkremental' },
    ],
    correctIds: ['a'],
    explanation: 'Thermal Overload Relay bekerja dengan bimetal/elektronik yang membuka kontak NC (95-96) saat motor menarik arus di atas nominal terlalu lama.',
    xpValue: 10,
  },
  {
    id: 'q-w0-4',
    worldId: 0,
    lessonId: 'w0-l2',
    vendor: 'IEC',
    format: 'pilihan_ganda',
    difficulty: 'Dasar',
    prompt: 'Mengapa tombol Emergency Stop (E-Stop) wajib menggunakan kontak fisik Normally Closed (NC) bukan Normally Open (NO)?',
    options: [
      { id: 'a', text: 'Prinsip Fail-Safe: jika kabel putus, sinyal langsung hilang dan mesin berhenti' },
      { id: 'b', text: 'Karena tombol NC lebih murah di pasaran' },
      { id: 'c', text: 'Agar arus motor 3 fasa bisa langsung melewati tombol' },
      { id: 'd', text: 'Supaya lampu indikator selalu berkedip' },
    ],
    correctIds: ['a'],
    explanation: 'Pada kontak fisik NC, kondisi aman terus mengalirkan arus. Bila kabel putus, terminal longgar, atau tombol ditekan, aliran terputus seketika sehingga mesin aman (fail-safe).',
    xpValue: 12,
  },
  {
    id: 'q-w0-5',
    worldId: 0,
    lessonId: 'w0-l3',
    vendor: 'IEC',
    format: 'pilihan_ganda',
    difficulty: 'Dasar',
    prompt: 'Sensor manakah yang tepat untuk mendeteksi botol plastik bening berisi air di atas konveyor tanpa menyentuhnya?',
    options: [
      { id: 'a', text: 'Sensor kapasitif atau fotoelektrik mode polarized/background suppression' },
      { id: 'b', text: 'Sensor induktif logam standar' },
      { id: 'c', text: 'Thermal overload relay' },
      { id: 'd', text: 'Sekring kaca (fuse)' },
    ],
    correctIds: ['a'],
    explanation: 'Sensor induktif hanya mendeteksi benda logam. Untuk plastik/cairan non-logam, gunakan sensor kapasitif atau fotoelektrik yang sesuai.',
    xpValue: 12,
  },

  // WORLD 1: PLC Fundamentals & Architecture
  {
    id: 'q-w1-1',
    worldId: 1,
    lessonId: 'w1-l1',
    vendor: 'IEC',
    format: 'pilihan_ganda',
    difficulty: 'Pemula',
    prompt: 'Urutan yang benar dalam SATU siklus scan (Scan Cycle) PLC klasik adalah...',
    options: [
      { id: 'a', text: 'Baca Input Fisik → Eksekusi Program → Perbarui Output Fisik' },
      { id: 'b', text: 'Perbarui Output Fisik → Eksekusi Program → Baca Input Fisik' },
      { id: 'c', text: 'Eksekusi Program → Hapus Memori → Baca Input' },
      { id: 'd', text: 'Baca Analog Saja → Restart CPU → Kirim HMI' },
    ],
    correctIds: ['a'],
    explanation: 'CPU menyalin status input fisik ke Input Image Table, mengeksekusi seluruh jaringan program dari atas ke bawah, lalu menyalin Output Image Table ke modul output fisik.',
    xpValue: 12,
  },
  {
    id: 'q-w1-2',
    worldId: 1,
    lessonId: 'w1-l2',
    vendor: 'IEC',
    format: 'pilihan_ganda',
    difficulty: 'Dasar',
    prompt: 'Sebuah sensor proximity tipe PNP (3-kabel) mengeluarkan tegangan +24 VDC saat mendeteksi logam. Ke mana terminal Common (COM / 1M) kartu input digital PLC harus dihubungkan?',
    schematic: {
      id: 'sc-w1-2',
      title: 'Wiring Sensor PNP vs NPN ke Kartu Input PLC',
      kind: 'pnp_npn',
      caption: 'PNP mengeluarkan +24V sehingga kartu input bertipe Sinking (COM ke 0 VDC).',
    },
    options: [
      { id: 'a', text: 'Ke 0 VDC (Negatif) agar membentuk beda potensial saat sensor mengirim +24V' },
      { id: 'b', text: 'Ke +24 VDC (Positif) bersama kabel coklat' },
      { id: 'c', text: 'Ke fasa L1 220 VAC' },
      { id: 'd', text: 'Dibiarkan mengambang tanpa kabel' },
    ],
    correctIds: ['a'],
    explanation: 'Sensor PNP bersifat Sourcing (+24V). Agar arus dapat mengalir melewati LED optocoupler input PLC, sisi Common kartu input harus dihubungkan ke 0 VDC (Sinking).',
    xpValue: 15,
  },
  {
    id: 'q-w1-3',
    worldId: 1,
    lessonId: 'w1-l3',
    vendor: 'MITSUBISHI',
    format: 'pilihan_ganda',
    difficulty: 'Dasar',
    prompt: 'Pada PLC Mitsubishi FX3U / GX Works, sistem penomoran alamat fisik Input (X) dan Output (Y) menggunakan basis bilangan...',
    options: [
      { id: 'a', text: 'Oktal (X0–X7 lalu X10–X17, tanpa angka 8 dan 9)' },
      { id: 'b', text: 'Desimal murni (X0–X9 lalu X10)' },
      { id: 'c', text: 'Heksadesimal (X0–XF)' },
      { id: 'd', text: 'Romawi (XI, XII)' },
    ],
    correctIds: ['a'],
    explanation: 'Mitsubishi MELSEC FX series menggunakan alamat oktal untuk I/O fisik X dan Y. Tidak ada terminal bernama X8 atau X9!',
    xpValue: 15,
  },

  // WORLD 2: Ladder Logic From Zero
  {
    id: 'q-w2-1',
    worldId: 2,
    lessonId: 'w2-l1',
    instructionRef: 'NO',
    vendor: 'IEC',
    format: 'prediksi_output',
    difficulty: 'Pemula',
    prompt: 'Tentukan status akhir Q0.0 berdasarkan Ladder Diagram dan kondisi input yang diberikan.',
    initialConditions: [
      { label: 'I0.0', value: '1' },
      { label: 'I0.1', value: '0' },
    ],
    ladder: mkLadder('ld-w2-1', 'Logika Seri (AND)', [
      {
        id: 'n1',
        number: 1,
        title: 'Koil Q0.0 dari Dua Kontak Seri',
        elements: [
          { id: 'c1', kind: 'NO', address: 'I0.0', tag: 'SW_A' },
          { id: 'c2', kind: 'NO', address: 'I0.1', tag: 'SW_B' },
          { id: 'q1', kind: 'OUT', address: 'Q0.0', tag: 'LAMP' },
        ],
      },
    ]),
    options: [
      { id: 'a', text: 'Q0.0 = 0 (FALSE / MATI)' },
      { id: 'b', text: 'Q0.0 = 1 (TRUE / MENYALA)' },
    ],
    correctIds: ['a'],
    explanation: 'Kedua kontak NO dipasang seri (logika AND). Karena I0.1 = 0, jalur daya terputus di kontak I0.1 sehingga Q0.0 = 0.',
    xpValue: 12,
  },
  {
    id: 'q-w2-2',
    worldId: 2,
    lessonId: 'w2-l1',
    instructionRef: 'NC',
    vendor: 'IEC',
    format: 'prediksi_output',
    difficulty: 'Pemula',
    prompt: 'Perhatikan kontak NC I0.1! Apa nilai akhir Q0.0 setelah scan dieksekusi?',
    initialConditions: [
      { label: 'I0.0', value: '1' },
      { label: 'I0.1', value: '0' },
    ],
    ladder: mkLadder('ld-w2-2', 'Kontak NO dan NC Seri', [
      {
        id: 'n1',
        number: 1,
        title: 'Logika A AND NOT B',
        elements: [
          { id: 'c1', kind: 'NO', address: 'I0.0', tag: 'RUN_EN' },
          { id: 'c2', kind: 'NC', address: 'I0.1', tag: 'FAULT' },
          { id: 'q1', kind: 'OUT', address: 'Q0.0', tag: 'MOTOR' },
        ],
      },
    ]),
    options: [
      { id: 'a', text: 'Q0.0 = 1 (TRUE / MENYALA)' },
      { id: 'b', text: 'Q0.0 = 0 (FALSE / MATI)' },
    ],
    correctIds: ['a'],
    explanation: 'I0.0 = 1 membuat kontak NO menutup (TRUE). I0.1 = 0 membuat kontak NC juga menutup (TRUE). Keduanya TRUE sehingga Q0.0 = 1.',
    xpValue: 12,
  },
  {
    id: 'q-w2-3',
    worldId: 2,
    lessonId: 'w2-l2',
    instructionRef: 'OUT',
    vendor: 'IEC',
    format: 'lacak_eksekusi',
    difficulty: 'Dasar',
    prompt: 'Pada rangkaian Seal-In berikut: scan 1 I0.0=1 dan I0.1=0 (Q0.0 menyala). Pada scan 2 I0.0 dilepas menjadi 0 sementara I0.1 tetap 0. Berapakah status Q0.0 pada scan 2?',
    initialConditions: [
      { label: 'Q0.0 awal scan 2', value: '1' },
      { label: 'I0.0', value: '0 (dilepas)' },
      { label: 'I0.1', value: '0 (tidak ditekan)' },
    ],
    ladder: mkLadder('ld-w2-3', 'Rangkaian Seal-In Start-Stop', [
      {
        id: 'n1',
        number: 1,
        title: 'Self-Holding Motor',
        elements: [
          {
            id: 'br',
            kind: 'NO',
            branches: [
              [{ id: 'a', kind: 'NO', address: 'I0.0', tag: 'START' }],
              [{ id: 'b', kind: 'NO', address: 'Q0.0', tag: 'SEAL' }],
            ],
          },
          { id: 'stp', kind: 'NC', address: 'I0.1', tag: 'STOP' },
          { id: 'q', kind: 'OUT', address: 'Q0.0', tag: 'MOTOR' },
        ],
      },
    ]),
    options: [
      { id: 'a', text: 'Q0.0 tetap 1 karena jalur cabang bawah (Q0.0) mengalirkan daya' },
      { id: 'b', text: 'Q0.0 langsung mati ke 0 karena I0.0 = 0' },
      { id: 'c', text: 'Q0.0 berkedip setiap scan' },
    ],
    correctIds: ['a'],
    explanation: 'Walaupun cabang atas I0.0 terbuka, cabang bawah Q0.0 masih bernilai 1 dari hasil scan sebelumnya sehingga arus logika tetap melewati NC I0.1 menuju koil Q0.0.',
    xpValue: 15,
  },
  {
    id: 'q-w2-4',
    worldId: 2,
    lessonId: 'w2-l3',
    instructionRef: 'SET',
    vendor: 'IEC',
    format: 'prediksi_output',
    difficulty: 'Dasar',
    prompt: 'Kondisi awal M0.0 = 1. Jika saat ini I0.0 = 0 dan I0.1 = 0, berapakah nilai M0.0 setelah scan dieksekusi?',
    initialConditions: [
      { label: 'M0.0 awal', value: '1' },
      { label: 'I0.0 (SET)', value: '0' },
      { label: 'I0.1 (RST)', value: '0' },
    ],
    ladder: mkLadder('ld-w2-4', 'Pasangan SET dan RST', [
      {
        id: 'n1',
        number: 1,
        title: 'Latch',
        elements: [
          { id: 'c1', kind: 'NO', address: 'I0.0', tag: 'TRIG_SET' },
          { id: 's1', kind: 'SET', address: 'M0.0', tag: 'LATCH' },
        ],
      },
      {
        id: 'n2',
        number: 2,
        title: 'Unlatch',
        elements: [
          { id: 'c2', kind: 'NO', address: 'I0.1', tag: 'TRIG_RST' },
          { id: 'r1', kind: 'RST', address: 'M0.0', tag: 'LATCH' },
        ],
      },
    ]),
    options: [
      { id: 'a', text: 'M0.0 tetap 1' },
      { id: 'b', text: 'M0.0 berubah menjadi 0' },
    ],
    correctIds: ['a'],
    explanation: 'Koil SET tidak mereset bit saat inputnya FALSE. Karena I0.1 (RST) juga 0, maka M0.0 tetap mempertahankan nilainya yaitu 1.',
    xpValue: 15,
  },
  {
    id: 'q-w2-5',
    worldId: 2,
    lessonId: 'w2-l3',
    instructionRef: 'RST',
    vendor: 'IEC',
    format: 'lacak_eksekusi',
    difficulty: 'Menengah',
    prompt: 'Jika I0.0 (SET) = 1 DAN I0.1 (RST) = 1 secara bersamaan, berapakah nilai M0.0 yang dikirim ke scan berikutnya?',
    initialConditions: [
      { label: 'I0.0', value: '1' },
      { label: 'I0.1', value: '1' },
      { label: 'M0.0 awal', value: '0' },
    ],
    ladder: mkLadder('ld-w2-5', 'Prioritas SET vs RST Berdasarkan Urutan Scan', [
      {
        id: 'n1',
        number: 1,
        title: 'Set Dulu',
        elements: [
          { id: 'c1', kind: 'NO', address: 'I0.0' },
          { id: 's1', kind: 'SET', address: 'M0.0' },
        ],
      },
      {
        id: 'n2',
        number: 2,
        title: 'Reset Terakhir',
        elements: [
          { id: 'c2', kind: 'NO', address: 'I0.1' },
          { id: 'r1', kind: 'RST', address: 'M0.0' },
        ],
      },
    ]),
    options: [
      { id: 'a', text: 'M0.0 = 0 (Reset dominan karena dieksekusi paling akhir)' },
      { id: 'b', text: 'M0.0 = 1 (Set selalu menang di semua kondisi)' },
    ],
    correctIds: ['a'],
    explanation: 'Program dieksekusi berurutan dari atas ke bawah. Network 1 mengubah M0.0 = 1, lalu Network 2 segera menimpanya menjadi 0. Pola ini membuat kondisi Stop/Reset dominan (aman).',
    xpValue: 18,
  },

  // WORLD 3: Timers & Counters
  {
    id: 'q-w3-1',
    worldId: 3,
    lessonId: 'w3-l1',
    instructionRef: 'TON',
    vendor: 'IEC',
    format: 'interpretasi_timing',
    difficulty: 'Dasar',
    prompt: 'Amati timing diagram timer TON (PT = 3s) berikut. Pada detik ke-2 (t = 2s), sinyal IN tiba-tiba turun ke 0 lalu naik lagi ke 1 pada t = 3s. Kapan output Q pertama kali berubah ke 1?',
    timing: {
      id: 'tm-w3-1',
      title: 'TON (PT = 3 detik) dengan Gangguan Sinyal IN',
      timeLabels: ['0s', '1s', '2s', '3s', '4s', '5s', '6s'],
      signals: [
        { name: 'IN', label: 'Enable (IN)', kind: 'digital', color: '#1CB0F6', values: [1, 1, 0, 1, 1, 1, 1] },
        { name: 'ET', label: 'Elapsed (s)', kind: 'analog', color: '#FF9600', values: [0, 1, 0, 0, 1, 2, 3], maxVal: 3, unit: 's' },
        { name: 'Q', label: 'Output (Q)', kind: 'digital', color: '#58CC02', values: [0, 0, 0, 0, 0, 0, 1] },
      ],
      caption: 'TON bersifat non-retentif: begitu IN=0 pada t=2s, ET langsung kembali ke 0.',
    },
    options: [
      { id: 'a', text: 'Pada t = 6s (menghitung ulang dari 0 saat IN naik lagi di t = 3s)' },
      { id: 'b', text: 'Pada t = 4s (melanjutkan dari ET = 2s)' },
      { id: 'c', text: 'Pada t = 3s' },
    ],
    correctIds: ['a'],
    explanation: 'TON adalah timer non-retentif. Ketika IN turun ke 0 pada t = 2s, ET langsung di-reset ke 0. Sehingga saat IN aktif lagi di t = 3s, ia butuh 3 detik penuh hingga t = 6s.',
    xpValue: 16,
  },
  {
    id: 'q-w3-2',
    worldId: 3,
    lessonId: 'w3-l2',
    instructionRef: 'TOF',
    vendor: 'IEC',
    format: 'prediksi_output',
    difficulty: 'Dasar',
    prompt: 'Timer TOF memiliki PT = T#4S. Input IN sempat TRUE lalu pada t = 0 berubah menjadi FALSE. Berapakah status Q pada saat t = 2,5 detik setelah IN turun?',
    ladder: mkLadder('ld-w3-2', 'Timer Off-Delay TOF', [
      {
        id: 'n1',
        number: 1,
        title: 'Kipas Pendingin',
        elements: [
          { id: 'c1', kind: 'NO', address: 'I0.0', tag: 'HEATER' },
          { id: 't1', kind: 'TOF', instanceName: 'T2', operands: { PT: 'T#4S', Q: 'Q0.0' } },
        ],
      },
    ]),
    options: [
      { id: 'a', text: 'Q = 1 (masih menunggu ET mencapai 4 detik)' },
      { id: 'b', text: 'Q = 0 (langsung mati saat IN = 0)' },
    ],
    correctIds: ['a'],
    explanation: 'Pada TOF, output Q tetap TRUE selama masa tunda mati (ET < PT). Karena 2,5s < 4s, maka Q masih bernilai 1.',
    xpValue: 15,
  },
  {
    id: 'q-w3-3',
    worldId: 3,
    lessonId: 'w3-l3',
    instructionRef: 'CTU',
    vendor: 'IEC',
    format: 'hitung_register',
    difficulty: 'Dasar',
    prompt: 'Counter CTU memiliki PV = 5 dan CV awal = 0. Input sensor CU menyala (1) terus-menerus selama 20 scan cycle tanpa pernah turun ke 0. Berapakah nilai CV dan Q setelah scan ke-20?',
    ladder: mkLadder('ld-w3-3', 'Counter CTU', [
      {
        id: 'n1',
        number: 1,
        title: 'Hitung Kardus',
        elements: [
          { id: 'c1', kind: 'NO', address: 'I0.0', tag: 'SENS' },
          { id: 'ct', kind: 'CTU', instanceName: 'C1', operands: { PV: '5', R: 'I0.1', Q: 'Q0.0' } },
        ],
      },
    ]),
    options: [
      { id: 'a', text: 'CV = 1 dan Q = 0 (karena hanya ada 1 transisi naik 0 → 1)' },
      { id: 'b', text: 'CV = 20 dan Q = 1' },
      { id: 'c', text: 'CV = 5 dan Q = 1' },
    ],
    correctIds: ['a'],
    explanation: 'CTU mendeteksi rising edge (perubahan 0 → 1). Menahan input tetap TRUE selama 20 scan tetap hanya dihitung sebagai SATU pulsa.',
    xpValue: 16,
  },

  // WORLD 4: Data Manipulation & Math (MOV, ADD, SUB, MUL, DIV, CMP, EQU, GEQ, LIM, SCALE)
  {
    id: 'q-w4-1',
    worldId: 4,
    lessonId: 'w4-l1',
    instructionRef: 'MOV',
    vendor: 'MITSUBISHI',
    format: 'hitung_register',
    difficulty: 'Dasar',
    prompt: 'Perhatikan instruksi Mitsubishi MOV K100 D100 berikut. Sebelum X0 aktif, nilai D100 = 25. Jika X0 ditekan (1) lalu dilepas kembali menjadi 0, berapakah nilai akhir D100?',
    initialConditions: [
      { label: 'D100 awal', value: '25' },
      { label: 'X0', value: '0 → 1 → 0' },
    ],
    ladder: mkLadder(
      'ld-w4-1',
      'Transfer Data MOV K100 D100',
      [
        {
          id: 'n1',
          number: 1,
          title: 'Salin Konstanta Desimal 100 ke D100',
          elements: [
            { id: 'x0', kind: 'NO', address: 'X0', tag: 'BTN_SET' },
            { id: 'mv', kind: 'MOV', displaySymbol: 'MOV', operands: { SRC: 'K100', DST: 'D100' } },
          ],
        },
      ],
      'MITSUBISHI',
      'MELSEC FX3U / iQ-F',
      'GX Works'
    ),
    options: [
      { id: 'a', text: 'D100 = 100 (tetap tersimpan walaupun X0 kembali 0)' },
      { id: 'b', text: 'D100 = 0 (otomatis terhapus saat X0 = 0)' },
      { id: 'c', text: 'D100 = 125 (ditambahkan ke nilai lama)' },
    ],
    correctIds: ['a'],
    explanation: 'MOV menyalin nilai 100 ke D100 saat EN = TRUE. Ketika EN kembali FALSE, instruksi berhenti mengeksekusi namun TIDAK mengubah isi D100.',
    misconceptionByOption: {
      b: 'Berbeda dengan koil OUT yang kembali 0, register data mempertahankan nilai terakhirnya.',
      c: 'MOV menimpa nilai lama (bukan menjumlahkan). Untuk penjumlahan gunakan ADD.',
    },
    xpValue: 18,
  },
  {
    id: 'q-w4-2',
    worldId: 4,
    lessonId: 'w4-l2',
    instructionRef: 'ADD',
    vendor: 'IEC',
    format: 'hitung_register',
    difficulty: 'Menengah',
    prompt: 'Kondisi awal MW10 = 20. Operator menekan dan MENAHAN I0.0 = 1 selama 5 scan cycle berturut-turut. Perhatikan adanya kontak P_EDGE di depan blok ADD. Berapakah nilai MW10 setelah scan ke-5?',
    initialConditions: [
      { label: 'MW10 awal', value: '20' },
      { label: 'I0.0', value: '1 selama 5 scan' },
    ],
    ladder: mkLadder('ld-w4-2', 'ADD dengan One-Shot P_EDGE', [
      {
        id: 'n1',
        number: 1,
        title: 'Tambah 10 Sekali per Transisi Naik',
        elements: [
          { id: 'p1', kind: 'P_EDGE', address: 'I0.0', tag: 'PLUS_10' },
          { id: 'ad', kind: 'ADD', operands: { IN1: 'MW10', IN2: '10', OUT: 'MW10' } },
        ],
      },
    ]),
    options: [
      { id: 'a', text: 'MW10 = 30' },
      { id: 'b', text: 'MW10 = 70' },
      { id: 'c', text: 'MW10 = 20' },
    ],
    correctIds: ['a'],
    explanation: 'P_EDGE hanya mengalirkan pulsa TRUE pada scan ke-1 (transisi 0 → 1). Jadi ADD hanya dieksekusi sekali: 20 + 10 = 30.',
    xpValue: 20,
  },
  {
    id: 'q-w4-3',
    worldId: 4,
    lessonId: 'w4-l3',
    instructionRef: 'CMP',
    vendor: 'MITSUBISHI',
    format: 'lacak_eksekusi',
    difficulty: 'Menengah',
    prompt: 'Pada instruksi Mitsubishi CMP D0 K50 M10, diketahui D0 = 35 dan X0 = 1. Bit manakah yang akan bernilai 1?',
    initialConditions: [
      { label: 'X0', value: '1' },
      { label: 'D0', value: '35' },
      { label: 'Pembanding', value: 'K50' },
    ],
    ladder: mkLadder(
      'ld-w4-3',
      'CMP D0 K50 M10',
      [
        {
          id: 'n1',
          number: 1,
          title: 'Bandingkan D0 terhadap 50',
          elements: [
            { id: 'x0', kind: 'NO', address: 'X0' },
            { id: 'cm', kind: 'CMP', operands: { IN1: 'D0', IN2: 'K50', OUT: 'M10', OP: '==' } },
          ],
        },
      ],
      'MITSUBISHI',
      'MELSEC FX3U',
      'GX Works'
    ),
    options: [
      { id: 'a', text: 'M12 = 1 (karena D0 < K50)' },
      { id: 'b', text: 'M10 = 1 (karena D0 > K50)' },
      { id: 'c', text: 'M11 = 1 (karena D0 = K50)' },
    ],
    correctIds: ['a'],
    explanation: 'Aturan baku CMP S1 S2 D pada Mitsubishi: D (M10) = 1 jika S1 > S2; D+1 (M11) = 1 jika S1 = S2; D+2 (M12) = 1 jika S1 < S2.',
    xpValue: 20,
  },
  {
    id: 'q-w4-4',
    worldId: 4,
    lessonId: 'w4-l4',
    instructionRef: 'SCALE',
    vendor: 'SIEMENS',
    format: 'hitung_register',
    difficulty: 'Menengah',
    prompt: 'Modul analog Siemens membaca IW64 = 13824 dari rentang penuh 0–27648. Jika blok SCALE memetakan rentang ini ke 0–100 °C, berapakah nilai MD10?',
    initialConditions: [
      { label: 'IW64', value: '13824' },
      { label: 'IN_MIN .. IN_MAX', value: '0 .. 27648' },
      { label: 'OUT_MIN .. OUT_MAX', value: '0 .. 100 °C' },
    ],
    ladder: mkLadder(
      'ld-w4-4',
      'Linear Scaling Analog',
      [
        {
          id: 'n1',
          number: 1,
          title: 'Skala 0..27648 → 0..100 °C',
          elements: [
            {
              id: 'sc',
              kind: 'SCALE',
              operands: { IN: 'IW64', IN_MIN: '0', IN_MAX: '27648', OUT_MIN: '0', OUT_MAX: '100', OUT: 'MD10' },
            },
          ],
        },
      ],
      'SIEMENS',
      'S7-1200',
      'TIA Portal'
    ),
    options: [
      { id: 'a', text: '50,0 °C' },
      { id: 'b', text: '25,0 °C' },
      { id: 'c', text: '75,0 °C' },
      { id: 'd', text: '138,2 °C' },
    ],
    correctIds: ['a'],
    explanation: '13824 / 27648 = 0,5 (50%). Dikalikan rentang 0–100 °C menghasilkan tepat 50,0 °C.',
    xpValue: 20,
  },

  // CASE STUDY QUESTIONS (q-case-01 .. q-case-10)
  {
    id: 'q-case-01',
    worldId: 10,
    lessonId: 'w10-l1',
    instructionRef: 'OUT',
    vendor: 'IEC',
    format: 'cari_bug',
    difficulty: 'Pemula',
    prompt: '[Studi Kasus CS-01] Konveyor hanya jalan saat tombol START ditekan dan langsung mati saat dilepas. Perbaikan apa yang tepat?',
    options: [
      { id: 'a', text: 'Tambahkan kontak NO (Q0.0) paralel dengan PB_START (I0.0) sebagai jalur seal-in' },
      { id: 'b', text: 'Ganti kontak NC I0.1 menjadi kontak NO' },
      { id: 'c', text: 'Ganti koil Q0.0 dengan timer TON' },
    ],
    correctIds: ['a'],
    explanation: 'Kontak bantu NO Q0.0 yang dipasang paralel dengan tombol Start mengunci arus logika setelah tombol Start dilepas.',
    xpValue: 25,
  },
  {
    id: 'q-case-02',
    worldId: 10,
    lessonId: 'w10-l1',
    instructionRef: 'OUT',
    vendor: 'IEC',
    format: 'diagnosis_mesin',
    difficulty: 'Dasar',
    prompt: '[Studi Kasus CS-02] Pada mode Manual (I0.0=1, I0.1=0), mengapa pompa Q0.0 tetap mati?',
    options: [
      { id: 'a', text: 'Double Coil: Network 2 menimpa nilai Q0.0 menjadi 0 sebelum pembaruan output fisik' },
      { id: 'b', text: 'CPU PLC rusak total' },
      { id: 'c', text: 'Input I0.0 tidak terbaca saat mode Manual' },
    ],
    correctIds: ['a'],
    explanation: 'Pada siklus scan PLC, alamat Q0.0 yang ditulis dua kali akan mengikuti hasil evaluasi rung terakhir (Last Rung Wins). Gabungkan kedua kondisi secara paralel (OR).',
    xpValue: 25,
  },
  {
    id: 'q-case-03',
    worldId: 10,
    lessonId: 'w10-l1',
    instructionRef: 'P_EDGE',
    vendor: 'SIEMENS',
    format: 'cari_bug',
    difficulty: 'Menengah',
    prompt: '[Studi Kasus CS-03] Mengapa register MW10 melonjak ratusan kali hanya dari 1 benda di depan sensor?',
    options: [
      { id: 'a', text: 'Instruksi ADD dieksekusi di setiap scan selama I0.0=1 karena tidak memakai P_EDGE / One-Shot' },
      { id: 'b', text: 'Kabel sensor terlalu pendek' },
      { id: 'c', text: 'Nilai konstan 1 harus diganti 0' },
    ],
    correctIds: ['a'],
    explanation: 'Tambahkan deteksi rising edge (P_TRIG / ONS / P_EDGE) di depan ADD agar penjumlahan hanya terjadi tepat 1 kali saat benda tiba.',
    xpValue: 30,
  },
  {
    id: 'q-case-04',
    worldId: 10,
    lessonId: 'w10-l2',
    instructionRef: 'TON',
    vendor: 'MITSUBISHI',
    format: 'hitung_register',
    difficulty: 'Menengah',
    prompt: '[Studi Kasus CS-04] Agar timer Mitsubishi T0 (basis 100 ms) menunda tepat 3,0 detik, konstanta K apa yang seharusnya diisi?',
    options: [
      { id: 'a', text: 'K30 (30 × 100 ms = 3,0 detik)' },
      { id: 'b', text: 'K300 (300 × 100 ms = 30 detik)' },
      { id: 'c', text: 'K3 (3 × 100 ms = 0,3 detik)' },
    ],
    correctIds: ['a'],
    explanation: 'Timer T0–T199 pada FX series memiliki basis waktu 100 ms, sehingga 3 detik = 3000 ms / 100 ms = K30.',
    xpValue: 25,
  },
  {
    id: 'q-case-05',
    worldId: 10,
    lessonId: 'w10-l2',
    instructionRef: 'SCALE',
    vendor: 'SIEMENS',
    format: 'diagnosis_mesin',
    difficulty: 'Lanjut',
    prompt: '[Studi Kasus CS-05] Apa langkah pengaman terpenting saat memakai transmitter 4–20 mA untuk mencegah pemanas menyala liar ketika kabel putus?',
    options: [
      { id: 'a', text: 'Tambahkan deteksi wire-break (arus < 3,6 mA / raw rendah) yang memicu alarm dan mematikan output heater' },
      { id: 'b', text: 'Hapus blok SCALE agar nilai selalu mentah' },
      { id: 'c', text: 'Ubah tipe data menjadi string' },
    ],
    correctIds: ['a'],
    explanation: 'Keunggulan utama 4–20 mA adalah Live Zero: nilai di bawah 4 mA menandakan gangguan sensor atau kabel putus sehingga PLC harus segera masuk mode aman.',
    xpValue: 30,
  },
  {
    id: 'q-case-06',
    worldId: 10,
    lessonId: 'w10-l2',
    instructionRef: 'DIV',
    vendor: 'ALLEN_BRADLEY',
    format: 'cari_bug',
    difficulty: 'Lanjut',
    prompt: '[Studi Kasus CS-06] Instruksi pengaman apa yang wajib dipasang tepat sebelum blok DIV(MW0, MW4, MW6)?',
    options: [
      { id: 'a', text: 'NEQ(MW4, 0) atau GRT(MW4, 0)' },
      { id: 'b', text: 'EQU(MW4, 0)' },
      { id: 'c', text: 'Koil SET pada Q0.0' },
    ],
    correctIds: ['a'],
    explanation: 'Memastikan pembagi tidak sama dengan nol (NEQ) sebelum DIV mencegah arithmetic fault dan crash kalkulasi.',
    xpValue: 30,
  },
  {
    id: 'q-case-07',
    worldId: 10,
    lessonId: 'w10-l2',
    instructionRef: 'NC',
    vendor: 'IEC',
    format: 'diagnosis_mesin',
    difficulty: 'Dasar',
    prompt: '[Studi Kasus CS-07] Selain kontak interlock NC silang di program PLC, lapisan pengaman apa yang WAJIB ada pada rangkaian motor Forward-Reverse nyata?',
    options: [
      { id: 'a', text: 'Interlock elektrik (kontak bantu NC pada jalur koil kontaktor) dan interlock mekanik antar kontaktor' },
      { id: 'b', text: 'Menambahkan delay timer saja sudah cukup tanpa pengaman fisik' },
      { id: 'c', text: 'Mengganti kabel motor dengan warna biru' },
    ],
    correctIds: ['a'],
    explanation: 'Jika salah satu kontaktor mengalami contact welding (lengket), software tidak dapat mencegah hubung singkat antar fasa — wajib ada interlock mekanik dan elektrik!',
    xpValue: 25,
  },
  {
    id: 'q-case-08',
    worldId: 10,
    lessonId: 'w10-l3',
    instructionRef: 'CMP',
    vendor: 'MITSUBISHI',
    format: 'diagnosis_mesin',
    difficulty: 'Lanjut',
    prompt: '[Studi Kasus CS-08] Setelah menjalankan CMP D0 K500 M10, bit internal mana saja yang otomatis dikuasai oleh instruksi tersebut?',
    options: [
      { id: 'a', text: 'M10 (lebih besar), M11 (sama dengan), dan M12 (lebih kecil)' },
      { id: 'b', text: 'Hanya M10 saja' },
      { id: 'c', text: 'M0 sampai M10' },
    ],
    correctIds: ['a'],
    explanation: 'Instruksi CMP Mitsubishi selalu memesan 3 alamat bit berurutan mulai dari operand D.',
    xpValue: 30,
  },
  {
    id: 'q-case-09',
    worldId: 10,
    lessonId: 'w10-l3',
    instructionRef: 'PID',
    vendor: 'SIEMENS',
    format: 'diagnosis_mesin',
    difficulty: 'Ahli',
    prompt: '[Studi Kasus CS-09] Mengapa PID_Compact harus dipanggil di Cyclic Interrupt OB30 dan bukan di program utama OB1?',
    options: [
      { id: 'a', text: 'Agar interval sampling Δt konstan sehingga perhitungan Integral dan Derivatif stabil dan presisi' },
      { id: 'b', text: 'Karena OB1 tidak bisa membaca register REAL' },
      { id: 'c', text: 'Untuk menghemat lampu LED pada panel' },
    ],
    correctIds: ['a'],
    explanation: 'Aksi Integral dan Derivatif bergantung langsung pada selang waktu Δt. Scan time OB1 yang fluktuatif membuat tuning PID gagal.',
    xpValue: 35,
  },
  {
    id: 'q-case-10',
    worldId: 10,
    lessonId: 'w10-l3',
    vendor: 'SCHNEIDER',
    format: 'diagnosis_mesin',
    difficulty: 'Ahli',
    prompt: '[Studi Kasus CS-10] Pada jaringan Modbus RTU RS-485, master memakai 9600-8E1 sementara Slave 3 memakai 9600-8N1. Apa akibat langsungnya?',
    options: [
      { id: 'a', text: 'Slave 3 gagal merespons (Timeout/Framing Error) karena ketidaksesuaian bit parity' },
      { id: 'b', text: 'Slave 3 tetap terbaca namun dua kali lebih lambat' },
      { id: 'c', text: 'Semua slave lain ikut berubah menjadi 8N1 otomatis' },
    ],
    correctIds: ['a'],
    explanation: 'Setiap node pada bus serial RS-485 wajib memiliki baud rate, jumlah bit data, parity, dan stop bit yang persis sama.',
    xpValue: 35,
  },
];

// ---------- DETERMINISTIC GENERATOR TO BUILD 160+ RICH VISUAL QUESTIONS ----------
function generateStructuredQuestions(): PlcQuestion[] {
  const list: PlcQuestion[] = [];

  // 1) World 0 — Electrical & Sensor drills (12 questions)
  const w0Topics: Array<[string, string, string, string[], string]> = [
    ['Tegangan 3 fasa antar fasa (line-to-line) di jaringan industri Indonesia standar umumnya adalah...', '380–400 VAC', '24 VDC', ['380–400 VAC', '12 VAC', '110 VDC', '48 VAC'], 'Sistem distribusi 3 fasa 50 Hz di Indonesia memakai 220/230 V fasa-netral dan 380/400 V fasa-fasa.'],
    ['Daya nyata motor DC dengan tegangan 24 V dan arus 2,5 A (P = V × I) adalah...', '60 Watt', '26,5 Watt', ['60 Watt', '26,5 Watt', '9,6 Watt', '120 Watt'], 'Hukum daya DC: P = V × I = 24 × 2,5 = 60 W.'],
    ['Kontak bantu pada kontaktor berlabel nomor 13–14 menurut standar IEC menandakan...', 'Kontak Normally Open (NO)', 'Kontak Normally Closed (NC)', ['Kontak Normally Open (NO)', 'Kontak Normally Closed (NC)', 'Terminal Koil A1-A2', 'Terminal Grounding'], 'Digit akhir 3-4 selalu berarti NO (seperti 13-14, 23-24), sedangkan 1-2 menandakan NC (11-12, 21-22).'],
    ['Kontak bantu berlabel 95–96 pada Thermal Overload Relay merupakan...', 'Kontak NC untuk memutus rangkaian kontrol saat trip', 'Kontak daya utama motor', ['Kontak NC untuk memutus rangkaian kontrol saat trip', 'Kontak NO lampu start', 'Input analog 4-20 mA', 'Port komunikasi'], 'Terminal 95-96 adalah kontak NC yang membuka saat overload trip; 97-98 adalah kontak NO untuk sinyal lampu/alarm trip.'],
    ['Sensor induktif paling andal digunakan untuk mendeteksi target berbahan...', 'Logam (besi, baja, aluminium)', 'Plastik bening', ['Logam (besi, baja, aluminium)', 'Kayu kering', 'Kaca tipis', 'Air murni'], 'Sensor induktif memanfaatkan medan elektromagnetik yang hanya terganggu oleh material logam konduktif.'],
    ['Tujuan utama memasang Control Transformer (trafo kontrol) di dalam panel listrik adalah...', 'Mengisolasi dan menurunkan tegangan suplai ke tegangan kontrol yang aman', 'Meningkatkan frekuensi dari 50 Hz menjadi 500 Hz', ['Mengisolasi dan menurunkan tegangan suplai ke tegangan kontrol yang aman', 'Menggantikan fungsi PLC CPU', 'Mengukur berat produk'], 'Trafo kontrol menyediakan isolasi galvanis dan tegangan aman untuk rangkaian kontaktor/relay.'],
    ['Fungsi utama rotary encoder inkremental pada poros motor atau konveyor adalah...', 'Mengubah putaran mekanis menjadi pulsa digital untuk posisi dan kecepatan', 'Menurunkan arus start motor', ['Mengubah putaran mekanis menjadi pulsa digital untuk posisi dan kecepatan', 'Menjaga suhu panel tetap dingin', 'Memutus arus hubung singkat'], 'Encoder menghasilkan deretan pulsa (kanal A/B) yang dihitung modul High-Speed Counter (HSC) PLC.'],
    ['Aktuator pneumatic solenoid valve 5/2 paling umum digunakan untuk mengendalikan...', 'Silinder kerja ganda (double-acting cylinder)', 'Motor induksi 3 fasa 15 kW', ['Silinder kerja ganda (double-acting cylinder)', 'Sensor suhu RTD', 'Lampu tower LED'], 'Katup 5/2 memiliki 5 port dan 2 posisi untuk mengalirkan dan membuang udara tekan bolak-balik pada silinder kerja ganda.'],
    ['Tombol berwarna merah jenis jamur (mushroom head) pada panel mesin adalah...', 'Emergency Stop (E-Stop)', 'Tombol Reset Lampu', ['Emergency Stop (E-Stop)', 'Tombol Start Normal', 'Selektor Auto/Manual'], 'Standar IEC 60204-1 menetapkan tombol E-Stop berbentuk kepala jamur merah dengan latar kuning dan mekanisme latching.'],
    ['Jika dua lampu indikator 24 VDC dipasang paralel pada sumber 24 VDC, tegangan di masing-masing lampu adalah...', '24 VDC pada kedua lampu', '12 VDC dibagi dua', ['24 VDC pada kedua lampu', '48 VDC', '0 VDC'], 'Pada rangkaian paralel, setiap cabang menerima tegangan sumber penuh yang sama.'],
    ['Resistansi ekivalen dua resistor 100 Ω yang dipasang SERI adalah...', '200 Ω', '50 Ω', ['200 Ω', '50 Ω', '100 Ω', '10 Ω'], 'R_total seri = R1 + R2 = 100 + 100 = 200 Ω.'],
    ['Terminal koil elektromagnetik pada kontaktor IEC standar diberi penanda...', 'A1 dan A2', 'L1, L2, L3', ['A1 dan A2', 'L1, L2, L3', 'T1, T2, T3', 'PE / GND'], 'A1 dan A2 adalah terminal koil penggerak kontaktor; L1-L3 adalah daya masuk dan T1-T3 adalah daya keluar ke motor.'],
  ];
  w0Topics.forEach(([prompt, correct, _alt, opts, exp], idx) => {
    const lessonId = idx < 4 ? 'w0-l1' : idx < 8 ? 'w0-l2' : 'w0-l3';
    list.push({
      id: `q-w0-g${idx + 1}`,
      worldId: 0,
      lessonId,
      vendor: 'IEC',
      format: 'pilihan_ganda',
      difficulty: idx < 6 ? 'Pemula' : 'Dasar',
      prompt,
      options: opts.map((text, oi) => ({ id: String.fromCharCode(97 + oi), text })),
      correctIds: ['a'],
      explanation: exp,
      xpValue: 10,
    });
  });

  // 2) World 1 — PLC Architecture & Wiring (12 questions)
  const w1Topics: Array<[string, string[], string]> = [
    ['Apa keunggulan terbesar PLC dibanding panel kontrol relay konvensional ketika terjadi perubahan logika produksi?', ['Perubahan cukup dilakukan melalui software tanpa membongkar ulang banyak kabel panel', 'PLC tidak memerlukan listrik sama sekali', 'PLC menggantikan semua motor listrik', 'Kabel sensor tidak perlu dihubungkan'], 'Logika terprogram (soft-wired) jauh lebih fleksibel, ringkas, dan mudah didiagnosis dibanding ratusan relay fisik.'],
    ['Sensor NPN (Sinking) menghubungkan kabel sinyal ke 0 VDC saat aktif. Maka terminal Common kartu input PLC harus dihubungkan ke...', ['+24 VDC (kartu tipe Sourcing)', '0 VDC juga', 'Ground gedung saja', '220 VAC'], 'Arus perlu mengalir dari +24V (COM kartu) melewati LED input menuju 0V (transistor NPN sensor).'],
    ['Apa perbedaan utama Output Relay vs Output Transistor pada PLC?', ['Transistor sangat cepat untuk PWM/pulsing (DC saja), sedangkan Relay bisa switching AC/DC tetapi lebih lambat dan punya umur mekanik', 'Relay lebih cepat dari transistor untuk servo', 'Transistor langsung mengendalikan motor 3 fasa 10 kW', 'Tidak ada perbedaan sama sekali'], 'Pilih transistor untuk pulsa cepat stepper/servo & frekuensi switching tinggi; pilih relay untuk beban AC atau isolasi beban campuran kecil.'],
    ['Pada Siemens S7-1200/1500, area memori manakah yang umum digunakan untuk menyimpan variabel proses terstruktur & instance timer?', ['Data Block (DB)', 'Input Image Table (%I)', 'Output Image Table (%Q)', 'Kabel Ethernet'], 'Data Block (DB) menyimpan variabel terstruktur, array, resep, dan data instansi Function Block (FB).'],
    ['Apa arti bit pertama %M0.0 pada Siemens atau M0 pada Mitsubishi?', ['Bit memori internal (flag bantu) tanpa terminal fisik di luar PLC', 'Terminal output 24 VDC untuk motor', 'Input sensor suhu analog', 'Port Modbus RS-485'], 'Memori internal (M) hanya ada di dalam RAM/retentive memory CPU untuk menyimpan status logika sementara.'],
    ['Mengapa kabel sinyal analog 4–20 mA harus dipisahkan dari kabel daya motor VFD (inverter)?', ['Untuk mencegah gangguan interferensi elektromagnetik (EMI/noise) yang mengacaukan pembacaan sensor', 'Agar warna kabel mudah dilihat', 'Supaya daya motor bertambah', 'Karena kabel analog lebih panas'], 'Arus switching tinggi pada kabel VFD menginduksi tegangan noise pada kabel sinyal lemah jika dipasang berdampingan.'],
    ['Kartu Input Digital menerima sinyal dari perangkat lapangan bertipe...', ['Biner ON/OFF (24 VDC atau 0 VDC)', 'Arus kontinu 4–20 mA', 'Pulsa komunikasi Modbus TCP', 'Tegangan 3 fasa 380 VAC langsung'], 'Digital Input (DI) hanya mengenali dua keadaan logika: 1 (HIGH) atau 0 (LOW).'],
    ['Pada Allen-Bradley Studio 5000, instruksi XIC (Examine If Closed) bernilai TRUE apabila...', ['Tag bit yang dirujuk bernilai 1', 'Tag bit yang dirujuk bernilai 0', 'PLC dalam mode Program', 'Kabel USB dilepas'], 'XIC bekerja persis seperti kontak NO IEC: TRUE jika bit memori bernilai 1.'],
    ['Pada Omron CP1E/CP2E, instruksi LD NOT 0.00 akan bernilai TRUE jika...', ['Bit input 0.00 bernilai 0', 'Bit input 0.00 bernilai 1', 'Register D0 bernilai 100', 'Output 100.00 aktif'], 'LD NOT adalah kontak Normally Closed (NC) pada notasi Omron.'],
    ['Mengapa ground panel (PE) wajib dihubungkan dengan baik pada instalasi PLC?', ['Menyediakan jalur aman arus bocor serta membuang gangguan noise elektromagnetik (shielding)', 'Agar timer berjalan lebih cepat', 'Untuk menggantikan kabel Netral 220V', 'Tidak perlu jika memakai 24 VDC'], 'Grounding dan bonding yang baik melindungi manusia sekaligus menjaga stabilitas sinyal elektronik PLC.'],
    ['Jika CPU PLC memiliki status "Watchdog Timeout Fault", artinya...', ['Satu siklus scan melebihi batas waktu maksimum yang diizinkan (misal akibat infinite loop)', 'Sensor fotoelektrik kotor', 'Lampu hijau panel putus', 'Password HMI salah'], 'Watchdog memastikan program PLC selalu selesai tepat waktu dan responsif.'],
    ['Apa tujuan dari modul ekspansi (Expansion I/O Module) pada PLC modular?', ['Menambah jumlah kanal DI, DO, AI, AO, atau komunikasi sesuai kebutuhan mesin', 'Menambah daya motor listrik', 'Menggantikan UPS pabrik', 'Menghapus password program'], 'PLC modular memungkinkan konfigurasi I/O disesuaikan dengan skala pabrik.'],
  ];
  w1Topics.forEach(([prompt, opts, exp], idx) => {
    const lessonId = idx < 4 ? 'w1-l1' : idx < 8 ? 'w1-l2' : 'w1-l3';
    list.push({
      id: `q-w1-g${idx + 1}`,
      worldId: 1,
      lessonId,
      vendor: idx === 7 ? 'ALLEN_BRADLEY' : idx === 8 ? 'OMRON' : 'IEC',
      format: 'pilihan_ganda',
      difficulty: idx < 6 ? 'Pemula' : 'Dasar',
      prompt,
      options: opts.map((text, oi) => ({ id: String.fromCharCode(97 + oi), text })),
      correctIds: ['a'],
      explanation: exp,
      xpValue: 12,
    });
  });

  // 3) World 2 — 16 Deterministic Ladder Diagram Evaluation Drills (NO/NC/AND/OR/NOT/Double-Coil)
  const w2Cases: Array<{ a: boolean; b: boolean; c: boolean; op: 'AND' | 'OR' | 'NAND_SER' }> = [
    { a: true, b: true, c: false, op: 'AND' },
    { a: true, b: false, c: true, op: 'AND' },
    { a: false, b: true, c: true, op: 'OR' },
    { a: false, b: false, c: false, op: 'OR' },
    { a: true, b: false, c: false, op: 'NAND_SER' },
    { a: true, b: true, c: false, op: 'NAND_SER' },
    { a: false, b: false, c: false, op: 'NAND_SER' },
    { a: true, b: false, c: true, op: 'NAND_SER' },
    { a: true, b: true, c: true, op: 'AND' },
    { a: false, b: true, c: false, op: 'OR' },
    { a: true, b: false, c: false, op: 'OR' },
    { a: false, b: false, c: true, op: 'AND' },
    { a: true, b: true, c: true, op: 'NAND_SER' },
    { a: true, b: false, c: true, op: 'OR' },
    { a: false, b: true, c: false, op: 'AND' },
    { a: false, b: false, c: true, op: 'NAND_SER' },
  ];
  w2Cases.forEach((tc, idx) => {
    const qVal =
      tc.op === 'AND'
        ? tc.a && tc.b && !tc.c
        : tc.op === 'OR'
          ? (tc.a || tc.b) && !tc.c
          : tc.a && !tc.b && !tc.c;
    const netElements: LadderProgram['networks'][number]['elements'] =
      tc.op === 'OR'
        ? [
            {
              id: `br-${idx}`,
              kind: 'NO',
              branches: [
                [{ id: `a-${idx}`, kind: 'NO', address: 'I0.0', tag: 'A' }],
                [{ id: `b-${idx}`, kind: 'NO', address: 'I0.1', tag: 'B' }],
              ],
            },
            { id: `c-${idx}`, kind: 'NC', address: 'I0.2', tag: 'C' },
            { id: `q-${idx}`, kind: 'OUT', address: 'Q0.0', tag: 'OUT' },
          ]
        : [
            { id: `a-${idx}`, kind: 'NO', address: 'I0.0', tag: 'A' },
            { id: `b-${idx}`, kind: tc.op === 'AND' ? 'NO' : 'NC', address: 'I0.1', tag: 'B' },
            { id: `c-${idx}`, kind: 'NC', address: 'I0.2', tag: 'C' },
            { id: `q-${idx}`, kind: 'OUT', address: 'Q0.0', tag: 'OUT' },
          ];

    list.push({
      id: `q-w2-g${idx + 1}`,
      worldId: 2,
      lessonId: idx < 6 ? 'w2-l1' : idx < 11 ? 'w2-l2' : 'w2-l3',
      instructionRef: tc.op === 'NAND_SER' ? 'NC' : 'NO',
      vendor: 'IEC',
      format: 'prediksi_output',
      difficulty: idx < 6 ? 'Pemula' : 'Dasar',
      prompt: `Latihan Ladder #${idx + 1}: Dengan kondisi input di bawah ini, tentukan status akhir koil Q0.0!`,
      initialConditions: [
        { label: 'I0.0 (A)', value: tc.a ? '1' : '0' },
        { label: 'I0.1 (B)', value: tc.b ? '1' : '0' },
        { label: 'I0.2 (C)', value: tc.c ? '1' : '0' },
      ],
      ladder: mkLadder(`ld-w2-g${idx}`, `Jaringan Kombinasi ${tc.op}`, [
        { id: `n-${idx}`, number: 1, title: `Evaluasi ${tc.op}`, elements: netElements },
      ]),
      options: qVal
        ? [
            { id: 'a', text: 'Q0.0 = 1 (TRUE / MENYALA)' },
            { id: 'b', text: 'Q0.0 = 0 (FALSE / MATI)' },
          ]
        : [
            { id: 'a', text: 'Q0.0 = 0 (FALSE / MATI)' },
            { id: 'b', text: 'Q0.0 = 1 (TRUE / MENYALA)' },
          ],
      correctIds: ['a'],
      explanation: `Evaluasi: I0.0=${tc.a ? 1 : 0}, I0.1=${tc.b ? 1 : 0}, I0.2=${tc.c ? 1 : 0}. Jalur daya logika menghasilkan Q0.0 = ${qVal ? '1 (TRUE)' : '0 (FALSE)'}.`,
      xpValue: 14,
    });
  });

  // 4) World 3 — 16 Timer & Counter Calculations (TON / TOF / TP / RTO / CTU / CTD)
  for (let i = 0; i < 16; i++) {
    const isTimer = i < 10;
    if (isTimer) {
      const pt = (i % 5 + 2) * 1000; // 2s..6s
      const elapsed = i % 2 === 0 ? pt + 500 : pt - 1000;
      const done = elapsed >= pt;
      const kind = i < 6 ? 'TON' : i < 8 ? 'TOF' : 'RTO';
      const qState = kind === 'TOF' ? !done : done;
      list.push({
        id: `q-w3-g${i + 1}`,
        worldId: 3,
        lessonId: i < 6 ? 'w3-l1' : i < 10 ? 'w3-l2' : 'w3-l3',
        instructionRef: kind,
        vendor: i % 3 === 0 ? 'SIEMENS' : 'IEC',
        format: 'prediksi_output',
        difficulty: i < 6 ? 'Dasar' : 'Menengah',
        prompt:
          kind === 'TOF'
            ? `Timer TOF T${i} (PT = ${pt / 1000}s) sebelumnya aktif (Q=1). Saat ini input IN baru saja turun ke 0 selama ${elapsed / 1000}s. Berapakah status Q?`
            : `Timer ${kind} T${i} (PT = ${pt / 1000}s) menerima input IN = 1 terus-menerus selama ${elapsed / 1000}s. Berapakah nilai ET dan Q?`,
        ladder: mkLadder(`ld-w3-g${i}`, `Evaluasi ${kind} T${i}`, [
          {
            id: `n-${i}`,
            number: 1,
            title: `Timer ${kind}`,
            elements: [
              { id: `c-${i}`, kind: 'NO', address: 'I0.0', tag: 'TRIG' },
              {
                id: `t-${i}`,
                kind,
                instanceName: `T${i}`,
                operands: { PT: `T#${pt / 1000}S`, Q: 'Q0.0' },
              },
            ],
          },
        ]),
        options: [
          {
            id: 'a',
            text:
              kind === 'TOF'
                ? `Q = ${qState ? '1' : '0'} (karena waktu tunda mati ${elapsed >= pt ? 'sudah selesai' : 'belum habis'})`
                : `ET = ${Math.min(pt, elapsed) / 1000}s, Q = ${qState ? '1' : '0'}`,
          },
          {
            id: 'b',
            text:
              kind === 'TOF'
                ? `Q = ${!qState ? '1' : '0'}`
                : `ET = ${Math.min(pt, elapsed) / 1000}s, Q = ${!qState ? '1' : '0'}`,
          },
          { id: 'c', text: `ET = ${pt * 2 / 1000}s, Q = 1` },
        ],
        correctIds: ['a'],
        explanation:
          kind === 'TOF'
            ? `Pada TOF, Q tetap 1 selama waktu sejak IN→0 kurang dari PT (${pt / 1000}s). Pada ${elapsed / 1000}s, Q = ${qState ? 1 : 0}.`
            : `Pada ${kind}, ET terakumulasi dibatasi maksimum PT (${pt / 1000}s), dan Q aktif bila ET ≥ PT. Hasil: Q = ${qState ? 1 : 0}.`,
        xpValue: 16,
      });
    } else {
      const pv = (i - 8) * 2; // 4, 6, 8...
      const pulses = i % 2 === 0 ? pv : pv - 1;
      const qState = pulses >= pv;
      list.push({
        id: `q-w3-g${i + 1}`,
        worldId: 3,
        lessonId: 'w3-l3',
        instructionRef: 'CTU',
        vendor: 'IEC',
        format: 'hitung_register',
        difficulty: 'Menengah',
        prompt: `Counter CTU C${i} (PV = ${pv}) mulai dari CV = 0 dan Reset I0.1 = 0. Sensor I0.0 memberikan tepat ${pulses} pulsa naik (0→1→0). Berapakah nilai CV dan Q?`,
        ladder: mkLadder(`ld-w3-g${i}`, `CTU Pulsa ${pulses}/${pv}`, [
          {
            id: `n-${i}`,
            number: 1,
            title: `Hitung ${pv} Benda`,
            elements: [
              { id: `c-${i}`, kind: 'NO', address: 'I0.0', tag: 'SENS' },
              { id: `ct-${i}`, kind: 'CTU', instanceName: `C${i}`, operands: { PV: String(pv), R: 'I0.1', Q: 'Q0.0' } },
            ],
          },
        ]),
        options: [
          { id: 'a', text: `CV = ${pulses}, Q = ${qState ? '1' : '0'}` },
          { id: 'b', text: `CV = ${pulses}, Q = ${!qState ? '1' : '0'}` },
          { id: 'c', text: `CV = 0, Q = 0` },
        ],
        correctIds: ['a'],
        explanation: `Setiap transisi naik menambah CV sebesar 1 (total ${pulses}). Karena ${pulses} ${qState ? '≥' : '<'} ${pv}, maka Q = ${qState ? 1 : 0}.`,
        xpValue: 16,
      });
    }
  }

  // 5) World 4 — 36 DEEP Data Manipulation, Math, Compare, and Scaling Exercises!
  // 5a: MOV (8)
  const movVals = [10, 45, 100, 250, 500, 75, 1200, 0];
  movVals.forEach((val, idx) => {
    const en = idx % 3 !== 2;
    const oldDst = 33;
    const finalDst = en ? val : oldDst;
    const vendor: VendorId = idx % 2 === 0 ? 'MITSUBISHI' : 'SIEMENS';
    const srcText = vendor === 'MITSUBISHI' ? `K${val}` : String(val);
    const dstText = vendor === 'MITSUBISHI' ? `D${100 + idx}` : `MW${10 + idx * 2}`;
    list.push({
      id: `q-w4-mov-${idx + 1}`,
      worldId: 4,
      lessonId: 'w4-l1',
      instructionRef: 'MOV',
      vendor,
      format: 'hitung_register',
      difficulty: idx < 4 ? 'Dasar' : 'Menengah',
      prompt: `Instruksi ${vendor === 'MITSUBISHI' ? 'MOV' : 'MOVE'}: Nilai awal ${dstText} = ${oldDst}. Kondisi kontak EN = ${en ? '1 (TRUE)' : '0 (FALSE)'}. Berapakah nilai akhir ${dstText}?`,
      initialConditions: [
        { label: 'EN (I0.0)', value: en ? '1' : '0' },
        { label: `${dstText} awal`, value: String(oldDst) },
        { label: 'Sumber (SRC)', value: srcText },
      ],
      ladder: mkLadder(
        `ld-w4-mov-${idx}`,
        `MOV ${srcText} → ${dstText}`,
        [
          {
            id: `n-${idx}`,
            number: 1,
            title: 'Transfer Nilai',
            elements: [
              { id: `c-${idx}`, kind: 'NO', address: 'I0.0', tag: 'TRIG' },
              { id: `m-${idx}`, kind: 'MOV', operands: { SRC: srcText, DST: dstText } },
            ],
          },
        ],
        vendor
      ),
      options: [
        { id: 'a', text: `${dstText} = ${finalDst}` },
        { id: 'b', text: `${dstText} = ${en ? oldDst : val}` },
        { id: 'c', text: `${dstText} = ${oldDst + val}` },
      ],
      correctIds: ['a'],
      explanation: en
        ? `Karena EN = 1, nilai ${val} disalin ke ${dstText} dan menimpa nilai lama (${oldDst}).`
        : `Karena EN = 0, instruksi MOV tidak dieksekusi sehingga ${dstText} tetap bernilai ${oldDst}.`,
      xpValue: 18,
    });
  });

  // 5b: ADD / SUB / MUL / DIV (12)
  const mathCases: Array<{ kind: 'ADD' | 'SUB' | 'MUL' | 'DIV'; a: number; b: number; out: number }> = [
    { kind: 'ADD', a: 120, b: 85, out: 205 },
    { kind: 'ADD', a: 340, b: 60, out: 400 },
    { kind: 'ADD', a: 25, b: 75, out: 100 },
    { kind: 'SUB', a: 500, b: 180, out: 320 },
    { kind: 'SUB', a: 100, b: 35, out: 65 },
    { kind: 'SUB', a: 80, b: 95, out: -15 },
    { kind: 'MUL', a: 12, b: 15, out: 180 },
    { kind: 'MUL', a: 4, b: 1000, out: 4000 },
    { kind: 'MUL', a: 25, b: 8, out: 200 },
    { kind: 'DIV', a: 480, b: 8, out: 60 },
    { kind: 'DIV', a: 1000, b: 25, out: 40 },
    { kind: 'DIV', a: 240, b: 12, out: 20 },
  ];
  mathCases.forEach((mc, idx) => {
    list.push({
      id: `q-w4-math-${idx + 1}`,
      worldId: 4,
      lessonId: 'w4-l2',
      instructionRef: mc.kind,
      vendor: idx % 2 === 0 ? 'IEC' : 'ALLEN_BRADLEY',
      format: 'hitung_register',
      difficulty: mc.kind === 'ADD' || mc.kind === 'SUB' ? 'Dasar' : 'Menengah',
      prompt: `Instruksi ${mc.kind}: Dengan EN = 1, MW0 = ${mc.a}, dan MW2 = ${mc.b}, berapakah hasil yang disimpan pada MW4?`,
      initialConditions: [
        { label: 'EN', value: '1 (TRUE)' },
        { label: 'MW0', value: String(mc.a) },
        { label: 'MW2', value: String(mc.b) },
      ],
      ladder: mkLadder(`ld-w4-math-${idx}`, `Operasi ${mc.kind}`, [
        {
          id: `n-${idx}`,
          number: 1,
          title: `${mc.kind} MW0, MW2 → MW4`,
          elements: [
            { id: `c-${idx}`, kind: 'NO', address: 'ALWAYS_ON' },
            { id: `op-${idx}`, kind: mc.kind, operands: { IN1: 'MW0', IN2: 'MW2', OUT: 'MW4' } },
          ],
        },
      ]),
      options: [
        { id: 'a', text: `MW4 = ${mc.out}` },
        { id: 'b', text: `MW4 = ${mc.out + 10}` },
        { id: 'c', text: `MW4 = ${Math.abs(mc.a - mc.b) + 1}` },
      ],
      correctIds: ['a'],
      explanation: `Dengan EN = 1, ${mc.kind}(${mc.a}, ${mc.b}) menghasilkan ${mc.out} dan menyimpannya ke register MW4.`,
      xpValue: 18,
    });
  });

  // 5c: Compare EQU / GEQ / LEQ / LIM (8)
  const cmpCases: Array<{ kind: 'EQU' | 'GEQ' | 'LEQ' | 'GRT' | 'LES' | 'LIM'; v: number; t: number; hi?: number; res: boolean }> = [
    { kind: 'EQU', v: 10, t: 10, res: true },
    { kind: 'EQU', v: 9, t: 10, res: false },
    { kind: 'GEQ', v: 80, t: 80, res: true },
    { kind: 'GEQ', v: 79, t: 80, res: false },
    { kind: 'LEQ', v: 20, t: 20, res: true },
    { kind: 'GRT', v: 55, t: 50, res: true },
    { kind: 'LIM', v: 45, t: 20, hi: 80, res: true },
    { kind: 'LIM', v: 95, t: 20, hi: 80, res: false },
  ];
  cmpCases.forEach((cc, idx) => {
    const operands: Record<string, string> =
      cc.kind === 'LIM'
        ? { LOW: String(cc.t), TEST: 'MW10', HIGH: String(cc.hi ?? 100) }
        : { IN1: 'MW10', IN2: String(cc.t) };
    list.push({
      id: `q-w4-cmp-${idx + 1}`,
      worldId: 4,
      lessonId: 'w4-l3',
      instructionRef: cc.kind,
      vendor: cc.kind === 'LIM' ? 'ALLEN_BRADLEY' : 'IEC',
      format: 'prediksi_output',
      difficulty: 'Menengah',
      prompt: `Tentukan status Q0.0 jika register MW10 bernilai ${cc.v}!`,
      initialConditions: [{ label: 'MW10', value: String(cc.v) }],
      ladder: mkLadder(`ld-w4-cmp-${idx}`, `Perbandingan ${cc.kind}`, [
        {
          id: `n-${idx}`,
          number: 1,
          title: `Evaluasi ${cc.kind}`,
          elements: [
            { id: `cm-${idx}`, kind: cc.kind, operands },
            { id: `q-${idx}`, kind: 'OUT', address: 'Q0.0', tag: 'OUT_OK' },
          ],
        },
      ]),
      options: cc.res
        ? [
            { id: 'a', text: 'Q0.0 = 1 (TRUE)' },
            { id: 'b', text: 'Q0.0 = 0 (FALSE)' },
          ]
        : [
            { id: 'a', text: 'Q0.0 = 0 (FALSE)' },
            { id: 'b', text: 'Q0.0 = 1 (TRUE)' },
          ],
      correctIds: ['a'],
      explanation: `Perbandingan ${cc.kind} dengan MW10 = ${cc.v} mengevaluasi menjadi ${cc.res ? 'TRUE' : 'FALSE'}, sehingga Q0.0 = ${cc.res ? 1 : 0}.`,
      xpValue: 18,
    });
  });

  // 5d: SCALE analog (8)
  const scaleCases = [
    { raw: 0, maxOut: 100, exp: 0, unit: '°C' },
    { raw: 6912, maxOut: 100, exp: 25, unit: '°C' },
    { raw: 13824, maxOut: 100, exp: 50, unit: '°C' },
    { raw: 20736, maxOut: 100, exp: 75, unit: '°C' },
    { raw: 27648, maxOut: 100, exp: 100, unit: '°C' },
    { raw: 13824, maxOut: 10, exp: 5, unit: 'bar' },
    { raw: 27648, maxOut: 200, exp: 200, unit: 'L' },
    { raw: 6912, maxOut: 400, exp: 100, unit: 'L/mnt' },
  ];
  scaleCases.forEach((sc, idx) => {
    list.push({
      id: `q-w4-scl-${idx + 1}`,
      worldId: 4,
      lessonId: 'w4-l4',
      instructionRef: 'SCALE',
      vendor: 'SIEMENS',
      format: 'hitung_register',
      difficulty: 'Menengah',
      prompt: `Linear scaling rentang raw 0–27648 ke 0–${sc.maxOut} ${sc.unit}. Jika nilai IW64 = ${sc.raw}, berapakah nilai teknik hasil konversi MD10?`,
      ladder: mkLadder(`ld-w4-scl-${idx}`, `SCALE → ${sc.unit}`, [
        {
          id: `n-${idx}`,
          number: 1,
          title: `Konversi 0..27648 → 0..${sc.maxOut}`,
          elements: [
            {
              id: `sc-${idx}`,
              kind: 'SCALE',
              operands: { IN: 'IW64', IN_MIN: '0', IN_MAX: '27648', OUT_MIN: '0', OUT_MAX: String(sc.maxOut), OUT: 'MD10' },
            },
          ],
        },
      ]),
      options: [
        { id: 'a', text: `${sc.exp} ${sc.unit}` },
        { id: 'b', text: `${sc.exp + Math.round(sc.maxOut * 0.25)} ${sc.unit}` },
        { id: 'c', text: `${Math.round(sc.maxOut * 0.1)} ${sc.unit}` },
      ],
      correctIds: ['a'],
      explanation: `(${sc.raw} / 27648) × ${sc.maxOut} = ${sc.exp} ${sc.unit}.`,
      xpValue: 20,
    });
  });

  // 6) Worlds 5–9 Comprehensive Questions (12 per world = 60 questions!)
  const upperWorldContent: Array<{
    worldId: number;
    lessonId: string;
    prompt: string;
    opts: string[];
    exp: string;
    vendor?: VendorId;
    inst?: string;
  }> = [
    // World 5: Advanced Ladder & Program Structure
    { worldId: 5, lessonId: 'w5-l1', prompt: 'Perbedaan utama antara FC (Function) dan FB (Function Block) pada Siemens S7-1200/1500 adalah...', opts: ['FB memiliki memori statis (Instance DB) sedangkan FC tidak menyimpan memori antar scan', 'FC hanya bisa dipakai satu kali', 'FB tidak mendukung Ladder Diagram', 'FC lebih lambat dari FB'], exp: 'Gunakan FB saat blok membutuhkan state internal (seperti motor starter, timer, PID).', vendor: 'SIEMENS' },
    { worldId: 5, lessonId: 'w5-l1', prompt: 'Bit khusus First Scan (SM0.1 / S:FS / M8002) hanya bernilai TRUE pada saat...', opts: ['Siklus scan pertama setelah PLC berpindah dari STOP ke RUN', 'Tombol E-Stop ditekan', 'Setiap 1 menit', 'Suhu panel tinggi'], exp: 'First scan dipakai untuk menginisialisasi nilai awal resep, state=0, atau mereset flag sementara.' },
    { worldId: 5, lessonId: 'w5-l1', prompt: 'Keuntungan menggunakan Symbolic Addressing (Tag) dibanding alamat absolut (%M10.2) adalah...', opts: ['Program lebih mudah dibaca, dipelihara, dan mengurangi risiko salah alamat', 'Memori PLC menjadi tidak terbatas', 'Motor berputar lebih cepat', 'Tidak memerlukan grounding'], exp: 'Tag deskriptif seperti Motor_Conv_Run mencegah kesalahan manusia saat troubleshooting.' },
    { worldId: 5, lessonId: 'w5-l2', prompt: 'Struktur data FIFO (First-In First-Out) bekerja seperti...', opts: ['Antrean: produk pertama yang masuk adalah yang pertama keluar', 'Tumpukan piring: masuk terakhir keluar pertama', 'Register acak', 'Kontak NC'], exp: 'FIFO sangat cocok untuk melacak kualitas barang di atas konveyor panjang.' },
    { worldId: 5, lessonId: 'w5-l2', prompt: 'Struktur data LIFO (Last-In First-Out) paling tepat untuk menggambarkan...', opts: ['Tumpukan palet di area gudang satu sisi', 'Antrean botol di konveyor lurus', 'Sensor suhu 4–20 mA', 'Timer TON'], exp: 'LIFO mengambil data yang paling terakhir dimasukkan terlebih dahulu.' },
    { worldId: 5, lessonId: 'w5-l2', prompt: 'Kapan kita sebaiknya menggunakan Cyclic Interrupt Task dibanding program siklik utama (Main/OB1)?', opts: ['Saat membutuhkan eksekusi deterministik interval tetap seperti kontrol PID atau sampling encoder', 'Saat menyalakan lampu ruang kantor', 'Saat mengedit komentar Ladder', 'Saat mencetak dokumen'], exp: 'Cyclic Interrupt dieksekusi dengan prioritas tinggi pada selang waktu Δt yang tepat.' },
    { worldId: 5, lessonId: 'w5-l3', prompt: 'Apa tujuan utama merancang State Machine berbasis integer (misal STEP = 0, 10, 20, 30)?', opts: ['Memudahkan penambahan langkah baru, mencegah dua langkah aktif bersamaan, dan mempercepat pelacakan posisi mesin', 'Menghapus kebutuhan sensor', 'Mengurangi tegangan kerja PLC', 'Membuat program tidak bisa dibaca orang lain'], exp: 'Memberi jeda angka (10, 20, 30) memungkinkan penyisipan langkah (misal 15) di kemudian hari tanpa merombak semua perbandingan.' },
    { worldId: 5, lessonId: 'w5-l3', prompt: 'Apa sifat memori Retentive (Non-Volatile) pada PLC?', opts: ['Nilai tetap tersimpan meski daya listrik padam lalu hidup kembali', 'Langsung terhapus setiap scan', 'Hanya aktif pada mode simulasi', 'Tidak bisa diubah oleh program'], exp: 'Memori retentif penting untuk menyimpan total produksi shift, jam kerja motor, dan parameter resep.' },
    { worldId: 5, lessonId: 'w5-l3', prompt: 'Instruksi Shift Register (SHL/BSL) pada mesin sortir botol berfungsi untuk...', opts: ['Menggeser bit status OK/Reject seiring pergerakan konveyor tiap pulsa encoder', 'Mengalikan dua angka float', 'Mengubah arus AC ke DC', 'Mereset E-Stop'], exp: 'Setiap botol maju 1 slot, status CACAT/OK ikut bergeser 1 bit.' },
    { worldId: 5, lessonId: 'w5-l3', prompt: 'Mengapa terlalu banyak instruksi JUMP/GOTO harus dihindari dalam Ladder Diagram standar?', opts: ['Menyulitkan pelacakan alur dan berpotensi membuat koil tertahan (frozen state) di bagian yang dilewati', 'Merusak port Ethernet', 'Menghapus Data Block', 'Melanggar standar 24 VDC'], exp: 'Kode terstruktur dan state machine jauh lebih aman dan mudah di-debug oleh teknisi shift.' },

    // World 6: Industrial Motor Control & Machine Automation
    { worldId: 6, lessonId: 'w6-l1', prompt: 'Mengapa metode starting Star-Delta (Y-Δ) digunakan pada motor induksi 3 fasa daya besar?', opts: ['Untuk menurunkan arus inrush start menjadi sekitar sepertiga arus DOL', 'Untuk menaikkan kecepatan motor 2 kali lipat', 'Untuk membalik arah putaran otomatis', 'Untuk mengganti inverter'], exp: 'Tegangan per lilitan pada hubungan Star turun menjadi 1/√3 sehingga arus start turun menjadi 1/3.' },
    { worldId: 6, lessonId: 'w6-l1', prompt: 'Apa yang terjadi jika kontaktor Star (KM_Y) dan Delta (KM_Δ) menyala bersamaan?', opts: ['Terjadi hubung singkat 3 fasa yang berbahaya (short circuit)', 'Motor berputar lebih halus', 'Torsi menjadi nol secara aman', 'Tidak ada pengaruh'], exp: 'Wajib ada interlock silang software + elektrik + mekanik serta dead-time transisi.' },
    { worldId: 6, lessonId: 'w6-l2', prompt: 'Mengapa urutan start konveyor seri (C1 → C2 → C3) biasanya dimulai dari konveyor PALING HILIR (C3 dulu, lalu C2, lalu C1)?', opts: ['Agar material tidak menumpuk/tumpah di konveyor hilir yang masih berhenti', 'Karena C3 dekat dengan panel PLC', 'Supaya konsumsi arus lebih besar', 'Tidak ada aturan urutan'], exp: 'Saat berhenti pun urutannya dibalik (C1 berhenti lebih dulu) agar jalur sempat terkuras habis.' },
    { worldId: 6, lessonId: 'w6-l2', prompt: 'Tujuan utama logika Pump Alternation (Lead-Lag) pada stasiun pompa ganda adalah...', opts: ['Menyeimbangkan jam kerja kedua pompa dan menyediakan cadangan jika pompa utama gagal', 'Membuat kedua pompa rusak bersamaan', 'Mengurangi kebutuhan sensor level', 'Menghilangkan pipa keluar'], exp: 'Jika Pompa 1 sudah bertugas pada siklus ini, siklus berikutnya otomatis mengaktifkan Pompa 2.' },
    { worldId: 6, lessonId: 'w6-l2', prompt: 'Apa fungsi kontak bantu feedback kontaktor (AUX NO) yang dihubungkan balik ke input PLC?', opts: ['Memverifikasi bahwa kontaktor benar-benar menutup (tidak macet/trip) setelah perintah Q0.0 dikirim', 'Sebagai sumber daya utama PLC', 'Menyalakan lampu ruangan', 'Mengatur kecepatan PWM'], exp: 'Jika Q0.0 = 1 selama >1 detik tetapi feedback = 0, PLC segera memicu alarm Contactor Fault.' },
    { worldId: 6, lessonId: 'w6-l3', prompt: 'Mode operasi mesin Auto dan Manual harus dirancang agar...', opts: ['Saling eksklusif (interlock) dan mematuhi batas keamanan fisik yang sama', 'Dapat aktif bersamaan untuk perintah bertentangan', 'Mode Manual melewati Emergency Stop', 'Lampu hijau selalu mati'], exp: 'Tombol E-Stop dan proteksi mekanis tidak boleh pernah di-bypass pada mode Manual maupun Maintenance.' },
    { worldId: 6, lessonId: 'w6-l3', prompt: 'Saat melakukan pemulihan gangguan (fault recovery) setelah Overload motor aktif, langkah yang benar adalah...', opts: ['Periksa penyebab mekanis → Reset TOR & Acknowledge di HMI → Restart sesuai prosedur aman', 'Bypass kontak Overload dengan kabel jumper', 'Naikkan setting arus TOR ke maksimum', 'Biarkan operator menekan Start berkali-kali'], exp: 'Jangan pernah mem-bypass proteksi motor karena dapat menyebabkan kebakaran lilitan.' },
    { worldId: 6, lessonId: 'w6-l3', prompt: 'Istilah "Permissive Conditions" pada sistem otomasi berarti...', opts: ['Semua syarat keselamatan & kesiapan yang wajib TRUE sebelum mesin boleh dijalankan', 'Perintah mematikan darurat', 'Hasil penghitungan counter', 'Tipe kabel kontrol'], exp: 'Contoh permissive: pintu pengaman tertutup, tekanan udara cukup, dan tidak ada alarm aktif.' },
    { worldId: 6, lessonId: 'w6-l3', prompt: 'Pada motor 3 fasa, untuk membalik arah putaran dari Forward ke Reverse kita menukar...', opts: ['Dua fasa daya masuk (misalnya L1 dan L3)', 'Kabel grounding PE', 'Ketiga fasa sekaligus searah', 'Kabel sinyal 24 VDC'], exp: 'Menukar dua dari tiga fasa membalik urutan fasa medan putar stator.' },
    { worldId: 6, lessonId: 'w6-l3', prompt: 'Komponen utama untuk mengatur kecepatan motor induksi AC 3 fasa secara halus dan hemat energi adalah...', opts: ['VFD / Inverter (Variable Frequency Drive)', 'Relay kaca 14-pin', 'Sekring keramik', 'Push button selector'], exp: 'VFD memvariasikan frekuensi dan tegangan suplai sesuai rumus n = 120f / p.' },

    // World 7: Sensors, Analog Signals & Instrumentation
    { worldId: 7, lessonId: 'w7-l1', prompt: 'Mengapa standar arus 4–20 mA lebih tahan terhadap jarak kabel jauh dibanding tegangan 0–10 V?', opts: ['Arus dalam loop seri tidak terpengaruh drop tegangan kabel maupun noise induksi ringan', 'Tegangan 0–10 V hanya bisa dipakai di luar ruangan', '4–20 mA tidak membutuhkan power supply', 'Arus bergerak lebih lambat'], exp: 'Hukum arus loop menjaga arus sama di seluruh titik kabel hingga ratusan meter.' },
    { worldId: 7, lessonId: 'w7-l1', prompt: 'Berapakah nilai arus dari transmitter 4–20 mA saat pengukuran berada tepat di 50% skala penuh?', opts: ['12 mA', '10 mA', '8 mA', '16 mA'], exp: '4 mA + 0,5 × (20 − 4) mA = 4 + 8 = 12 mA.' },
    { worldId: 7, lessonId: 'w7-l2', prompt: 'Berapakah nilai arus saat transmitter 4–20 mA berada tepat di 25% skala penuh?', opts: ['8 mA', '5 mA', '10 mA', '14 mA'], exp: '4 + 0,25 × 16 = 8 mA.' },
    { worldId: 7, lessonId: 'w7-l2', prompt: 'Pada kartu AI Siemens 0–20 mA (0–27648), kira-kira berapakah nilai raw ADC saat sinyal berada di 4 mA (0% transmitter)?', opts: ['5530', '0', '13824', '27648'], exp: '(4 / 20) × 27648 = 5529,6 ≈ 5530.' },
    { worldId: 7, lessonId: 'w7-l2', prompt: 'Apa fungsi filter low-pass / moving average pada sinyal analog sensor berat atau level?', opts: ['Meredam lonjakan noise atau riak permukaan agar pembacaan stabil dan tidak memicu alarm palsu', 'Menghapus kebutuhan scaling', 'Mengubah arus AC menjadi DC', 'Menaikkan batas maksimum sensor'], exp: 'Filter sederhana rata-rata bergerak mencegah chattering akibat getaran mesin.' },
    { worldId: 7, lessonId: 'w7-l3', prompt: 'Mengapa kontrol pompa ON/OFF tangki membutuhkan hysteresis (misal Start di 30%, Stop di 80%)?', opts: ['Mencegah pompa hidup-mati berulang kali dengan cepat di satu titik ambang batas', 'Menghemat ukuran tangki', 'Menambah kapasitas pompa', 'Menghapus kebutuhan sensor level'], exp: 'Hysteresis memperpanjang umur kontaktor dan motor secara drastis.' },
    { worldId: 7, lessonId: 'w7-l3', prompt: 'Sensor level jenis ultrasonik bekerja berdasarkan prinsip...', opts: ['Waktu tempuh pantulan gelombang suara frekuensi tinggi dari permukaan cairan', 'Medan magnet pada baja', 'Perubahan resistansi kabel panjang', 'Tekanan udara kompresor'], exp: 'Jarak = (kecepatan suara × waktu tempuh) / 2.' },
    { worldId: 7, lessonId: 'w7-l3', prompt: 'Sensor suhu RTD PT100 memiliki resistansi nominal tepat berapa Ohm pada suhu 0 °C?', opts: ['100 Ω', '1000 Ω', '4 Ω', '20 Ω'], exp: 'PT berarti Platinum dan 100 berarti 100 Ω pada 0 °C.' },

    // World 8: PID, Process Control & Advanced Automation
    { worldId: 8, lessonId: 'w8-l1', prompt: 'Pada sistem kendali loop tertutup PID, rumus Error (e) untuk pemanas (direct/heating action) adalah...', opts: ['e = SP − PV', 'e = PV × SP', 'e = MV / KP', 'e = SP + PV'], exp: 'Jika suhu aktual (PV) masih di bawah target (SP), error bernilai positif agar output pemanas (MV) bertambah.' },
    { worldId: 8, lessonId: 'w8-l1', prompt: 'Komponen PID manakah yang bertugas utama menghilangkan steady-state error (selisih kecil permanen antara SP dan PV)?', opts: ['Integral (I)', 'Proporsional (P) saja', 'Sensor fisik', 'Deadband'], exp: 'Suku integral mengakumulasi error seiring waktu sehingga MV terus naik/turun sampai PV benar-benar sama dengan SP.' },
    { worldId: 8, lessonId: 'w8-l2', prompt: 'Dampak jika gain Proporsional (Kp) disetel terlalu besar adalah...', opts: ['Sistem menjadi sangat responsif tetapi mengalami overshoot besar bahkan berosilasi tak stabil', 'Respon sangat lambat tanpa overshoot', 'Error tidak pernah berkurang', 'Sensor langsung putus'], exp: 'Kp terlalu besar menyebabkan koreksi berlebihan melewati target bolak-balik.' },
    { worldId: 8, lessonId: 'w8-l2', prompt: 'Peran utama elemen Derivatif (D) dalam kontrol PID suhu adalah...', opts: ['Meredam laju perubahan error dan mengurangi overshoot', 'Menambah steady-state error', 'Menggantikan fungsi katup', 'Menonaktifkan sensor'], exp: 'D bertindak sebagai rem prediksi terhadap kecepatan kenaikan PV.' },
    { worldId: 8, lessonId: 'w8-l2', prompt: 'Apa yang dimaksud dengan "Integral Windup" pada pengendali PID?', opts: ['Nilai integral terus menumpuk ekstrem saat aktuator sudah mentok 100%, menyebabkan overshoot parah saat error berbalik', 'Suhu terlalu dingin', 'Kabel RS-485 putus', 'Timer TON gagal reset'], exp: 'Anti-windup menghentikan akumulasi integral ketika MV telah mencapai batas jenuh.' },
    { worldId: 8, lessonId: 'w8-l3', prompt: 'Perbedaan utama antara kontrol Open-Loop dan Closed-Loop adalah...', opts: ['Closed-Loop memakai umpan balik (feedback) sensor untuk mengoreksi output secara otomatis', 'Open-Loop selalu lebih akurat dari Closed-Loop', 'Open-Loop tidak memakai aktuator', 'Closed-Loop tidak punya setpoint'], exp: 'Contoh Open-Loop: mesin cuci berbasis timer. Contoh Closed-Loop: kontrol suhu oven berbasis thermocouple + PID.' },
    { worldId: 8, lessonId: 'w8-l3', prompt: 'Apa fungsi Deadband kecil (misal ±0,5 °C) di sekitar setpoint?', opts: ['Mencegah aktuator terus bergerak mikro akibat noise sensor saat PV sudah sangat dekat SP', 'Mematikan sistem darurat', 'Mengubah satuan °C ke Kelvin', 'Memperbesar overshoot'], exp: 'Deadband memperpanjang umur control valve dan kontaktor SSR.' },
    { worldId: 8, lessonId: 'w8-l3', prompt: 'Arsitektur kontrol "Cascade Control" terdiri dari...', opts: ['Dua loop PID bersarang (Primary/Master menghasilkan setpoint untuk Secondary/Slave)', 'Satu tombol start dan satu lampu', 'Dua PLC tanpa sensor', 'Hanya kontrol ON/OFF'], exp: 'Cascade sangat efektif untuk proses lambat yang memiliki gangguan cepat (misal suhu reaktor dan laju aliran uap).' },

    // World 9: Industrial Communication & PLC Integration
    { worldId: 9, lessonId: 'w9-l1', prompt: 'Lapisan fisik serial yang paling umum dipakai oleh protokol Modbus RTU di pabrik karena tahan noise dan mendukung multi-drop adalah...', opts: ['RS-485 (2-kabel diferensial A/B)', 'USB 2.0', 'HDMI', 'VGA'], exp: 'RS-485 mendukung jarak hingga ~1200 m dan hingga 32+ node pada satu jalur daisy-chain.' },
    { worldId: 9, lessonId: 'w9-l1', prompt: 'Port TCP standar default untuk protokol Modbus TCP melalui Ethernet adalah...', opts: ['502', '80', '22', '443'], exp: 'Modbus TCP menggunakan port 502 secara global di semua PLC dan SCADA.' },
    { worldId: 9, lessonId: 'w9-l2', prompt: 'Pada peta memori Modbus, area alamat 4xxxx (40001 dan seterusnya) merujuk pada...', opts: ['Holding Registers (16-bit Read/Write)', 'Discrete Inputs (1-bit Read Only)', 'Coils (1-bit Read/Write)', 'Input Registers (Read Only)'], exp: '0xxxx = Coils, 1xxxx = Discrete Inputs, 3xxxx = Input Registers, 4xxxx = Holding Registers.' },
    { worldId: 9, lessonId: 'w9-l2', prompt: 'Berapakah nilai resistor terminasi standar yang dipasang di kedua ujung kabel bus RS-485 panjang?', opts: ['120 Ω', '10 kΩ', '1 Ω', '1 MΩ'], exp: 'Terminasi 120 Ω mencocokkan impedansi kabel twisted-pair agar tidak terjadi pantulan sinyal.' },
    { worldId: 9, lessonId: 'w9-l2', prompt: 'Protokol Ethernet industri utama yang dikembangkan untuk ekosistem Siemens TIA Portal adalah...', opts: ['PROFINET', 'DH+', 'DeviceNet', 'Modbus Plus'], exp: 'PROFINET digunakan luas pada Siemens S7-1200/1500, sedangkan EtherNet/IP dominan pada Allen-Bradley.' },
    { worldId: 9, lessonId: 'w9-l3', prompt: 'Protokol Ethernet industri utama yang dikembangkan untuk ekosistem Allen-Bradley ControlLogix/CompactLogix adalah...', opts: ['EtherNet/IP', 'CC-Link', 'PPI', 'MPI'], exp: 'EtherNet/IP menggunakan protokol CIP di atas jaringan Ethernet standar.' },
    { worldId: 9, lessonId: 'w9-l3', prompt: 'Topologi kabel RS-485 yang BENAR untuk menghubungkan 1 Master dan 5 Slave adalah...', opts: ['Daisy-chain (lurus berurutan dari satu perangkat ke berikutnya tanpa cabang bintang panjang)', 'Bintang (Star) dengan panjang kabel acak', 'Tersambung ke stop kontak AC', 'Lingkaran tertutup tanpa ujung'], exp: 'Topologi star menimbulkan refleksi sinyal yang memicu error CRC pada RS-485.' },
    { worldId: 9, lessonId: 'w9-l3', prompt: 'Apa yang harus diprogram di PLC jika komunikasi dengan HMI atau Distributed I/O mengalami Timeout?', opts: ['Deteksi heartbeat/timeout, munculkan alarm komunikasi, dan pindahkan output kritis ke Fail-Safe State', 'Abaikan error agar lampu tetap hijau', 'Lakukan reset pabrik CPU', 'Matikan MCB utama panel'], exp: 'Safe fallback state mencegah mesin terus berjalan tanpa kontrol ketika link komunikasi terputus.' },
  ];

  upperWorldContent.forEach((item, idx) => {
    list.push({
      id: `q-w${item.worldId}-u${idx + 1}`,
      worldId: item.worldId,
      lessonId: item.lessonId,
      instructionRef: item.inst,
      vendor: item.vendor ?? 'IEC',
      format: 'pilihan_ganda',
      difficulty: item.worldId >= 8 ? 'Lanjut' : 'Menengah',
      prompt: item.prompt,
      options: item.opts.map((text, oi) => ({ id: String.fromCharCode(97 + oi), text })),
      correctIds: ['a'],
      explanation: item.exp,
      xpValue: item.worldId >= 8 ? 22 : 18,
    });
  });

  // 7) Add 16 extra World 10 Multi-Network Troubleshooting & Vendor Equivalence drills
  const extraMastery: Array<[string, VendorId, string, string[], string]> = [
    ['Apa padanan instruksi Allen-Bradley "OTL" di Siemens TIA Portal?', 'ALLEN_BRADLEY', 'OTL', ['SET (—(S)—)', 'RST (—(R)—)', 'TON', 'MOVE'], 'OTL (Output Latch) di AB setara dengan koil SET (S) di Siemens/IEC.'],
    ['Apa padanan instruksi Mitsubishi "LDI X1" di Allen-Bradley Studio 5000?', 'MITSUBISHI', 'NC', ['XIO (Examine If Open)', 'XIC (Examine If Closed)', 'OTE', 'CTU'], 'LDI adalah kontak NC (Inverse), setara dengan XIO di Allen-Bradley.'],
    ['Apa padanan instruksi Allen-Bradley "MOV" di Siemens TIA Portal?', 'SIEMENS', 'MOV', ['MOVE', 'TONR', 'P_TRIG', 'SCALE_X'], 'Pada Siemens IEC, blok penyalin data disebut MOVE.'],
    ['Pada mesin botol, sensor deteksi botol menghasilkan pulsa 100 ms. Mengapa solenoid pendorong harus memakai TP (0,5s)?', 'IEC', 'TP', ['Agar pendorong selalu mendorong penuh selama 0,5s meski sensor sudah terlewati', 'Agar solenoid tidak pernah aktif', 'Untuk menghitung jumlah botol', 'Untuk membalik motor'], 'Pulse Timer TP menjamin durasi aktuasi tetap selama PT.'],
    ['Dalam jaringan Multi-Network, jika Network 1 menulis M0.0=1 lalu Network 3 menimpa M0.0=0, apa status M0.0 yang dibaca Network 4?', 'IEC', 'OUT', ['M0.0 = 0 (mengikuti hasil evaluasi terakhir di Network 3)', 'M0.0 = 1', 'M0.0 tidak terdefinisi', 'PLC langsung STOP'], 'Urutan eksekusi jaringan bersifat sekuensial atas ke bawah.'],
    ['Sebuah tangki menggunakan 2 sensor: Low (I0.0=1 saat air cukup) dan High (I0.1=1 saat penuh). Saat air di tengah, I0.0=1 dan I0.1=0. Jika logika pompa adalah seal-in dari NOT I0.0 sampai I0.1, status pompa adalah...', 'IEC', 'OUT', ['Mempertahankan kondisi sebelumnya (mengisi jika sedang mengisi, mati jika sedang mati)', 'Selalu menyala 100%', 'Selalu mati 0%', 'Meledak'], 'Itulah prinsip kerja hysteresis dua titik dengan latching.'],
    ['Pada blok scaling Siemens, urutan blok standar yang benar untuk mengonversi %IW64 menjadi REAL °C adalah...', 'SIEMENS', 'SCALE', ['NORM_X terlebih dahulu (0.0–1.0), lalu SCALE_X ke satuan teknik', 'SCALE_X dulu, baru NORM_X', 'PID langsung ke %IW64', 'MOV ke %Q0.0'], 'NORM_X menormalisasi integer mentah ke float 0.0–1.0 lalu SCALE_X memetakannya ke satuan teknik.'],
    ['Pada Omron seri CP1E, perbedaan perilaku timer TIM dibanding IEC TON adalah...', 'OMRON', 'TON', ['TIM menghitung MUNDUR dari nilai preset #PV menuju 0', 'TIM tidak punya preset', 'TIM tidak pernah reset', 'TIM hanya menerima analog'], 'Selalu periksa manual vendor: timer klasik Omron menghitung mundur ke nol!'],
    ['Mengapa bit M_Auto dan M_Manual tidak boleh diuji dengan kontak NO paralel tanpa selektor saling mengunci?', 'IEC', 'NC', ['Jika keduanya TRUE bersamaan, perintah manual dan otomatis bisa bertabrakan membahayakan mesin', 'Karena memori M tidak bisa diparalel', 'Agar kabel lebih pendek', 'Supaya lampu tidak redup'], 'Pemilihan mode operasi harus bersifat mutually exclusive.'],
    ['Pada sistem batching otomatis, resep A membutuhkan 100 L dan resep B 250 L. Instruksi paling ringkas untuk mengganti target di register D100 adalah...', 'MITSUBISHI', 'MOV', ['MOV K100 D100 / MOV K250 D100', 'DIV K100 D100 D200', 'TON D100 K10', 'CTU C0'], 'MOV menyalin nilai setpoint resep ke satu register target aktif D100.'],
    ['Jika hasil perkalian dua register 16-bit signed (INT) bernilai 40.000, masalah apa yang terjadi bila disimpan kembali ke tipe INT?', 'IEC', 'MUL', ['Integer Overflow (melebihi batas +32767 sehingga berubah menjadi nilai negatif!)', 'Nilai otomatis dibulatkan ke 100', 'PLC mengganti tipe data sendiri ke REAL', 'Tidak ada masalah'], 'Gunakan DINT (32-bit) untuk menampung hasil perkalian bernilai besar.'],
    ['Berapa resolusi waktu standar pada timer Mitsubishi T200–T245?', 'MITSUBISHI', 'TON', ['10 ms (0,01 detik per hitungan)', '1 detik', '1 menit', '1 jam'], 'T0–T199 = 100 ms; T200–T245 = 10 ms; T250–T255 = 100 ms retentif pada FX3U.'],
  ];
  extraMastery.forEach(([prompt, vendor, inst, opts, exp], idx) => {
    list.push({
      id: `q-w10-m${idx + 1}`,
      worldId: 10,
      lessonId: idx < 4 ? 'w10-l1' : idx < 8 ? 'w10-l2' : 'w10-l3',
      vendor,
      instructionRef: inst,
      format: 'studi_kasus',
      difficulty: idx < 6 ? 'Menengah' : 'Ahli',
      prompt,
      options: opts.map((text, oi) => ({ id: String.fromCharCode(97 + oi), text })),
      correctIds: ['a'],
      explanation: exp,
      xpValue: 24,
    });
  });

  // 8) Extra multi-network program tracing drills (16 questions across Worlds 4, 5, 6)
  for (let i = 0; i < 16; i++) {
    const startVal = (i + 2) * 10;
    const addVal = 15;
    const afterAdd = startVal + addVal;
    const threshold = 70;
    const qOn = afterAdd >= threshold;
    list.push({
      id: `q-trace-${i + 1}`,
      worldId: i < 8 ? 4 : 5,
      lessonId: i < 8 ? 'w4-l3' : 'w5-l1',
      instructionRef: 'ADD',
      vendor: 'IEC',
      format: 'lacak_eksekusi',
      difficulty: i < 8 ? 'Menengah' : 'Lanjut',
      prompt: `Lacak 2 Network: MW0 awal = ${startVal}. Setelah Network 1 (ADD) dan Network 2 (GEQ MW2, ${threshold}) dieksekusi dengan I0.0 = 1, apa nilai MW2 dan status Q0.0?`,
      initialConditions: [
        { label: 'I0.0', value: '1' },
        { label: 'MW0', value: String(startVal) },
        { label: 'Batas GEQ', value: String(threshold) },
      ],
      ladder: mkLadder(`ld-trace-${i}`, `Tracing 2 Network #${i + 1}`, [
        {
          id: `tr-n1-${i}`,
          number: 1,
          title: 'Hitung MW2 = MW0 + 15',
          elements: [
            { id: `tr-c-${i}`, kind: 'NO', address: 'I0.0', tag: 'CALC' },
            { id: `tr-a-${i}`, kind: 'ADD', operands: { IN1: 'MW0', IN2: String(addVal), OUT: 'MW2' } },
          ],
        },
        {
          id: `tr-n2-${i}`,
          number: 2,
          title: `Evaluasi MW2 ≥ ${threshold}`,
          elements: [
            { id: `tr-g-${i}`, kind: 'GEQ', operands: { IN1: 'MW2', IN2: String(threshold) } },
            { id: `tr-q-${i}`, kind: 'OUT', address: 'Q0.0', tag: 'ALARM' },
          ],
        },
      ]),
      options: [
        { id: 'a', text: `MW2 = ${afterAdd}, Q0.0 = ${qOn ? '1' : '0'}` },
        { id: 'b', text: `MW2 = ${afterAdd}, Q0.0 = ${!qOn ? '1' : '0'}` },
        { id: 'c', text: `MW2 = ${startVal}, Q0.0 = 0` },
      ],
      correctIds: ['a'],
      explanation: `Network 1 mengisi MW2 = ${startVal} + ${addVal} = ${afterAdd}. Lalu Network 2 segera membaca MW2 terbaru (${afterAdd}) dan membandingkannya dengan ${threshold}: ${afterAdd} ${qOn ? '≥' : '<'} ${threshold} → Q0.0 = ${qOn ? 1 : 0}.`,
      xpValue: 22,
    });
  }

  return list;
}

export const EXPANSION_QUESTIONS: PlcQuestion[] = generateCurriculumExpansion(800);

export const ALL_QUESTIONS: PlcQuestion[] = [
  ...CORE_QUESTIONS,
  ...generateStructuredQuestions(),
  ...SYMBOL_QUESTIONS,
  ...EXPANSION_QUESTIONS,
];

export const QUESTIONS_BY_ID: Record<string, PlcQuestion> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q])
);
