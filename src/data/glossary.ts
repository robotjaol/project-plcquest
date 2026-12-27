import type { GlossaryTerm } from '../types/plc';

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Scan Cycle (Siklus Pindai)',
    category: 'Arsitektur PLC',
    englishRef: 'PLC Scan Cycle',
    definition:
      'Satu putaran penuh kerja CPU PLC: membaca status input fisik ke Input Image Table, mengeksekusi seluruh jaringan program dari atas ke bawah, lalu memperbarui Output Image Table ke modul output fisik.',
    example: 'Jika Q0.0 diubah pada Network 1 dan Network 3, nilai yang dikirim ke terminal fisik adalah hasil evaluasi terakhir sebelum fase pembaruan output.',
  },
  {
    term: 'Self-Holding / Seal-In',
    category: 'Ladder Logic',
    englishRef: 'Seal-In / Latching Circuit',
    definition:
      'Rangkaian pengunci logika di mana kontak bantu NO dari koil output (atau bit internal) dipasang paralel dengan tombol Start sesaat (momentary), sehingga koil tetap menyala setelah tombol Start dilepas.',
    example: 'Paralel (I0.0 OR Q0.0) seri dengan NC I0.1 menuju koil Q0.0.',
  },
  {
    term: 'Interlock (Penguncian Silang)',
    category: 'Kontrol Motor',
    englishRef: 'Electrical & Software Interlock',
    definition:
      'Mekanisme pengaman yang mencegah dua aktuator berlawanan aktif secara bersamaan (misal Forward dan Reverse pada motor 3 fasa agar tidak terjadi hubung singkat fasa). Wajib ada secara elektrik (kontak bantu NC) maupun di program PLC.',
  },
  {
    term: 'PNP Sensor (Sourcing)',
    category: 'Sensor & Wiring',
    englishRef: 'PNP / Sourcing Sensor',
    definition:
      'Sensor 3-kabel yang mengeluarkan tegangan positif (+24 VDC) pada kabel sinyal hitam saat mendeteksi objek. Dipasangkan dengan kartu input PLC tipe Sinking (Common 0V).',
  },
  {
    term: 'NPN Sensor (Sinking)',
    category: 'Sensor & Wiring',
    englishRef: 'NPN / Sinking Sensor',
    definition:
      'Sensor 3-kabel yang menghubungkan kabel sinyal hitam ke negatif (0 VDC / GND) saat aktif. Dipasangkan dengan kartu input PLC tipe Sourcing (Common +24V).',
  },
  {
    term: 'Normally Open (NO)',
    category: 'Kontak & Instruksi',
    englishRef: 'Normally Open Contact / XIC',
    definition:
      'Pada perangkat fisik berarti kontak terbuka saat tidak ditekan. Di Ladder Diagram, instruksi NO (XIC) bernilai TRUE apabila bit memorinya bernilai 1.',
  },
  {
    term: 'Normally Closed (NC)',
    category: 'Kontak & Instruksi',
    englishRef: 'Normally Closed Contact / XIO',
    definition:
      'Pada perangkat fisik berarti kontak tertutup saat normal (misal tombol Stop dan E-Stop). Di Ladder Diagram, instruksi NC (XIO) bernilai TRUE apabila bit memorinya bernilai 0.',
    example: 'Hati-hati! Jika tombol Stop fisik bertipe NC (mengirim 1 saat normal), maka di Ladder sering dipakai instruksi NO (XIC) agar terputus saat tombol ditekan (bit berubah ke 0).',
  },
  {
    term: 'Input Image Table',
    category: 'Arsitektur PLC',
    englishRef: 'Process Image Input (PII)',
    definition:
      'Area memori internal CPU yang menyimpan salinan status semua input fisik selama satu siklus scan agar logika program melihat kondisi input yang konsisten.',
  },
  {
    term: 'Rising Edge / One-Shot',
    category: 'Timer & Counter',
    englishRef: 'Positive Edge (P_TRIG / ONS / LDP)',
    definition:
      'Deteksi transisi sinyal dari 0 ke 1 yang hanya menghasilkan pulsa TRUE selama tepat satu siklus scan.',
    example: 'Dipakai agar tombol atau sensor yang tertahan lama hanya menambah nilai counter atau register satu kali.',
  },
  {
    term: 'TON (Timer On-Delay)',
    category: 'Timer & Counter',
    englishRef: 'On-Delay Timer',
    definition:
      'Timer yang mulai menghitung waktu (ET) saat input IN menjadi TRUE. Output Q baru menjadi TRUE setelah ET mencapai PT. Jika IN turun ke FALSE sebelum PT, ET langsung kembali ke 0.',
  },
  {
    term: 'TOF (Timer Off-Delay)',
    category: 'Timer & Counter',
    englishRef: 'Off-Delay Timer',
    definition:
      'Saat IN menjadi TRUE, output Q langsung TRUE. Saat IN turun ke FALSE, timer mulai menghitung tunda mati (ET) dan Q tetap TRUE sampai ET mencapai PT.',
  },
  {
    term: 'Retentive Timer (RTO / TONR)',
    category: 'Timer & Counter',
    englishRef: 'Retentive On-Delay Timer',
    definition:
      'Timer tunda nyala yang TIDAK mereset nilai waktu terakumulasi (ET) ketika input IN turun ke FALSE. Nilai ET hanya kembali ke 0 jika input reset (R) diaktifkan.',
  },
  {
    term: 'Data Register (Word)',
    category: 'Data & Matematika',
    englishRef: 'Word Register (D / MW / INT)',
    definition:
      'Lokasi memori berukuran 16-bit (atau 32-bit untuk Double Word/DINT/REAL) yang menyimpan angka proses seperti resep, jumlah batch, nilai sensor analog, atau hasil perhitungan.',
  },
  {
    term: 'Sinyal 4–20 mA (Live Zero)',
    category: 'Instrumentasi',
    englishRef: '4–20 mA Current Loop',
    definition:
      'Standar arus analog industri. Nilai 4 mA menandakan 0% skala pengukuran sekaligus membuktikan kabel tidak putus. Jika arus turun ke 0 mA, PLC mendeteksi kondisi wire-break / gangguan sensor.',
  },
  {
    term: 'Scaling (Linearisasi Analog)',
    category: 'Instrumentasi',
    englishRef: 'Analog Linear Scaling',
    definition:
      'Proses mengubah nilai mentah ADC modul analog (misal 0–27648 pada Siemens S7-1200) menjadi satuan teknik nyata seperti 0–100 °C atau 0–10 bar.',
    example: 'Rumus: EU = EU_min + ((Raw - Raw_min) / (Raw_max - Raw_min)) × (EU_max - EU_min).',
  },
  {
    term: 'Hysteresis (Deadband)',
    category: 'Kontrol Proses',
    englishRef: 'Hysteresis / Deadband',
    definition:
      'Selisih ambang batas hidup dan mati pada kontrol ON/OFF atau PID agar aktuator (katup/kontaktor) tidak berkedip cepat (chattering) akibat gangguan kecil di sekitar setpoint.',
  },
  {
    term: 'PID (Proportional-Integral-Derivative)',
    category: 'Kontrol Proses',
    englishRef: 'PID Closed-Loop Control',
    definition:
      'Algoritma kendali loop tertutup yang menghitung keluaran (MV) dari galat e = SP − PV. P merespons galat saat ini, I menghapus steady-state error, dan D meredam laju perubahan/overshoot.',
  },
  {
    term: 'Modbus RTU / TCP',
    category: 'Komunikasi Industri',
    englishRef: 'Modbus Fieldbus Protocol',
    definition:
      'Protokol komunikasi master-slave / client-server yang paling populer untuk menghubungkan PLC, HMI, VFD, dan power meter. RTU berjalan di RS-485 serial, TCP berjalan di Ethernet port 502.',
  },
];

export const SYMBOL_REFERENCE: Array<{
  symbol: string;
  name: string;
  group: 'Ladder' | 'Listrik';
  iec: string;
  meaning: string;
}> = [
  { symbol: '—| |—', name: 'Normally Open (NO)', group: 'Ladder', iec: 'NO / XIC / LD', meaning: 'Menghantar arus logika bila bit bernilai 1.' },
  { symbol: '—|/|—', name: 'Normally Closed (NC)', group: 'Ladder', iec: 'NC / XIO / LDI', meaning: 'Menghantar arus logika bila bit bernilai 0.' },
  { symbol: '—|P|—', name: 'Positive Edge (Rising)', group: 'Ladder', iec: 'P_TRIG / ONS', meaning: 'Aktif 1 scan saat bit transisi 0 → 1.' },
  { symbol: '—|N|—', name: 'Negative Edge (Falling)', group: 'Ladder', iec: 'N_TRIG / OSF', meaning: 'Aktif 1 scan saat bit transisi 1 → 0.' },
  { symbol: '—( )—', name: 'Output Coil', group: 'Ladder', iec: 'OUT / OTE', meaning: 'Menulis 1 jika rung TRUE, menulis 0 jika rung FALSE.' },
  { symbol: '—(S)—', name: 'Set / Latch Coil', group: 'Ladder', iec: 'SET / OTL', meaning: 'Menulis 1 dan menahan nilai walaupun rung kembali FALSE.' },
  { symbol: '—(R)—', name: 'Reset / Unlatch Coil', group: 'Ladder', iec: 'RST / OTU', meaning: 'Menulis 0 pada bit, timer retentif, atau counter.' },
  { symbol: '[TON]', name: 'Timer On-Delay', group: 'Ladder', iec: 'TON / TMR', meaning: 'Menunda aktif output Q selama preset PT saat IN = 1.' },
  { symbol: '[TOF]', name: 'Timer Off-Delay', group: 'Ladder', iec: 'TOF', meaning: 'Menunda mati output Q selama PT setelah IN → 0.' },
  { symbol: '[CTU]', name: 'Count Up Counter', group: 'Ladder', iec: 'CTU / CNT', meaning: 'Menambah CV tiap pulsa naik CU; Q = 1 saat CV ≥ PV.' },
  { symbol: '[MOV]', name: 'Move / Transfer Data', group: 'Ladder', iec: 'MOV / MOVE', meaning: 'Menyalin nilai dari SRC ke DST saat EN = 1.' },
  { symbol: '[ADD]', name: 'Penjumlahan Register', group: 'Ladder', iec: 'ADD', meaning: 'Menghitung IN1 + IN2 dan menyimpan hasil ke OUT.' },
  { symbol: '[GEQ]', name: 'Perbandingan ≥', group: 'Ladder', iec: 'CMP / GE / GEQ', meaning: 'TRUE jika IN1 lebih besar atau sama dengan IN2.' },
  { symbol: 'OL (95-96)', name: 'Thermal Overload Relay', group: 'Listrik', iec: 'F / TOR', meaning: 'Melindungi motor dari arus lebih berkepanjangan.' },
  { symbol: 'K1 / KM1', name: 'Kontaktor Daya', group: 'Listrik', iec: 'KM / MC', meaning: 'Saklar elektromagnetik arus besar untuk motor 3 fasa.' },
  { symbol: 'E-STOP', name: 'Emergency Stop NC', group: 'Listrik', iec: 'S0 / E-STOP', meaning: 'Tombol jamur pengaman keras (hardwired) pemutus daya.' },
];
