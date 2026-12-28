import type { LadderChallenge } from '../types/practice';

export const LADDER_CHALLENGES: LadderChallenge[] = [
  {
    id: 'blank-01-no-out',
    number: 1,
    title: 'Menyalakan Motor dengan Tombol Start',
    difficulty: 'Pemula',
    goal: 'Saat tombol Start I0.0 ditekan (1), koil motor Q0.0 harus menyala (1). Saat dilepas (0), motor mati (0).',
    hint: 'Gunakan kontak Normally Open (NO) pada I0.0 agar aliran daya lewat hanya saat tombol bernilai 1.',
    explanation: 'Kontak NO (-| |-) I0.0 menutup saat input bernilai 1 sehingga menyalakan koil output Q0.0.',
    networks: [
      {
        id: 'bn-1',
        number: 1,
        title: 'Kontrol Langsung Motor',
        elements: [
          { id: 'slot-1', kind: 'NO', address: '?', tag: 'Kosong' },
          { id: 'bn-1-out', kind: 'OUT', address: 'Q0.0', tag: 'MOTOR' },
        ],
      },
    ],
    slots: [
      { slotId: 'slot-1', networkIndex: 0, elementIndex: 0, label: 'Kontak Input', expectedOptionId: 'opt-no-i00' },
    ],
    palette: [
      { id: 'opt-no-i00', kind: 'NO', address: 'I0.0', tag: 'PB_START', label: 'NO I0.0', codeHint: '-| |- I0.0' },
      { id: 'opt-nc-i00', kind: 'NC', address: 'I0.0', tag: 'PB_START', label: 'NC I0.0', codeHint: '-|/|- I0.0' },
      { id: 'opt-no-i01', kind: 'NO', address: 'I0.1', tag: 'PB_STOP', label: 'NO I0.1', codeHint: '-| |- I0.1' },
      { id: 'opt-set-q00', kind: 'SET', address: 'Q0.0', tag: 'MOTOR', label: 'SET Q0.0', codeHint: '-(S)- Q0.0' },
    ],
    testVectors: [
      { name: 'I0.0 = 0 → Motor Mati', bits: { 'I0.0': false }, expectBits: { 'Q0.0': false } },
      { name: 'I0.0 = 1 → Motor Menyala', bits: { 'I0.0': true }, expectBits: { 'Q0.0': true } },
      { name: 'I0.0 = 0 → Motor Kembali Mati', bits: { 'I0.0': false }, expectBits: { 'Q0.0': false } },
    ],
  },
  {
    id: 'blank-02-stop-nc',
    number: 2,
    title: 'Tombol Stop Fail-Safe Seri',
    difficulty: 'Pemula',
    goal: 'Lampu Q0.0 menyala saat I0.0=1 dan tombol Stop NC (I0.1) bernilai 0. Saat I0.1 ditekan (1), Q0.0 wajib padam.',
    hint: 'Tombol Stop di logika ini bernilai 1 saat ditekan, sehingga di Ladder perlu kontak NC (-|/|-).',
    explanation: 'Kontak NC I0.1 meneruskan daya selama I0.1=0 dan langsung memutus aliran ke Q0.0 saat I0.1=1.',
    networks: [
      {
        id: 'bn-2',
        number: 1,
        title: 'Start dengan Stop Seri',
        elements: [
          { id: 'bn-2-a', kind: 'NO', address: 'I0.0', tag: 'START' },
          { id: 'slot-2', kind: 'NC', address: '?', tag: 'Kosong' },
          { id: 'bn-2-out', kind: 'OUT', address: 'Q0.0', tag: 'LAMP' },
        ],
      },
    ],
    slots: [
      { slotId: 'slot-2', networkIndex: 0, elementIndex: 1, label: 'Kontak Stop', expectedOptionId: 'opt-nc-i01' },
    ],
    palette: [
      { id: 'opt-nc-i01', kind: 'NC', address: 'I0.1', tag: 'STOP', label: 'NC I0.1', codeHint: '-|/|- I0.1' },
      { id: 'opt-no-i01', kind: 'NO', address: 'I0.1', tag: 'STOP', label: 'NO I0.1', codeHint: '-| |- I0.1' },
      { id: 'opt-nc-i00', kind: 'NC', address: 'I0.0', tag: 'START', label: 'NC I0.0', codeHint: '-|/|- I0.0' },
      { id: 'opt-no-q00', kind: 'NO', address: 'Q0.0', tag: 'LAMP', label: 'NO Q0.0', codeHint: '-| |- Q0.0' },
    ],
    testVectors: [
      { name: 'Start=1, Stop=0 → Q0.0 ON', bits: { 'I0.0': true, 'I0.1': false }, expectBits: { 'Q0.0': true } },
      { name: 'Start=1, Stop=1 → Q0.0 OFF', bits: { 'I0.0': true, 'I0.1': true }, expectBits: { 'Q0.0': false } },
      { name: 'Start=0, Stop=0 → Q0.0 OFF', bits: { 'I0.0': false, 'I0.1': false }, expectBits: { 'Q0.0': false } },
    ],
  },
  {
    id: 'blank-03-two-hand',
    number: 3,
    title: 'Pengaman Dua Tangan (Seri AND)',
    difficulty: 'Pemula',
    goal: 'Mesin press Q0.0 hanya boleh aktif jika tombol kiri I0.0 DAN tombol kanan I0.2 ditekan bersamaan.',
    hint: 'Hubungkan dua kontak NO secara seri agar kedua syarat wajib terpenuhi.',
    explanation: 'Konfigurasi seri pada Ladder merepresentasikan gerbang logika AND.',
    networks: [
      {
        id: 'bn-3',
        number: 1,
        title: 'Safety Two-Hand Control',
        elements: [
          { id: 'bn-3-a', kind: 'NO', address: 'I0.0', tag: 'PB_KIRI' },
          { id: 'slot-3', kind: 'NO', address: '?', tag: 'Kosong' },
          { id: 'bn-3-out', kind: 'OUT', address: 'Q0.0', tag: 'PRESS' },
        ],
      },
    ],
    slots: [
      { slotId: 'slot-3', networkIndex: 0, elementIndex: 1, label: 'Syarat Kedua', expectedOptionId: 'opt-no-i02' },
    ],
    palette: [
      { id: 'opt-no-i02', kind: 'NO', address: 'I0.2', tag: 'PB_KANAN', label: 'NO I0.2', codeHint: '-| |- I0.2' },
      { id: 'opt-nc-i02', kind: 'NC', address: 'I0.2', tag: 'PB_KANAN', label: 'NC I0.2', codeHint: '-|/|- I0.2' },
      { id: 'opt-no-i01', kind: 'NO', address: 'I0.1', tag: 'STOP', label: 'NO I0.1', codeHint: '-| |- I0.1' },
      { id: 'opt-out-q00', kind: 'OUT', address: 'Q0.0', tag: 'PRESS', label: 'OUT Q0.0', codeHint: '-( )- Q0.0' },
    ],
    testVectors: [
      { name: 'Kiri saja → Q0.0 OFF', bits: { 'I0.0': true, 'I0.2': false }, expectBits: { 'Q0.0': false } },
      { name: 'Kanan saja → Q0.0 OFF', bits: { 'I0.0': false, 'I0.2': true }, expectBits: { 'Q0.0': false } },
      { name: 'Keduanya ditekan → Q0.0 ON', bits: { 'I0.0': true, 'I0.2': true }, expectBits: { 'Q0.0': true } },
    ],
  },
  {
    id: 'blank-04-set-rst',
    number: 4,
    title: 'Latch Alarm dengan SET & RST',
    difficulty: 'Dasar',
    goal: 'Saat sensor bahaya I0.0 aktif sesaat, alarm Q0.1 harus mengunci (1). Saat tombol Reset I0.1 ditekan, alarm kembali padam (0).',
    hint: 'Gunakan koil pengunci -(S)- untuk menyalakan alarm permanen dan -(R)- untuk me-resetnya.',
    explanation: 'SET mempertahankan bit tetap 1 walau I0.0 kembali 0; RST memaksa bit kembali menjadi 0.',
    networks: [
      {
        id: 'bn-4a',
        number: 1,
        title: 'Kunci Alarm',
        elements: [
          { id: 'bn-4a-1', kind: 'NO', address: 'I0.0', tag: 'SENSOR_ERR' },
          { id: 'slot-4a', kind: 'SET', address: '?', tag: 'Kosong' },
        ],
      },
      {
        id: 'bn-4b',
        number: 2,
        title: 'Reset Alarm',
        elements: [
          { id: 'bn-4b-1', kind: 'NO', address: 'I0.1', tag: 'PB_RESET' },
          { id: 'slot-4b', kind: 'RST', address: '?', tag: 'Kosong' },
        ],
      },
    ],
    slots: [
      { slotId: 'slot-4a', networkIndex: 0, elementIndex: 1, label: 'Koil Kunci', expectedOptionId: 'opt-set-q01' },
      { slotId: 'slot-4b', networkIndex: 1, elementIndex: 1, label: 'Koil Reset', expectedOptionId: 'opt-rst-q01' },
    ],
    palette: [
      { id: 'opt-set-q01', kind: 'SET', address: 'Q0.1', tag: 'ALARM', label: 'SET Q0.1', codeHint: '-(S)- Q0.1' },
      { id: 'opt-rst-q01', kind: 'RST', address: 'Q0.1', tag: 'ALARM', label: 'RST Q0.1', codeHint: '-(R)- Q0.1' },
      { id: 'opt-out-q01', kind: 'OUT', address: 'Q0.1', tag: 'ALARM', label: 'OUT Q0.1', codeHint: '-( )- Q0.1' },
      { id: 'opt-no-q01', kind: 'NO', address: 'Q0.1', tag: 'ALARM', label: 'NO Q0.1', codeHint: '-| |- Q0.1' },
    ],
    testVectors: [
      { name: 'Sensor aktif → Alarm ON', bits: { 'I0.0': true, 'I0.1': false }, expectBits: { 'Q0.1': true } },
      { name: 'Sensor lepas → Tetap terkunci ON', bits: { 'I0.0': false, 'I0.1': false }, expectBits: { 'Q0.1': true } },
      { name: 'Reset ditekan → Alarm OFF', bits: { 'I0.0': false, 'I0.1': true }, expectBits: { 'Q0.1': false } },
    ],
  },
  {
    id: 'blank-05-interlock',
    number: 5,
    title: 'Interlock Motor Forward–Reverse',
    difficulty: 'Dasar',
    goal: 'Motor Forward Q0.0 tidak boleh menyala apabila Motor Reverse Q0.1 sedang aktif.',
    hint: 'Tambahkan kontak NC dari alamat motor lawan (Q0.1) secara seri sebelum koil Q0.0.',
    explanation: 'Interlock silang NC mencegah kedua kontaktor menarik bersamaan dan menghindari hubung singkat fasa.',
    networks: [
      {
        id: 'bn-5',
        number: 1,
        title: 'Motor Forward dengan Interlock',
        elements: [
          { id: 'bn-5-a', kind: 'NO', address: 'I0.0', tag: 'PB_FWD' },
          { id: 'slot-5', kind: 'NC', address: '?', tag: 'Kosong' },
          { id: 'bn-5-out', kind: 'OUT', address: 'Q0.0', tag: 'KM_FWD' },
        ],
      },
    ],
    slots: [
      { slotId: 'slot-5', networkIndex: 0, elementIndex: 1, label: 'Interlock', expectedOptionId: 'opt-nc-q01' },
    ],
    palette: [
      { id: 'opt-nc-q01', kind: 'NC', address: 'Q0.1', tag: 'KM_REV', label: 'NC Q0.1', codeHint: '-|/|- Q0.1' },
      { id: 'opt-no-q01', kind: 'NO', address: 'Q0.1', tag: 'KM_REV', label: 'NO Q0.1', codeHint: '-| |- Q0.1' },
      { id: 'opt-nc-q00', kind: 'NC', address: 'Q0.0', tag: 'KM_FWD', label: 'NC Q0.0', codeHint: '-|/|- Q0.0' },
      { id: 'opt-no-i01', kind: 'NO', address: 'I0.1', tag: 'PB_REV', label: 'NO I0.1', codeHint: '-| |- I0.1' },
    ],
    testVectors: [
      { name: 'FWD=1, REV=0 → Q0.0 ON', bits: { 'I0.0': true, 'Q0.1': false }, expectBits: { 'Q0.0': true } },
      { name: 'FWD=1, REV=1 → Diblokir (Q0.0 OFF)', bits: { 'I0.0': true, 'Q0.1': true }, expectBits: { 'Q0.0': false } },
    ],
  },
  {
    id: 'blank-06-ton',
    number: 6,
    title: 'Timer Tunda Nyala (TON 2 detik)',
    difficulty: 'Menengah',
    goal: 'Konveyor Q0.0 baru menyala 2 detik (2000 ms) setelah tombol I0.0 ditahan aktif.',
    hint: 'Gunakan blok timer TON dengan preset PT = 2000 ms.',
    explanation: 'TON menunda output Q menjadi 1 hingga waktu akumulasi ET mencapai preset PT.',
    networks: [
      {
        id: 'bn-6',
        number: 1,
        title: 'Tunda Nyala Konveyor',
        elements: [
          { id: 'bn-6-a', kind: 'NO', address: 'I0.0', tag: 'START' },
          { id: 'slot-6', kind: 'TON', instanceName: 'T1', operands: { PT: '2000' }, tag: 'Kosong' },
          { id: 'bn-6-out', kind: 'OUT', address: 'Q0.0', tag: 'KONVEYOR' },
        ],
      },
    ],
    slots: [
      { slotId: 'slot-6', networkIndex: 0, elementIndex: 1, label: 'Blok Timer', expectedOptionId: 'opt-ton-2s' },
    ],
    palette: [
      { id: 'opt-ton-2s', kind: 'TON', address: 'T1', operands: { PT: '2000' }, tag: 'T1', label: 'TON 2000ms', codeHint: '[TON T1 2s]' },
      { id: 'opt-tof-2s', kind: 'TOF', address: 'T1', operands: { PT: '2000' }, tag: 'T1', label: 'TOF 2000ms', codeHint: '[TOF T1 2s]' },
      { id: 'opt-no-i01', kind: 'NO', address: 'I0.1', tag: 'I0.1', label: 'NO I0.1', codeHint: '-| |- I0.1' },
      { id: 'opt-set-q00', kind: 'SET', address: 'Q0.0', tag: 'KONVEYOR', label: 'SET Q0.0', codeHint: '-(S)- Q0.0' },
    ],
    testVectors: [
      { name: 'Baru 1 detik → Belum nyala', bits: { 'I0.0': true }, steps: 2, dtMs: 500, expectBits: { 'Q0.0': false } },
      { name: 'Setelah 2,5 detik → Q0.0 ON', bits: { 'I0.0': true }, steps: 3, dtMs: 500, expectBits: { 'Q0.0': true } },
      { name: 'Input dilepas → Q0.0 OFF', bits: { 'I0.0': false }, steps: 1, dtMs: 100, expectBits: { 'Q0.0': false } },
    ],
    initialTimers: { T1: { PT: 2000 } },
  },
  {
    id: 'blank-07-mov',
    number: 7,
    title: 'Transfer Nilai Resep (MOV)',
    difficulty: 'Menengah',
    goal: 'Saat tombol resep I0.0 aktif, salin nilai konstanta 150 ke register kecepatan D100.',
    hint: 'Gunakan blok instruksi transfer data MOV dengan sumber K150 dan tujuan D100.',
    explanation: 'MOV menyalin nilai sumber ke register tujuan setiap kali input enable bernilai 1.',
    networks: [
      {
        id: 'bn-7',
        number: 1,
        title: 'Pilih Resep Cepat',
        elements: [
          { id: 'bn-7-a', kind: 'NO', address: 'I0.0', tag: 'RESEP_A' },
          { id: 'slot-7', kind: 'MOV', operands: { SRC: '?', DST: 'D100' }, tag: 'Kosong' },
        ],
      },
    ],
    slots: [
      { slotId: 'slot-7', networkIndex: 0, elementIndex: 1, label: 'Blok Data', expectedOptionId: 'opt-mov-150' },
    ],
    palette: [
      { id: 'opt-mov-150', kind: 'MOV', operands: { SRC: 'K150', DST: 'D100' }, label: 'MOV K150→D100', codeHint: '[MOV K150→D100]' },
      { id: 'opt-mov-50', kind: 'MOV', operands: { SRC: 'K50', DST: 'D100' }, label: 'MOV K50→D100', codeHint: '[MOV K50→D100]' },
      { id: 'opt-add-10', kind: 'ADD', operands: { IN1: 'D100', IN2: 'K10', DST: 'D100' }, label: 'ADD D100+10', codeHint: '[ADD +10]' },
      { id: 'opt-out-q00', kind: 'OUT', address: 'Q0.0', tag: 'Q0.0', label: 'OUT Q0.0', codeHint: '-( )- Q0.0' },
    ],
    initialWords: { D100: 0 },
    testVectors: [
      { name: 'I0.0 = 0 → D100 tetap 0', bits: { 'I0.0': false }, expectWords: { D100: 0 } },
      { name: 'I0.0 = 1 → D100 menjadi 150', bits: { 'I0.0': true }, expectWords: { D100: 150 } },
    ],
  },
  {
    id: 'blank-08-geq',
    number: 8,
    title: 'Alarm Suhu Tinggi (GEQ)',
    difficulty: 'Menengah',
    goal: 'Aktifkan kipas pendingin Q0.0 jika suhu register D100 mencapai 80 °C atau lebih (≥ 80).',
    hint: 'Pilih instruksi perbandingan GEQ (Greater Than or Equal) terhadap K80.',
    explanation: 'GEQ bernilai TRUE saat D100 ≥ 80 sehingga menyalakan Q0.0 sebagai proteksi panas.',
    networks: [
      {
        id: 'bn-8',
        number: 1,
        title: 'Proteksi Overheat',
        elements: [
          { id: 'slot-8', kind: 'GEQ', operands: { IN1: 'D100', IN2: '?' }, tag: 'Kosong' },
          { id: 'bn-8-out', kind: 'OUT', address: 'Q0.0', tag: 'KIPAS' },
        ],
      },
    ],
    slots: [
      { slotId: 'slot-8', networkIndex: 0, elementIndex: 0, label: 'Komparator', expectedOptionId: 'opt-geq-80' },
    ],
    palette: [
      { id: 'opt-geq-80', kind: 'GEQ', operands: { IN1: 'D100', IN2: 'K80' }, label: 'GEQ D100 ≥ 80', codeHint: '[GEQ D100 K80]' },
      { id: 'opt-leq-80', kind: 'LEQ', operands: { IN1: 'D100', IN2: 'K80' }, label: 'LEQ D100 ≤ 80', codeHint: '[LEQ D100 K80]' },
      { id: 'opt-equ-80', kind: 'EQU', operands: { IN1: 'D100', IN2: 'K80' }, label: 'EQU D100 = 80', codeHint: '[EQU D100 K80]' },
      { id: 'opt-mov-80', kind: 'MOV', operands: { SRC: 'K80', DST: 'D100' }, label: 'MOV K80→D100', codeHint: '[MOV K80→D100]' },
    ],
    initialWords: { D100: 60 },
    testVectors: [
      { name: 'D100 = 60 → Kipas OFF', words: { D100: 60 }, expectBits: { 'Q0.0': false } },
      { name: 'D100 = 80 → Kipas ON', words: { D100: 80 }, expectBits: { 'Q0.0': true } },
      { name: 'D100 = 95 → Kipas ON', words: { D100: 95 }, expectBits: { 'Q0.0': true } },
    ],
  },
  {
    id: 'blank-09-add',
    number: 9,
    title: 'Kalkulasi Total Produksi (ADD)',
    difficulty: 'Lanjut',
    goal: 'Saat pulsa I0.0 aktif, jumlahkan D100 + D102 lalu simpan hasilnya ke register D104.',
    hint: 'Gunakan blok matematika ADD dengan tujuan D104.',
    explanation: 'ADD menjumlahkan dua operan (D100 + D102) dan menulis totalnya ke register D104.',
    networks: [
      {
        id: 'bn-9',
        number: 1,
        title: 'Penjumlahan Dua Jalur',
        elements: [
          { id: 'bn-9-a', kind: 'NO', address: 'I0.0', tag: 'HITUNG' },
          { id: 'slot-9', kind: 'ADD', operands: { IN1: 'D100', IN2: 'D102', DST: '?' }, tag: 'Kosong' },
        ],
      },
    ],
    slots: [
      { slotId: 'slot-9', networkIndex: 0, elementIndex: 1, label: 'Blok Aritmetika', expectedOptionId: 'opt-add-d104' },
    ],
    palette: [
      { id: 'opt-add-d104', kind: 'ADD', operands: { IN1: 'D100', IN2: 'D102', DST: 'D104' }, label: 'ADD D100+D102→D104', codeHint: '[ADD→D104]' },
      { id: 'opt-sub-d104', kind: 'SUB', operands: { IN1: 'D100', IN2: 'D102', DST: 'D104' }, label: 'SUB D100−D102→D104', codeHint: '[SUB→D104]' },
      { id: 'opt-mul-d104', kind: 'MUL', operands: { IN1: 'D100', IN2: 'D102', DST: 'D104' }, label: 'MUL D100×D102→D104', codeHint: '[MUL→D104]' },
      { id: 'opt-mov-d104', kind: 'MOV', operands: { SRC: 'D100', DST: 'D104' }, label: 'MOV D100→D104', codeHint: '[MOV→D104]' },
    ],
    initialWords: { D100: 40, D102: 25, D104: 0 },
    testVectors: [
      { name: '40 + 25 → D104 = 65', bits: { 'I0.0': true }, words: { D100: 40, D102: 25 }, expectWords: { D104: 65 } },
      { name: '100 + 30 → D104 = 130', bits: { 'I0.0': true }, words: { D100: 100, D102: 30 }, expectWords: { D104: 130 } },
    ],
  },
  {
    id: 'blank-10-equ',
    number: 10,
    title: 'Deteksi Mode Auto Tepat = 2 (EQU)',
    difficulty: 'Lanjut',
    goal: 'Nyalakan indikator Mode Auto Q0.2 hanya ketika register mode D100 tepat bernilai 2.',
    hint: 'Gunakan komparator EQU untuk memeriksa kesamaan nilai persis.',
    explanation: 'EQU bernilai TRUE hanya jika IN1 sama persis dengan IN2 (D100 == 2).',
    networks: [
      {
        id: 'bn-10',
        number: 1,
        title: 'Status Mode Auto',
        elements: [
          { id: 'slot-10', kind: 'EQU', operands: { IN1: 'D100', IN2: '?' }, tag: 'Kosong' },
          { id: 'bn-10-out', kind: 'OUT', address: 'Q0.2', tag: 'MODE_AUTO' },
        ],
      },
    ],
    slots: [
      { slotId: 'slot-10', networkIndex: 0, elementIndex: 0, label: 'Komparator', expectedOptionId: 'opt-equ-2' },
    ],
    palette: [
      { id: 'opt-equ-2', kind: 'EQU', operands: { IN1: 'D100', IN2: 'K2' }, label: 'EQU D100 = 2', codeHint: '[EQU D100 K2]' },
      { id: 'opt-geq-2', kind: 'GEQ', operands: { IN1: 'D100', IN2: 'K2' }, label: 'GEQ D100 ≥ 2', codeHint: '[GEQ D100 K2]' },
      { id: 'opt-neq-2', kind: 'NEQ', operands: { IN1: 'D100', IN2: 'K2' }, label: 'NEQ D100 ≠ 2', codeHint: '[NEQ D100 K2]' },
      { id: 'opt-leq-2', kind: 'LEQ', operands: { IN1: 'D100', IN2: 'K2' }, label: 'LEQ D100 ≤ 2', codeHint: '[LEQ D100 K2]' },
    ],
    initialWords: { D100: 1 },
    testVectors: [
      { name: 'D100 = 1 → OFF', words: { D100: 1 }, expectBits: { 'Q0.2': false } },
      { name: 'D100 = 2 → ON', words: { D100: 2 }, expectBits: { 'Q0.2': true } },
      { name: 'D100 = 3 → OFF', words: { D100: 3 }, expectBits: { 'Q0.2': false } },
    ],
  },
];
