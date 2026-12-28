import type { Difficulty, PlcQuestion, QuestionOption, VendorId } from '../types/plc';
import type { PracticeTierDef, PracticeTrackId, PracticeTrackMeta } from '../types/practice';

export const PRACTICE_STAGES_PER_TRACK = 51;
export const QUESTIONS_PER_STAGE = 20;
export const QUESTIONS_PER_TRACK = PRACTICE_STAGES_PER_TRACK * QUESTIONS_PER_STAGE; // 1020

export const PRACTICE_TIERS: PracticeTierDef[] = [
  { id: 'Pemula', label: 'Pemula', startStage: 1, endStage: 10 },
  { id: 'Dasar', label: 'Dasar', startStage: 11, endStage: 20 },
  { id: 'Menengah', label: 'Menengah', startStage: 21, endStage: 30 },
  { id: 'Lanjut', label: 'Lanjut', startStage: 31, endStage: 40 },
  { id: 'Ahli', label: 'Ahli', startStage: 41, endStage: 50 },
  { id: 'Master', label: 'Master', startStage: 51, endStage: 51 },
];

export const PRACTICE_TRACKS: PracticeTrackMeta[] = [
  {
    id: 'sensor',
    title: 'Sensor & Instrumentasi',
    shortTitle: 'Sensor',
    subtitle: 'PNP/NPN, 4–20 mA, scaling ADC, RTD PT100, encoder, ultrasonik & hysteresis.',
    accentColor: '#1CB0F6',
    accentShadow: '#1899D6',
    softBg: '#F0F9FF',
    totalStages: PRACTICE_STAGES_PER_TRACK,
    questionsPerStage: QUESTIONS_PER_STAGE,
    totalQuestions: QUESTIONS_PER_TRACK,
    iconName: 'radio',
  },
  {
    id: 'maintenance',
    title: 'Maintenance & Troubleshooting',
    shortTitle: 'Maintenance',
    subtitle: 'Diagnosis fault nyata, E-Stop fail-safe, noise kabel, double-coil, LOTO & proteksi.',
    accentColor: '#FF9600',
    accentShadow: '#D97E00',
    softBg: '#FFF7ED',
    totalStages: PRACTICE_STAGES_PER_TRACK,
    questionsPerStage: QUESTIONS_PER_STAGE,
    totalQuestions: QUESTIONS_PER_TRACK,
    iconName: 'wrench',
  },
  {
    id: 'ladder',
    title: 'Programming Ladder',
    shortTitle: 'Ladder',
    subtitle: 'Kode simbol NO/NC/SET/RST, TON/TOF/CTU, MOV/ADD/CMP & ekivalensi vendor.',
    accentColor: '#58CC02',
    accentShadow: '#46A302',
    softBg: '#F0FDF4',
    totalStages: PRACTICE_STAGES_PER_TRACK,
    questionsPerStage: QUESTIONS_PER_STAGE,
    totalQuestions: QUESTIONS_PER_TRACK,
    iconName: 'cpu',
  },
  {
    id: 'sjt',
    title: 'Situational Judgement',
    shortTitle: 'Judgement',
    subtitle: 'Keputusan insinyur pabrik: keselamatan, bypass, downtime, eskalasi & commissioning.',
    accentColor: '#CE82FF',
    accentShadow: '#A568CC',
    softBg: '#FAF5FF',
    totalStages: PRACTICE_STAGES_PER_TRACK,
    questionsPerStage: QUESTIONS_PER_STAGE,
    totalQuestions: QUESTIONS_PER_TRACK,
    iconName: 'compass',
  },
];

export const TRACKS_BY_ID: Record<PracticeTrackId, PracticeTrackMeta> = Object.fromEntries(
  PRACTICE_TRACKS.map((t) => [t.id, t])
) as Record<PracticeTrackId, PracticeTrackMeta>;

// Deterministic fast PRNG (Mulberry32) so every question index always yields the exact same problem
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

function uniqueNumberDistractors(
  rng: () => number,
  correct: number,
  step: number,
  count = 3,
  minVal?: number
): number[] {
  const set = new Set<number>([correct]);
  const offsets = [-3, -2, -1, 1, 2, 3, 4, -4, 5, 10, -5];
  let guard = 0;
  while (set.size < count + 1 && guard < 40) {
    guard++;
    const mult = pick(rng, offsets);
    let cand = Math.round((correct + mult * step) * 100) / 100;
    if (minVal !== undefined && cand < minVal) cand = Math.round((correct + Math.abs(mult) * step) * 100) / 100;
    if (cand !== correct) set.add(cand);
  }
  return Array.from(set).filter((v) => v !== correct).slice(0, count);
}

function shuffleWithRng<T>(rng: () => number, list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function getTierForStage(stageNumber: number): PracticeTierDef {
  return (
    PRACTICE_TIERS.find((t) => stageNumber >= t.startStage && stageNumber <= t.endStage) ??
    PRACTICE_TIERS[0]
  );
}

function stageDifficulty(stageNumber: number): Difficulty {
  if (stageNumber <= 10) return 'Pemula';
  if (stageNumber <= 20) return 'Dasar';
  if (stageNumber <= 30) return 'Menengah';
  if (stageNumber <= 40) return 'Lanjut';
  return 'Ahli';
}

const INPUT_ADDRS = ['I0.0', 'I0.1', 'I0.2', 'I0.3', 'I0.4', 'I0.5', 'I0.6', 'I0.7', 'I1.0', 'I1.2'];
const OUTPUT_ADDRS = ['Q0.0', 'Q0.1', 'Q0.2', 'Q0.3', 'Q0.4', 'Q0.5', 'Q1.0'];
const MEM_ADDRS = ['M0.0', 'M0.1', 'M0.2', 'M0.5', 'M1.0', 'M2.0'];
const WORD_ADDRS = ['D100', 'D102', 'D104', 'D110', 'MW10', 'MW12', 'MW20', 'MW24'];
const AI_ADDRS = ['IW64', 'IW66', 'IW68', 'AIW0', 'AIW2'];
const TIMER_IDS = ['T1', 'T2', 'T3', 'T4', 'T5', 'TON_01', 'TON_02'];
const COUNTER_IDS = ['C1', 'C2', 'C3', 'CTU_01', 'CTU_02'];
const VENDORS: VendorId[] = ['IEC', 'SIEMENS', 'ALLEN_BRADLEY', 'MITSUBISHI', 'OMRON', 'SCHNEIDER'];

// ---------------------------------------------------------------------------
// 1. SENSOR & INSTRUMENTATION QUESTION FACTORY (12 real templates)
// ---------------------------------------------------------------------------
function makeSensorQuestion(id: string, idx: number, stage: number): PlcQuestion {
  const rng = createRng(100003 + idx * 7919);
  const diff = stageDifficulty(stage);
  const template = idx % 12;
  const ai = pick(rng, AI_ADDRS);
  const di = pick(rng, INPUT_ADDRS);

  if (template === 0) {
    // 4-20 mA linear scaling
    const pct = pick(rng, [0, 10, 20, 25, 40, 50, 60, 75, 80, 90, 100]);
    const maxEng = pick(rng, [100, 150, 200, 250, 400, 500, 1000]);
    const unit = pick(rng, ['°C', 'bar', 'cm', 'L/mnt', 'kPa', 'mm']);
    const ma = Number((4 + (pct / 100) * 16).toFixed(1));
    const eng = Math.round((pct / 100) * maxEng);
    const wrongs = uniqueNumberDistractors(rng, eng, Math.max(5, Math.round(maxEng * 0.1)), 3, 0);
    const options: QuestionOption[] = shuffleWithRng(rng, [
      { id: 'a', text: `${eng} ${unit}`, codeHint: `${eng} ${unit}` },
      ...wrongs.map((w, k) => ({ id: String.fromCharCode(98 + k), text: `${w} ${unit}`, codeHint: `${w} ${unit}` })),
    ]);
    return {
      id,
      worldId: 7,
      lessonId: 'w7-l1',
      instructionRef: 'SCALE_X',
      vendor: 'IEC',
      format: 'hitung_register',
      difficulty: diff,
      prompt: `Transmitter 4–20 mA (rentang 0–${maxEng} ${unit}) pada ${ai} mengirim arus ${ma} mA. Nilai proses terukur adalah...`,
      options,
      correctIds: ['a'],
      explanation: `Arus ${ma} mA = (${ma} − 4) / 16 = ${pct}% dari rentang. ${pct}% × ${maxEng} = ${eng} ${unit}.`,
      hint: 'Rumus: PV = ((I_mA − 4) / 16) × rentang penuh.',
      xpValue: 12,
    };
  }

  if (template === 1) {
    // Siemens raw ADC 0-27648 -> mA
    const pct = pick(rng, [0, 25, 50, 75, 100, 10, 20, 40, 60, 80]);
    const raw = Math.round((pct / 100) * 27648);
    const ma = Number((4 + (pct / 100) * 16).toFixed(1));
    const wrongs = uniqueNumberDistractors(rng, raw, 2765, 3, 0);
    const options = shuffleWithRng(rng, [
      { id: 'a', text: `Nilai mentah ADC ${raw}`, codeHint: `${ai} = ${raw}` },
      ...wrongs.map((w, k) => ({ id: String.fromCharCode(98 + k), text: `Nilai mentah ADC ${w}`, codeHint: `${ai} = ${w}` })),
    ]);
    return {
      id,
      worldId: 7,
      lessonId: 'w7-l2',
      instructionRef: 'NORM_X',
      vendor: 'SIEMENS',
      format: 'hitung_register',
      difficulty: diff,
      prompt: `Modul analog Siemens S7-1200 (0–27648) membaca arus ${ma} mA dari transmitter pada ${ai}. Angka raw di register ${ai} adalah...`,
      options,
      correctIds: ['a'],
      explanation: `Pada S7-1200, 4 mA = 0 dan 20 mA = 27648. Arus ${ma} mA setara ${pct}% → ${raw}.`,
      hint: 'Kalikan persentase rentang dengan 27648.',
      xpValue: 12,
    };
  }

  if (template === 2) {
    // Wire-break / live zero detection
    const ma = pick(rng, [0, 0.2, 0.5, 1.2, 2.0, 2.8, 3.1]);
    const sensor = pick(rng, ['sensor level tangki', 'transmitter tekanan pipa', 'RTD PT100 transmitter', 'flowmeter magnetik']);
    const options = shuffleWithRng(rng, [
      { id: 'a', text: 'Indikasi kabel putus (wire-break) atau catu loop hilang', codeHint: 'FAULT < 3.6 mA' },
      { id: 'b', text: 'Proses tepat berada di nilai 0% yang normal', codeHint: 'NORMAL 0%' },
      { id: 'c', text: 'Proses sedang overload di atas 120%', codeHint: 'OVER > 20 mA' },
      { id: 'd', text: 'Resolusi ADC otomatis berubah menjadi 8-bit', codeHint: 'ADC MODE' },
    ]);
    return {
      id,
      worldId: 7,
      lessonId: 'w7-l1',
      instructionRef: 'LIM',
      vendor: 'IEC',
      format: 'diagnosis_mesin',
      difficulty: diff,
      prompt: `PLC membaca arus ${ma} mA dari ${sensor} 4–20 mA pada ${ai}. Bagaimana sistem harus menafsirkan sinyal ini?`,
      options,
      correctIds: ['a'],
      explanation: `Standar live-zero memakai 4 mA sebagai 0%. Arus ${ma} mA berada di bawah ambang aman 3,6 mA sehingga wajib memicu alarm wire-break.`,
      xpValue: 12,
    };
  }

  if (template === 3) {
    // PNP vs NPN sensor wiring
    const isPnp = rng() > 0.5;
    const brand = isPnp ? 'Eropa / Siemens (sinking input, COM ke 0V)' : 'Jepang / Mitsubishi (sourcing input, COM ke +24V)';
    const correct = isPnp ? 'Sensor PNP (output mengeluarkan +24 VDC saat aktif)' : 'Sensor NPN (output menarik sinyal ke 0 VDC saat aktif)';
    const correctCode = isPnp ? 'PNP (+24V OUT)' : 'NPN (0V SINK)';
    const wrong1 = isPnp ? 'Sensor NPN (output menarik ke 0 VDC)' : 'Sensor PNP (output memberi +24 VDC)';
    const options = shuffleWithRng(rng, [
      { id: 'a', text: correct, codeHint: correctCode },
      { id: 'b', text: wrong1, codeHint: isPnp ? 'NPN (0V SINK)' : 'PNP (+24V OUT)' },
      { id: 'c', text: 'Sensor 4–20 mA langsung ke terminal digital', codeHint: 'AI → DI' },
      { id: 'd', text: 'Trafo arus 5 A AC ke port 24 VDC', codeHint: 'CT AC' },
    ]);
    return {
      id,
      worldId: 1,
      lessonId: 'w1-l2',
      vendor: isPnp ? 'SIEMENS' : 'MITSUBISHI',
      format: 'pilihan_ganda',
      difficulty: diff,
      prompt: `Anda memasang sensor proximity 3-kabel pada modul input PLC standar ${brand} di alamat ${di}. Jenis sensor yang cocok adalah...`,
      options,
      correctIds: ['a'],
      explanation: isPnp
        ? 'Input sinking (COM ke 0V) membutuhkan arus masuk (+24V) dari sensor PNP agar optocoupler input menyala.'
        : 'Input sourcing (COM ke +24V) membutuhkan sensor NPN yang menarik titik input ke 0V agar arus mengalir.',
      xpValue: 12,
    };
  }

  if (template === 4) {
    // Inductive vs Capacitive vs Optical selection
    const targets = [
      { obj: 'baut baja berjarak 4 mm di area berminyak', ans: 'Sensor Induktif', code: 'INDUCTIVE' },
      { obj: 'level biji plastik atau tepung di dalam silo non-logam', ans: 'Sensor Kapasitif', code: 'CAPACITIVE' },
      { obj: 'kardus cokelat di konveyor berjarak 1,5 m', ans: 'Sensor Fotoelektrik Retroreflective / Thru-Beam', code: 'OPTICAL' },
      { obj: 'botol kaca bening di jalur pengisian cepat', ans: 'Sensor Fotoelektrik Clear-Object / Polarized', code: 'PHOTO POL' },
    ];
    const picked = pick(rng, targets);
    const others = targets.filter((t) => t.ans !== picked.ans);
    const options = shuffleWithRng(rng, [
      { id: 'a', text: picked.ans, codeHint: picked.code },
      ...others.map((o, k) => ({ id: String.fromCharCode(98 + k), text: o.ans, codeHint: o.code })),
    ]);
    return {
      id,
      worldId: 0,
      lessonId: 'w0-l3',
      vendor: 'IEC',
      format: 'pilihan_ganda',
      difficulty: diff,
      prompt: `Untuk mendeteksi ${picked.obj} menuju input ${di}, jenis sensor lapangan paling tepat adalah...`,
      options,
      correctIds: ['a'],
      explanation: `${picked.ans} dirancang khusus untuk karakteristik material dan jarak deteksi tersebut dengan ketahanan lingkungan terbaik.`,
      xpValue: 10,
    };
  }

  if (template === 5) {
    // Encoder PPR & RPM pulse frequency
    const ppr = pick(rng, [100, 200, 250, 360, 500, 600, 1000]);
    const rpm = pick(rng, [60, 120, 180, 300, 600, 1200]);
    const hz = Math.round((ppr * rpm) / 60);
    const wrongs = uniqueNumberDistractors(rng, hz, Math.max(50, Math.round(hz * 0.25)), 3, 1);
    const options = shuffleWithRng(rng, [
      { id: 'a', text: `${hz} Hz (pulsa/detik)`, codeHint: `HSC ${hz} Hz` },
      ...wrongs.map((w, k) => ({ id: String.fromCharCode(98 + k), text: `${w} Hz (pulsa/detik)`, codeHint: `HSC ${w} Hz` })),
    ]);
    return {
      id,
      worldId: 0,
      lessonId: 'w0-l3',
      vendor: 'IEC',
      format: 'hitung_register',
      difficulty: diff,
      prompt: `Encoder inkremental ${ppr} PPR terpasang pada poros motor berkecepatan ${rpm} RPM. Frekuensi pulsa ke High-Speed Counter (HSC) adalah...`,
      options,
      correctIds: ['a'],
      explanation: `f = (PPR × RPM) / 60 = (${ppr} × ${rpm}) / 60 = ${hz} Hz.`,
      hint: 'Bagi hasil kali PPR dan RPM dengan 60 detik.',
      xpValue: 14,
    };
  }

  if (template === 6) {
    // 0-10 V analog conversion
    const v = pick(rng, [0, 1, 2, 2.5, 4, 5, 6, 7.5, 8, 9, 10]);
    const maxEng = pick(rng, [50, 100, 150, 200, 300, 500]);
    const unit = pick(rng, ['Hz', '°C', 'bar', '%']);
    const eng = Number(((v / 10) * maxEng).toFixed(1));
    const wrongs = uniqueNumberDistractors(rng, eng, Math.max(5, Math.round(maxEng * 0.1)), 3, 0);
    const options = shuffleWithRng(rng, [
      { id: 'a', text: `${eng} ${unit}`, codeHint: `${v}V → ${eng}` },
      ...wrongs.map((w, k) => ({ id: String.fromCharCode(98 + k), text: `${w} ${unit}`, codeHint: `${v}V → ${w}` })),
    ]);
    return {
      id,
      worldId: 7,
      lessonId: 'w7-l1',
      instructionRef: 'SCALE',
      vendor: 'IEC',
      format: 'hitung_register',
      difficulty: diff,
      prompt: `Sinyal analog 0–10 VDC pada ${ai} diskalakan 0–${maxEng} ${unit}. Bila multimeter membaca ${v} VDC, nilai prosesnya adalah...`,
      options,
      correctIds: ['a'],
      explanation: `${v} V / 10 V = ${Math.round((v / 10) * 100)}% → ${eng} ${unit}.`,
      xpValue: 12,
    };
  }

  if (template === 7) {
    // Hysteresis / deadband switching
    const sp = pick(rng, [50, 60, 70, 75, 80, 90, 100]);
    const hyst = pick(rng, [4, 5, 6, 8, 10]);
    const unit = pick(rng, ['°C', 'cm', 'bar']);
    const offPoint = sp - hyst;
    const wrongs = uniqueNumberDistractors(rng, offPoint, hyst, 3, 0);
    const options = shuffleWithRng(rng, [
      { id: 'a', text: `Turun mencapai ≤ ${offPoint} ${unit}`, codeHint: `OFF <= ${offPoint}` },
      ...wrongs.map((w, k) => ({ id: String.fromCharCode(98 + k), text: `Turun mencapai ≤ ${w} ${unit}`, codeHint: `OFF <= ${w}` })),
    ]);
    return {
      id,
      worldId: 7,
      lessonId: 'w7-l3',
      instructionRef: 'CMP',
      vendor: 'IEC',
      format: 'pilihan_ganda',
      difficulty: diff,
      prompt: `Alarm aktif saat nilai sensor ≥ ${sp} ${unit} dengan hysteresis ${hyst} ${unit}. Agar tidak terjadi chattering, alarm baru padam saat nilai...`,
      options,
      correctIds: ['a'],
      explanation: `Batas reset = Setpoint − Hysteresis = ${sp} − ${hyst} = ${offPoint} ${unit}.`,
      xpValue: 12,
    };
  }

  if (template === 8) {
    // RTD PT100 resistance check
    const pts = [
      { t: 0, r: 100 },
      { t: 25, r: 109.7 },
      { t: 50, r: 119.4 },
      { t: 100, r: 138.5 },
      { t: 150, r: 157.3 },
    ];
    const picked = pick(rng, pts);
    const others = pts.filter((p) => p.t !== picked.t).slice(0, 3);
    const options = shuffleWithRng(rng, [
      { id: 'a', text: `± ${picked.r} Ω`, codeHint: `${picked.r} Ohm` },
      ...others.map((o, k) => ({ id: String.fromCharCode(98 + k), text: `± ${o.r} Ω`, codeHint: `${o.r} Ohm` })),
    ]);
    return {
      id,
      worldId: 7,
      lessonId: 'w7-l3',
      vendor: 'IEC',
      format: 'pilihan_ganda',
      difficulty: diff,
      prompt: `Anda menguji sensor suhu RTD PT100 dengan ohmmeter pada suhu proses ${picked.t} °C. Resistansi normal sensor adalah...`,
      options,
      correctIds: ['a'],
      explanation: `PT100 memiliki resistansi 100 Ω pada 0 °C dan naik sekitar 0,385 Ω/°C → pada ${picked.t} °C terbaca ±${picked.r} Ω.`,
      xpValue: 12,
    };
  }

  if (template === 9) {
    // Ultrasonic tank level calculation (distance from top)
    const tankHeight = pick(rng, [200, 250, 300, 400, 500]);
    const deadZone = pick(rng, [20, 30, 40]);
    const fill = pick(rng, [50, 80, 100, 120, 150, 180]);
    const dist = tankHeight + deadZone - fill;
    const wrongs = uniqueNumberDistractors(rng, fill, 20, 3, 0);
    const options = shuffleWithRng(rng, [
      { id: 'a', text: `${fill} cm`, codeHint: `LEVEL = ${fill}cm` },
      ...wrongs.map((w, k) => ({ id: String.fromCharCode(98 + k), text: `${w} cm`, codeHint: `LEVEL = ${w}cm` })),
    ]);
    return {
      id,
      worldId: 7,
      lessonId: 'w7-l3',
      vendor: 'IEC',
      format: 'hitung_register',
      difficulty: diff,
      prompt: `Sensor ultrasonik dipasang ${deadZone} cm di atas tangki setinggi ${tankHeight} cm. Jika jarak terukur ke permukaan air ${dist} cm, tinggi air aktual adalah...`,
      options,
      correctIds: ['a'],
      explanation: `Tinggi air = (Tinggi tangki + offset sensor) − jarak terukur = (${tankHeight} + ${deadZone}) − ${dist} = ${fill} cm.`,
      xpValue: 14,
    };
  }

  if (template === 10) {
    // 2-wire vs 3-wire vs 4-wire sensor color coding IEC
    const items = [
      { wire: 'Cokelat (Brown / BN)', role: 'Sumber positif +24 VDC', code: 'BN -> +24V' },
      { wire: 'Biru (Blue / BU)', role: 'Referensi negatif 0 VDC (Common)', code: 'BU -> 0V' },
      { wire: 'Hitam (Black / BK)', role: 'Sinyal output switching (NO) ke input PLC', code: `BK -> ${di}` },
      { wire: 'Putih (White / WH)', role: 'Sinyal output komplementer (NC) pada sensor 4-kabel', code: 'WH -> NC OUT' },
    ];
    const picked = pick(rng, items);
    const others = items.filter((w) => w.wire !== picked.wire);
    const options = shuffleWithRng(rng, [
      { id: 'a', text: picked.role, codeHint: picked.code },
      ...others.map((o, k) => ({ id: String.fromCharCode(98 + k), text: o.role, codeHint: o.code })),
    ]);
    return {
      id,
      worldId: 0,
      lessonId: 'w0-l3',
      vendor: 'IEC',
      format: 'pilihan_ganda',
      difficulty: diff,
      prompt: `Menurut standar warna kabel sensor industri IEC 60947, fungsi kabel warna ${picked.wire} adalah...`,
      options,
      correctIds: ['a'],
      explanation: `Standar baku IEC: Cokelat = +24 VDC, Biru = 0 VDC, Hitam = output NO, Putih = output NC.`,
      xpValue: 10,
    };
  }

  // template 11: Mitsubishi 0-4000 analog module raw count
  const pct = pick(rng, [0, 20, 25, 40, 50, 60, 75, 80, 100]);
  const raw = Math.round((pct / 100) * 4000);
  const ma = Number((4 + (pct / 100) * 16).toFixed(1));
  const wrongs = uniqueNumberDistractors(rng, raw, 400, 3, 0);
  const options = shuffleWithRng(rng, [
    { id: 'a', text: `${raw} (rentang 0–4000)`, codeHint: `D100 = K${raw}` },
    ...wrongs.map((w, k) => ({ id: String.fromCharCode(98 + k), text: `${w} (rentang 0–4000)`, codeHint: `D100 = K${w}` })),
  ]);
  return {
    id,
    worldId: 7,
    lessonId: 'w7-l2',
    vendor: 'MITSUBISHI',
    format: 'hitung_register',
    difficulty: diff,
    prompt: `Modul analog Mitsubishi FX5U (skala digital 0–4000) menerima arus ${ma} mA. Nilai digital pada register D100 adalah...`,
    options,
    correctIds: ['a'],
    explanation: `Arus ${ma} mA = ${pct}% dari 4–20 mA. Pada rentang 0–4000 nilainya = ${raw}.`,
    xpValue: 12,
  };
}

// ---------------------------------------------------------------------------
// 2. MAINTENANCE & TROUBLESHOOTING QUESTION FACTORY (12 real templates)
// ---------------------------------------------------------------------------
function makeMaintenanceQuestion(id: string, idx: number, stage: number): PlcQuestion {
  const rng = createRng(200009 + idx * 8191);
  const diff = stageDifficulty(stage);
  const template = idx % 12;
  const di = pick(rng, INPUT_ADDRS);
  const dq = pick(rng, OUTPUT_ADDRS);
  const word = pick(rng, WORD_ADDRS);
  const tmr = pick(rng, TIMER_IDS);

  const scenarios = [
    {
      prompt: `Output ${dq} tampak aktif (hijau) di software PLC, tetapi kontaktor motor di panel tidak menarik sama sekali. Pemeriksaan paling tepat pertama adalah...`,
      ans: `Ukur tegangan 24 VDC di terminal output ${dq} dan koil kontaktor A1–A2`,
      code: `CHECK ${dq} V`,
      wrongs: [
        ['Ganti CPU PLC langsung tanpa pengukuran', 'SWAP CPU'],
        ['Hapus semua timer dari program', 'DEL TON'],
        ['Jumper kabel daya 3 fasa langsung ke output PLC', 'BYPASS 3P'],
      ],
      exp: 'Jika logika sudah ON namun beban mati, masalah berada di sisi perangkat keras (MCB kontrol trip, kabel putus, fuse, atau koil terbakar).',
    },
    {
      prompt: `Saat tombol E-Stop tidak ditekan, input ${di} justru terbaca 0 di Input Image Table PLC sehingga mesin tidak mau Start. Penyebab paling mungkin adalah...`,
      ans: `Kabel loop E-Stop NC putus, terminal longgar, atau kontak E-Stop kotor`,
      code: `OPEN LOOP ${di}`,
      wrongs: [
        ['Kecepatan scan CPU terlalu tinggi', 'FAST SCAN'],
        ['Register D100 berisi nilai negatif', 'D100 < 0'],
        ['Tombol Start salah dipetakan sebagai output', 'PB = Q'],
      ],
      exp: 'E-Stop memakai kontak NC fail-safe: saat normal arus mengalir sehingga input bernilai 1. Nilai 0 menandakan rangkaian terbuka.',
    },
    {
      prompt: `Dua rung berbeda dalam satu program sama-sama menulis koil ${dq} dengan instruksi -( )-. Motor menjadi tidak menentu. Bug klasik ini disebut...`,
      ans: 'Double Coil — instruksi terakhir dalam scan cycle menimpa nilai sebelumnya',
      code: `DOUBLE ${dq}`,
      wrongs: [
        ['Wire-Break pada sensor analog', 'AI FAULT'],
        ['Harmonik dari inverter VFD', 'VFD EMI'],
        ['Thermal Overload tripped', 'TOR 95-96'],
      ],
      exp: 'Satu alamat output standar -( )- hanya boleh ditulis di satu rung agar Output Image Table selalu konsisten dan mudah dilacak.',
    },
    {
      prompt: `Motor pompa yang dikendalikan ${dq} berbunyi "klik-klik" sangat cepat (chattering) saat level tangki mendekati ambang batas. Solusi paling benar adalah...`,
      ans: 'Tambahkan hysteresis (deadband) pada logika perbandingan serta filter sinyal analog',
      code: 'ADD HYST',
      wrongs: [
        ['Perbesar ukuran MCB utama 3 kali lipat', 'BIG MCB'],
        ['Lepas kontak pengaman Thermal Overload', 'DEL TOR'],
        ['Ganti kabel kontrol menjadi kabel daya besar', 'BIG WIRE'],
      ],
      exp: 'Noise kecil di sekitar setpoint memicu ON/OFF berulang. Hysteresis memisahkan ambang ON dan OFF sehingga kontaktor awet.',
    },
    {
      prompt: `Sebelum membuka panel dan mengganti sensor rusak di ${di} pada mesin konveyor aktif, langkah wajib standar K3 industri adalah...`,
      ans: 'Terapkan LOTO (Lockout/Tagout), matikan sumber energi, dan verifikasi nol volt',
      code: 'LOTO + 0V',
      wrongs: [
        ['Langsung lepas kabel saat PLC masih mode RUN', 'HOT SWAP'],
        ['Minta operator hanya menahan tombol Start', 'HOLD PB'],
        ['Bypass sensor lewat Force I/O secara permanen', 'FORCE ON'],
      ],
      exp: 'Prosedur LOTO melindungi teknisi dari gerak mesin tak terduga dan sengatan listrik selama perawatan.',
    },
    {
      prompt: `Pembacaan sensor 4–20 mA di ${word} melonjak acak setiap kali motor VFD 15 kW berakselerasi. Akar masalah paling umum adalah...`,
      ans: 'Kabel analog tidak ber-shield atau ditarik sejajar menempel dengan kabel daya VFD',
      code: 'EMI / SHIELD',
      wrongs: [
        ['Resolusi layar HMI terlalu kecil', 'HMI RES'],
        ['Alamat timer bentrok dengan counter', 'T/C CLASH'],
        ['Baterai RTC PLC mulai melemah', 'LOW BATT'],
      ],
      exp: 'PWM frekuensi tinggi pada kabel VFD menginduksi noise ke kabel sinyal. Pisahkan jalur kabel dan grounding shield di satu sisi saja.',
    },
    {
      prompt: `Timer ${tmr} di program Mitsubishi disetel K30 dengan asumsi 30 detik, tetapi ternyata aktif hanya dalam 3 detik. Penyebabnya adalah...`,
      ans: 'Basis waktu timer adalah 100 ms (0,1 detik), sehingga K30 = 30 × 0,1 = 3 detik',
      code: `${tmr} K30=3s`,
      wrongs: [
        ['Koil kontaktor menahan timer', 'COIL HOLD'],
        ['PLC otomatis mengganti PT saat panas', 'DRIFT PT'],
        ['Arus 24 VDC turun 10%', 'LOW 24V'],
      ],
      exp: 'Selalu cek basis waktu timer di manual pabrikan (100 ms, 10 ms, atau 1 ms) sebelum memasukkan konstanta preset.',
    },
    {
      prompt: `Instruksi DIV membagi ${word} dengan register D120. Saat mesin reset, D120 bernilai 0 dan PLC langsung masuk mode FAULT. Cara pencegahannya adalah...`,
      ans: `Tambahkan syarat kontak perbandingan NEQ D120 != 0 sebelum rung DIV`,
      code: 'NEQ D120 0',
      wrongs: [
        ['Ubah DIV menjadi instruksi MOV saja', 'USE MOV'],
        ['Ganti kartu Digital Input baru', 'SWAP DI'],
        ['Matikan fitur watchdog CPU', 'NO WDT'],
      ],
      exp: 'Pembagian dengan nol memicu fault matematika atau error runtime. Guard perbandingan memastikan D120 selalu bukan nol.',
    },
    {
      prompt: `Motor tiba-tiba berhenti saat sedang membawa beban penuh, dan indikator kuning pada Thermal Overload Relay (TOR) menyala. Tindakan yang tepat adalah...`,
      ans: 'Periksa beban mekanis, arus tiap fasa, dan suhu motor sebelum mereset TOR',
      code: 'CHECK AMP',
      wrongs: [
        ['Langsung putar knob arus TOR ke angka maksimal', 'MAX TOR'],
        ['Ganjal tombol reset TOR dengan selotip', 'TAPE RST'],
        ['Paksa output PLC ON lewat mode Force', 'FORCE Q'],
      ],
      exp: 'TOR trip adalah gejala beban lebih atau kehilangan fasa. Mengabaikannya berisiko membakar gulungan motor.',
    },
    {
      prompt: `Counter produksi pada ${di} selalu bertambah 2–3 hitungan untuk setiap satu botol yang melintas. Penyebab paling sering adalah...`,
      ans: 'Bounce sinyal sensor / getaran mekanis tanpa debouncing timer atau rising-edge filter',
      code: 'DEBOUNCE',
      wrongs: [
        ['Tegangan suplai PLN berubah ke 60 Hz', '60 Hz'],
        ['Resistor terminasi RS-485 hilang', 'NO 120Ω'],
        ['Nilai CV belum dikonversi ke Float', 'INT->REAL'],
      ],
      exp: 'Botol bening atau getaran memicu transisi ON-OFF cepat. Filter debounce atau penempatan sensor tepat + P_EDGE menghilangkan double-count.',
    },
    {
      prompt: `Motor Forward (${dq}) dan Reverse sempat menyala bersamaan saat operator menekan kedua tombol cepat, mengakibatkan hubung singkat antar fasa. Proteksi yang hilang adalah...`,
      ans: 'Interlock silang kontak NC antar kontaktor baik di program Ladder maupun wiring keras',
      code: 'NC INTERLOCK',
      wrongs: [
        ['Kabel RS-485 daisy-chain', 'RS-485'],
        ['Sensor suhu PT100 di motor', 'PT100'],
        ['Timer TOF pada lampu hijau', 'TOF LAMP'],
      ],
      exp: 'Rangkaian Forward-Reverse wajib memiliki interlock ganda: kontak NC silang di Ladder dan interlock mekanis/elektrik pada kontaktor.',
    },
    {
      prompt: `Nilai suhu di layar HMI membeku di angka terakhir dan lampu indikator komunikasi Modbus berkedip merah. Langkah diagnosis tercepat adalah...`,
      ans: 'Periksa kabel RS-485 A/B, terminasi 120 Ω, baud rate, parity, serta status slave ID',
      code: 'CHECK RS485',
      wrongs: [
        ['Kalibrasi ulang sensor optik konveyor', 'CAL PHOTO'],
        ['Ganti tombol Emergency Stop', 'SWAP ESTOP'],
        ['Naikkan nilai Kp pada kontrol PID', 'INC Kp'],
      ],
      exp: 'Komunikasi serial gagal umumnya dipicu kabel A/B terbalik, konektor longgar, terminasi hilang, atau parameter baud/parity tidak cocok.',
    },
  ];

  const sc = scenarios[template];
  const options = shuffleWithRng(rng, [
    { id: 'a', text: sc.ans, codeHint: sc.code },
    ...sc.wrongs.map(([text, codeHint], k) => ({
      id: String.fromCharCode(98 + k),
      text,
      codeHint,
    })),
  ]);

  return {
    id,
    worldId: 10,
    lessonId: 'w10-l1',
    vendor: 'IEC',
    format: 'diagnosis_mesin',
    difficulty: diff,
    prompt: sc.prompt,
    options,
    correctIds: ['a'],
    explanation: sc.exp,
    xpValue: 14,
  };
}

// ---------------------------------------------------------------------------
// 3. PROGRAMMING LADDER QUESTION FACTORY (12 real templates with code chips!)
// ---------------------------------------------------------------------------
function makeLadderTrackQuestion(id: string, idx: number, stage: number): PlcQuestion {
  const rng = createRng(300017 + idx * 9203);
  const diff = stageDifficulty(stage);
  const template = idx % 12;
  const di = pick(rng, INPUT_ADDRS);
  const di2 = pick(rng, INPUT_ADDRS.filter((a) => a !== di));
  const dq = pick(rng, OUTPUT_ADDRS);
  const dm = pick(rng, MEM_ADDRS);
  const w1 = pick(rng, WORD_ADDRS);
  const w2 = pick(rng, WORD_ADDRS.filter((a) => a !== w1));
  const tmr = pick(rng, TIMER_IDS);
  const ctr = pick(rng, COUNTER_IDS);

  if (template === 0) {
    // NO vs NC vs OUT vs SET symbol identification
    const specs = [
      { goal: `memeriksa apakah input ${di} sedang bernilai 1 (aktif)`, ans: `NO ${di}`, code: `-| |- ${di}` },
      { goal: `memeriksa apakah input ${di} sedang bernilai 0 (tidak aktif)`, ans: `NC ${di}`, code: `-|/|- ${di}` },
      { goal: `menyalakan output ${dq} selama kondisi rung benar`, ans: `OUT ${dq}`, code: `-( )- ${dq}` },
      { goal: `mengunci bit ${dm} tetap 1 meski input dilepas`, ans: `SET ${dm}`, code: `-(S)- ${dm}` },
      { goal: `mematikan bit latch ${dm} kembali ke 0`, ans: `RST ${dm}`, code: `-(R)- ${dm}` },
      { goal: `menghasilkan pulsa 1-scan saat ${di} berubah 0 → 1`, ans: `P_EDGE ${di}`, code: `-[P]- ${di}` },
    ];
    const picked = pick(rng, specs);
    const others = shuffleWithRng(rng, specs.filter((s) => s.code !== picked.code)).slice(0, 3);
    const options = shuffleWithRng(rng, [
      { id: 'a', text: picked.ans, codeHint: picked.code },
      ...others.map((o, k) => ({ id: String.fromCharCode(98 + k), text: o.ans, codeHint: o.code })),
    ]);
    return {
      id,
      worldId: 2,
      lessonId: 'w2-l1',
      instructionRef: picked.ans.split(' ')[0],
      vendor: 'IEC',
      format: 'identifikasi_instruksi',
      difficulty: diff,
      prompt: `Pilih kode simbol Ladder yang paling tepat untuk ${picked.goal}.`,
      options,
      correctIds: ['a'],
      explanation: `Simbol ${picked.code} (${picked.ans}) digunakan untuk ${picked.goal}.`,
      xpValue: 12,
    };
  }

  if (template === 1) {
    // Multi-vendor equivalence (XIC/XIO/OTE/OTL vs LD/LDI/OUT vs NO/NC/OUT)
    const vendor = pick(rng, ['ALLEN_BRADLEY', 'MITSUBISHI', 'SIEMENS'] as VendorId[]);
    if (vendor === 'ALLEN_BRADLEY') {
      const pair = pick(rng, [
        { q: 'kontak NO', code: 'XIC', label: 'Examine If Closed (AB)' },
        { q: 'kontak NC', code: 'XIO', label: 'Examine If Open (AB)' },
        { q: 'koil output standar', code: 'OTE', label: 'Output Energize (AB)' },
        { q: 'koil pengunci (SET)', code: 'OTL', label: 'Output Latch (AB)' },
      ]);
      const pool = [
        { code: 'XIC', label: 'Examine If Closed (AB)' },
        { code: 'XIO', label: 'Examine If Open (AB)' },
        { code: 'OTE', label: 'Output Energize (AB)' },
        { code: 'OTL', label: 'Output Latch (AB)' },
      ];
      const others = pool.filter((p) => p.code !== pair.code);
      const options = shuffleWithRng(rng, [
        { id: 'a', text: pair.label, codeHint: pair.code },
        ...others.map((o, k) => ({ id: String.fromCharCode(98 + k), text: o.label, codeHint: o.code })),
      ]);
      return {
        id,
        worldId: 1,
        lessonId: 'w1-l3',
        vendor: 'ALLEN_BRADLEY',
        format: 'identifikasi_instruksi',
        difficulty: diff,
        prompt: `Pada PLC Allen-Bradley (Studio 5000), instruksi setara ${pair.q} adalah...`,
        options,
        correctIds: ['a'],
        explanation: `Di Allen-Bradley: XIC = NO, XIO = NC, OTE = OUT, OTL = SET.`,
        xpValue: 12,
      };
    }
    const pair = pick(rng, [
      { q: 'kontak NO awal rung', code: `LD X0`, label: 'Load NO Mitsubishi' },
      { q: 'kontak NC awal rung', code: `LDI X0`, label: 'Load Inverse NC' },
      { q: 'koil output standar', code: `OUT Y0`, label: 'Output Coil Mitsubishi' },
      { q: 'salin data antar register', code: `MOV K100 D10`, label: 'Move Data Mitsubishi' },
    ]);
    const pool = [
      { code: 'LD X0', label: 'Load NO Mitsubishi' },
      { code: 'LDI X0', label: 'Load Inverse NC' },
      { code: 'OUT Y0', label: 'Output Coil Mitsubishi' },
      { code: 'MOV K100 D10', label: 'Move Data Mitsubishi' },
    ];
    const others = pool.filter((p) => p.code !== pair.code);
    const options = shuffleWithRng(rng, [
      { id: 'a', text: pair.label, codeHint: pair.code },
      ...others.map((o, k) => ({ id: String.fromCharCode(98 + k), text: o.label, codeHint: o.code })),
    ]);
    return {
      id,
      worldId: 1,
      lessonId: 'w1-l3',
      vendor: 'MITSUBISHI',
      format: 'identifikasi_instruksi',
      difficulty: diff,
      prompt: `Pada PLC Mitsubishi GX Works, sintaks ${pair.q} ditulis sebagai...`,
      options,
      correctIds: ['a'],
      explanation: `Dalam notasi Mitsubishi: LD = NO, LDI = NC, OUT = koil, MOV = transfer data.`,
      xpValue: 12,
    };
  }

  if (template === 2) {
    // TON timer PT vs ET result
    const pt = pick(rng, [2, 3, 4, 5, 6, 8, 10]);
    const et = pick(rng, [pt - 1, pt, pt + 2]);
    const qOut = et >= pt ? 1 : 0;
    const options = shuffleWithRng(rng, [
      { id: 'a', text: `Q = ${qOut}, ET = ${Math.min(et, pt)} s`, codeHint: `Q=${qOut} ET=${Math.min(et, pt)}s` },
      { id: 'b', text: `Q = ${1 - qOut}, ET = ${Math.min(et, pt)} s`, codeHint: `Q=${1 - qOut} ET=${Math.min(et, pt)}s` },
      { id: 'c', text: `Q = 1, ET = 0 s`, codeHint: `Q=1 ET=0s` },
      { id: 'd', text: `Timer otomatis reset menjadi FAULT`, codeHint: `FAULT` },
    ]);
    return {
      id,
      worldId: 3,
      lessonId: 'w3-l1',
      instructionRef: 'TON',
      vendor: 'IEC',
      format: 'prediksi_output',
      difficulty: diff,
      prompt: `Timer [TON ${tmr}, PT:=${pt}s] menerima input IN=1 terus-menerus selama ${et} detik. Bagaimana status Q dan ET?`,
      options,
      correctIds: ['a'],
      explanation: `Pada TON, ET naik hingga mencapai PT (${pt}s). Output Q bernilai 1 bila ET ≥ PT (${et}s ${et >= pt ? '≥' : '<'} ${pt}s → Q=${qOut}).`,
      xpValue: 12,
    };
  }

  if (template === 3) {
    // MOV instruction
    const val = pick(rng, [10, 25, 50, 75, 100, 150, 200, 320, 480, 600]);
    const prev = val + 25;
    const wrongs = uniqueNumberDistractors(rng, val, 25, 3, 0);
    const options = shuffleWithRng(rng, [
      { id: 'a', text: `${w1} = ${val}`, codeHint: `MOV K${val}→${w1}` },
      { id: 'b', text: `${w1} = ${prev}`, codeHint: `${w1}=${prev}` },
      ...wrongs.slice(0, 2).map((w, k) => ({ id: String.fromCharCode(99 + k), text: `${w1} = ${w}`, codeHint: `${w1}=${w}` })),
    ]);
    return {
      id,
      worldId: 4,
      lessonId: 'w4-l1',
      instructionRef: 'MOV',
      vendor: 'IEC',
      format: 'hitung_register',
      difficulty: diff,
      prompt: `Awalnya ${w1} = ${prev}. Saat ${di} = 1, rung mengeksekusi [MOV K${val} → ${w1}]. Nilai ${w1} sekarang adalah...`,
      options,
      correctIds: ['a'],
      explanation: `Instruksi MOV menyalin nilai sumber (${val}) dan menimpa isi tujuan ${w1} sehingga menjadi ${val}.`,
      xpValue: 12,
    };
  }

  if (template === 4) {
    // ADD arithmetic
    const a = pick(rng, [15, 20, 35, 40, 55, 60, 75, 90, 120]);
    const b = pick(rng, [5, 10, 15, 25, 30, 45, 50]);
    const res = a + b;
    const wrongs = uniqueNumberDistractors(rng, res, 10, 3, 0);
    const options = shuffleWithRng(rng, [
      { id: 'a', text: `${w2} = ${res}`, codeHint: `[ADD]=${res}` },
      ...wrongs.map((w, k) => ({ id: String.fromCharCode(98 + k), text: `${w2} = ${w}`, codeHint: `[ADD]=${w}` })),
    ]);
    return {
      id,
      worldId: 4,
      lessonId: 'w4-l2',
      instructionRef: 'ADD',
      vendor: 'IEC',
      format: 'hitung_register',
      difficulty: diff,
      prompt: `Diketahui ${w1} = ${a}. Instruksi [ADD ${w1} + K${b} → ${w2}] dijalankan sekali saat EN=1. Nilai ${w2} adalah...`,
      options,
      correctIds: ['a'],
      explanation: `ADD menjumlahkan ${a} + ${b} = ${res} lalu menyimpan hasilnya ke ${w2}.`,
      xpValue: 12,
    };
  }

  if (template === 5) {
    // SUB arithmetic
    const a = pick(rng, [80, 100, 120, 150, 200, 250, 300]);
    const b = pick(rng, [15, 20, 30, 45, 50, 60]);
    const res = a - b;
    const wrongs = uniqueNumberDistractors(rng, res, 15, 3, 0);
    const options = shuffleWithRng(rng, [
      { id: 'a', text: `${w2} = ${res}`, codeHint: `[SUB]=${res}` },
      ...wrongs.map((w, k) => ({ id: String.fromCharCode(98 + k), text: `${w2} = ${w}`, codeHint: `[SUB]=${w}` })),
    ]);
    return {
      id,
      worldId: 4,
      lessonId: 'w4-l2',
      instructionRef: 'SUB',
      vendor: 'IEC',
      format: 'hitung_register',
      difficulty: diff,
      prompt: `Diketahui ${w1} = ${a}. Setelah [SUB ${w1} − K${b} → ${w2}] dieksekusi, isi register ${w2} adalah...`,
      options,
      correctIds: ['a'],
      explanation: `${a} − ${b} = ${res}. Nilai hasil pengurangan disimpan di ${w2}.`,
      xpValue: 12,
    };
  }

  if (template === 6) {
    // MUL arithmetic
    const a = pick(rng, [4, 6, 8, 9, 12, 15, 20]);
    const b = pick(rng, [3, 5, 6, 8, 10]);
    const res = a * b;
    const wrongs = uniqueNumberDistractors(rng, res, Math.max(6, a), 3, 0);
    const options = shuffleWithRng(rng, [
      { id: 'a', text: `${w2} = ${res}`, codeHint: `[MUL]=${res}` },
      ...wrongs.map((w, k) => ({ id: String.fromCharCode(98 + k), text: `${w2} = ${w}`, codeHint: `[MUL]=${w}` })),
    ]);
    return {
      id,
      worldId: 4,
      lessonId: 'w4-l2',
      instructionRef: 'MUL',
      vendor: 'IEC',
      format: 'hitung_register',
      difficulty: diff,
      prompt: `Jika ${w1} = ${a}, hasil instruksi [MUL ${w1} × K${b} → ${w2}] adalah...`,
      options,
      correctIds: ['a'],
      explanation: `${a} × ${b} = ${res}.`,
      xpValue: 12,
    };
  }

  if (template === 7) {
    // DIV integer arithmetic
    const b = pick(rng, [2, 3, 4, 5, 6, 8, 10]);
    const q = pick(rng, [5, 7, 9, 12, 15, 20, 25]);
    const a = b * q;
    const wrongs = uniqueNumberDistractors(rng, q, 2, 3, 1);
    const options = shuffleWithRng(rng, [
      { id: 'a', text: `${w2} = ${q}`, codeHint: `[DIV]=${q}` },
      ...wrongs.map((w, k) => ({ id: String.fromCharCode(98 + k), text: `${w2} = ${w}`, codeHint: `[DIV]=${w}` })),
    ]);
    return {
      id,
      worldId: 4,
      lessonId: 'w4-l2',
      instructionRef: 'DIV',
      vendor: 'IEC',
      format: 'hitung_register',
      difficulty: diff,
      prompt: `Diketahui ${w1} = ${a}. Eksekusi [DIV ${w1} ÷ K${b} → ${w2}] menghasilkan...`,
      options,
      correctIds: ['a'],
      explanation: `${a} ÷ ${b} = ${q}. Pastikan pembagi tidak pernah bernilai 0 agar CPU tidak fault.`,
      xpValue: 12,
    };
  }

  if (template === 8) {
    // CMP / GEQ / LEQ / EQU evaluation
    const op = pick(rng, ['GEQ', 'LEQ', 'EQU', 'NEQ'] as const);
    const target = pick(rng, [50, 80, 100, 120, 200]);
    const actual = pick(rng, [target - 15, target, target + 15]);
    const ok =
      op === 'GEQ'
        ? actual >= target
        : op === 'LEQ'
          ? actual <= target
          : op === 'EQU'
            ? actual === target
            : actual !== target;
    const sym = op === 'GEQ' ? '>=' : op === 'LEQ' ? '<=' : op === 'EQU' ? '==' : '!=';
    const options = shuffleWithRng(rng, [
      { id: 'a', text: ok ? `TRUE — output ${dq} menyala (1)` : `FALSE — output ${dq} tetap mati (0)`, codeHint: ok ? `${dq} = 1` : `${dq} = 0` },
      { id: 'b', text: ok ? `FALSE — output ${dq} tetap mati (0)` : `TRUE — output ${dq} menyala (1)`, codeHint: ok ? `${dq} = 0` : `${dq} = 1` },
      { id: 'c', text: `Nilai ${w1} otomatis diubah menjadi ${target}`, codeHint: `MOV ${target}` },
      { id: 'd', text: `PLC memicu error Overflow`, codeHint: `OVERFLOW` },
    ]);
    return {
      id,
      worldId: 4,
      lessonId: 'w4-l3',
      instructionRef: op,
      vendor: 'IEC',
      format: 'prediksi_output',
      difficulty: diff,
      prompt: `Jika ${w1} = ${actual}, apakah rung [${op} ${w1} ${sym} K${target}] --- ( ) ${dq} menyalakan ${dq}?`,
      options,
      correctIds: ['a'],
      explanation: `Perbandingan ${actual} ${sym} ${target} bernilai ${ok ? 'TRUE' : 'FALSE'}, sehingga ${dq} = ${ok ? 1 : 0}.`,
      xpValue: 12,
    };
  }

  if (template === 9) {
    // CTU Counter preset & rising edges
    const pv = pick(rng, [3, 4, 5, 6, 8, 10]);
    const pulses = pick(rng, [pv - 2, pv - 1, pv, pv + 1]);
    const qOut = pulses >= pv ? 1 : 0;
    const options = shuffleWithRng(rng, [
      { id: 'a', text: `CV = ${pulses}, Q = ${qOut}`, codeHint: `CV=${pulses} Q=${qOut}` },
      { id: 'b', text: `CV = ${pulses}, Q = ${1 - qOut}`, codeHint: `CV=${pulses} Q=${1 - qOut}` },
      { id: 'c', text: `CV = 0, Q = 1`, codeHint: `CV=0 Q=1` },
      { id: 'd', text: `CV = ${pv * 2}, Q = 0`, codeHint: `CV=${pv * 2} Q=0` },
    ]);
    return {
      id,
      worldId: 3,
      lessonId: 'w3-l3',
      instructionRef: 'CTU',
      vendor: 'IEC',
      format: 'prediksi_output',
      difficulty: diff,
      prompt: `Counter [CTU ${ctr}, PV:=${pv}] dimulai dari CV=0. Input ${di} mengalami ${pulses} pulsa rising edge (0→1). Nilai CV dan Q sekarang adalah...`,
      options,
      correctIds: ['a'],
      explanation: `Setiap transisi 0→1 menaikkan CV sebesar 1. Setelah ${pulses} pulsa, CV=${pulses}. Karena ${pulses} ${pulses >= pv ? '≥' : '<'} ${pv}, Q=${qOut}.`,
      xpValue: 12,
    };
  }

  if (template === 10) {
    // Series AND / Parallel OR boolean logic evaluation
    const isAnd = rng() > 0.5;
    const a = rng() > 0.5 ? 1 : 0;
    const b = rng() > 0.5 ? 1 : 0;
    const out = isAnd ? (a && b ? 1 : 0) : (a || b ? 1 : 0);
    const expr = isAnd ? `-| |- ${di} --- -| |- ${di2} --- ( ) ${dq}` : `[-| |- ${di} || -| |- ${di2}] --- ( ) ${dq}`;
    const options = shuffleWithRng(rng, [
      { id: 'a', text: `Output ${dq} = ${out} (${out ? 'AKTIF' : 'MATI'})`, codeHint: `${dq} = ${out}` },
      { id: 'b', text: `Output ${dq} = ${1 - out} (${1 - out ? 'AKTIF' : 'MATI'})`, codeHint: `${dq} = ${1 - out}` },
      { id: 'c', text: `Output ${dq} terkunci selamanya (latch)`, codeHint: `SET ${dq}` },
      { id: 'd', text: `Aliran arus terhenti di rail kiri`, codeHint: `NO POWER` },
    ]);
    return {
      id,
      worldId: 2,
      lessonId: 'w2-l1',
      instructionRef: 'NO',
      vendor: 'IEC',
      format: 'lacak_eksekusi',
      difficulty: diff,
      prompt: `Diberikan rung ${expr} dengan kondisi ${di}=${a} dan ${di2}=${b}. Bagaimana status output ${dq}?`,
      options,
      correctIds: ['a'],
      explanation: isAnd
        ? `Rangkaian seri (AND): ${a} AND ${b} = ${out}.`
        : `Rangkaian paralel (OR): ${a} OR ${b} = ${out}.`,
      xpValue: 10,
    };
  }

  // template 11: LIM range instruction
  const low = pick(rng, [20, 30, 40, 50]);
  const high = low + pick(rng, [30, 40, 50, 60]);
  const val = pick(rng, [low - 10, low, Math.round((low + high) / 2), high, high + 10]);
  const ok = val >= low && val <= high;
  const options = shuffleWithRng(rng, [
    { id: 'a', text: ok ? `TRUE — ${val} berada di dalam batas [${low}..${high}]` : `FALSE — ${val} berada di luar batas [${low}..${high}]`, codeHint: ok ? 'IN RANGE (1)' : 'OUT RANGE (0)' },
    { id: 'b', text: ok ? `FALSE — ${val} di luar batas` : `TRUE — ${val} di dalam batas`, codeHint: ok ? 'OUT RANGE (0)' : 'IN RANGE (1)' },
    { id: 'c', text: `Nilai otomatis dipotong menjadi ${low}`, codeHint: `CLAMP ${low}` },
    { id: 'd', text: `Nilai otomatis dibagi dua`, codeHint: `DIV 2` },
  ]);
  return {
    id,
    worldId: 4,
    lessonId: 'w4-l3',
    instructionRef: 'LIM',
    vendor: 'ALLEN_BRADLEY',
    format: 'prediksi_output',
    difficulty: diff,
    prompt: `Instruksi batas [LIM LOW=${low}, TEST=${w1}, HIGH=${high}] dievaluasi saat ${w1} = ${val}. Hasil logikanya adalah...`,
    options,
    correctIds: ['a'],
    explanation: `LIM aktif (TRUE) selama LOW ≤ TEST ≤ HIGH. Karena ${val} ${ok ? 'memenuhi' : 'tidak memenuhi'} rentang ${low}..${high}, output = ${ok ? 1 : 0}.`,
    xpValue: 12,
  };
}

// ---------------------------------------------------------------------------
// 4. SITUATIONAL JUDGEMENT TEST (SJT) FACTORY (12 real industrial scenarios)
// ---------------------------------------------------------------------------
function makeSjtQuestion(id: string, idx: number, stage: number): PlcQuestion {
  const rng = createRng(400031 + idx * 7103);
  const diff = stageDifficulty(stage);
  const template = idx % 12;
  const line = pick(rng, ['Lini Pengemasan #1', 'Lini Botol #2', 'Unit Pengaduk Batch', 'Konveyor Palet #3', 'Area Boiler', 'Stasiun Kompresor']);
  const issue = pick(rng, ['light curtain', 'interlock pintu guard', 'alarm suhu tinggi', 'sensor tekanan pipa', 'limit switch pengaman']);

  const scenarios = [
    {
      prompt: `[${line}] Target produksi sedang ketinggalan 20%, dan supervisor meminta Anda mem-bypass ${issue} selama 2 jam agar mesin tetap jalan. Tindakan terbaik Anda adalah...`,
      ans: 'Tolak bypass pengaman secara sopan, jelaskan risiko keselamatan, dan lakukan perbaikan akar masalah secepatnya',
      code: 'SAFETY FIRST',
      wrongs: [
        ['Langsung Force ON sinyal pengaman dan catat nanti', 'FORCE ON'],
        ['Bypass sementara tanpa memberi tahu siapa pun', 'SILENT BYPASS'],
        ['Copot kabel lampu alarm agar operator tidak panik', 'HIDE ALARM'],
      ],
      exp: 'Keamanan manusia tidak boleh dikompromikan demi target produksi. Bypass alat pengaman melanggar standar keselamatan industri.',
    },
    {
      prompt: `[${line}] Anda menemukan bahwa mengubah satu angka timer di PLC bisa mempercepat siklus 15%, tetapi mesin sedang beroperasi penuh. Apa langkah paling profesional?`,
      ans: 'Buat backup program, uji di simulasi/rencana perubahan, lalu terapkan saat jendela downtime terkoordinasi',
      code: 'BACKUP & TEST',
      wrongs: [
        ['Edit online langsung tanpa backup atau izin tim produksi', 'LIVE EDIT'],
        ['Ubah nilai PT ke 0 detik agar mesin langsung ngebut', 'PT = 0'],
        ['Matikan breaker utama mendadak untuk menguji', 'HARD CUT'],
      ],
      exp: 'Perubahan kontrol tanpa backup dan koordinasi berisiko menyebabkan kerusakan mekanis atau downtime lebih lama.',
    },
    {
      prompt: `[${line}] Pada akhir shift, Anda berhasil memulihkan gangguan ${issue} yang sempat terjadi 3 kali minggu ini. Tindakan penutup terbaik adalah...`,
      ans: 'Dokumentasikan gejala, akar masalah, alamat I/O terkait, serta rekomendasi pencegahan untuk tim shift berikutnya',
      code: 'LOG HANDOVER',
      wrongs: [
        ['Pulang langsung karena mesin saat ini sudah menyala', 'NO LOG'],
        ['Hapus riwayat alarm di HMI agar tampilan terlihat bersih', 'CLEAR ALL'],
        ['Sembunyikan fakta bahwa gangguan sudah berulang', 'IGNORE'],
      ],
      exp: 'Catatan handover yang rapi mempercepat troubleshooting shift berikut dan membantu perencanaan preventive maintenance.',
    },
    {
      prompt: `[${line}] Sepuluh alarm muncul bersamaan di HMI dan operator kebingungan. Prioritas pertama Anda sebagai automation engineer adalah...`,
      ans: 'Isolasi alarm penyebab utama (root alarm) terutama yang terkait keselamatan dan daya, bukan sekadar menekan tombol Ack',
      code: 'ROOT ALARM',
      wrongs: [
        ['Matikan buzzer panel secara permanen', 'MUTE FOREVER'],
        ['Tekan Reset berulang kali sampai salah satu berhasil', 'SPAM RESET'],
        ['Restart server HMI tanpa memeriksa mesin fisik', 'REBOOT HMI'],
      ],
      exp: 'Alarm beruntun biasanya berasal dari satu kegagalan induk (misal MCB kontrol atau tekanan udara drop). Temukan sumbernya dulu.',
    },
    {
      prompt: `[${line}] Program PLC yang Anda warisi tidak memiliki komentar rung maupun nama tag yang jelas (hanya alamat mentah). Langkah terbaik saat diminta memperbaikinya adalah...`,
      ans: 'Verifikasi peta I/O fisik, beri komentar/tag secara bertahap tanpa mengubah perilaku logika sebelum diuji penuh',
      code: 'TRACE & TAG',
      wrongs: [
        ['Hapus seluruh program dan tulis ulang langsung di lapangan', 'NUKE CODE'],
        ['Tebak fungsi tiap alamat dan ubah seperlunya', 'GUESS'],
        ['Biarkan tidak terdokumentasi agar hanya Anda yang paham', 'SILO'],
      ],
      exp: 'Dokumentasi bertahap berbasis verifikasi lapangan menurunkan risiko salah sunting dan membantu seluruh tim.',
    },
    {
      prompt: `[${line}] Saat melakukan komisioning (SAT) mesin baru, satu skenario gagal saat simulasi darurat E-Stop. Keputusan tepat adalah...`,
      ans: 'Tahan persetujuan serah terima (hold sign-off), perbaiki logika fail-safe, dan ulangi uji keselamatan hingga 100% lulus',
      code: 'HOLD SIGN-OFF',
      wrongs: [
        ['Tandatangani berita acara agar jadwal proyek tidak mundur', 'FORCE PASS'],
        ['Tulis di catatan kaki bahwa E-Stop "jarang dipakai"', 'SKIP TEST'],
        ['Biarkan operator menekan MCB sebagai pengganti E-Stop', 'MCB STOP'],
      ],
      exp: 'Kegagalan fungsi keselamatan adalah blocker mutlak dalam proses commissioning industri.',
    },
    {
      prompt: `[${line}] Teknisi junior tampak akan melepas modul input analog 24 VDC tanpa mengaktifkan LOTO. Sikap terbaik Anda adalah...`,
      ans: 'Hentikan tindakan dengan tegas namun ramah, bimbing prosedur LOTO, dan jadikan momen edukasi tim',
      code: 'STOP & COACH',
      wrongs: [
        ['Biarkan saja karena tegangannya hanya 24 VDC', 'ALLOW'],
        ['Tonton dari jauh lalu laporkan setelah terjadi kerusakan', 'WATCH'],
        ['Minta dia lebih cepat agar tidak mengganggu jadwal', 'RUSH'],
      ],
      exp: 'Budaya keselamatan yang kuat mengajak seluruh tim menghentikan tindakan tidak aman dan belajar bersama.',
    },
    {
      prompt: `[${line}] Dua rekan tim berdebat keras: satu ingin mengganti sensor langsung, satu ingin mengecek program Ladder dulu. Sebagai pemimpin teknis, Anda memilih...`,
      ans: 'Gunakan pendekatan berbasis data: cek status LED fisik & Input Image Table PLC untuk memisahkan masalah hardware vs software dalam 1 menit',
      code: 'DATA FIRST',
      wrongs: [
        ['Pilih secara acak agar perdebatan cepat selesai', 'RANDOM'],
        ['Ganti sensor, kabel, dan modul PLC sekaligus', 'SWAP ALL'],
        ['Tunda pekerjaan sampai esok hari', 'DELAY'],
      ],
      exp: 'Verifikasi input image langsung menentukan apakah sinyal sudah sampai ke PLC atau belum — objektif, cepat, dan hemat biaya.',
    },
    {
      prompt: `[${line}] File proyek PLC terbaru ternyata hilang di laptop teknisi dan hanya tersedia versi lama 6 bulan lalu. Pencegahan terbaik untuk ke depan adalah...`,
      ans: 'Terapkan version control/penyimpanan terpusat dengan penamaan tanggal, upload backup rutin pasca perubahan',
      code: 'VERSION CTRL',
      wrongs: [
        ['Simpan file hanya di flashdisk pribadi satu orang', '1 USB'],
        ['Matikan fitur backup otomatis karena makan ruang disk', 'NO BACKUP'],
        ['Andalkan ingatan tim bila PLC rusak', 'MEMORY'],
      ],
      exp: 'Manajemen versi dan backup terpusat mencegah downtime panjang saat CPU rusak atau perlu audit perubahan.',
    },
    {
      prompt: `[${line}] Mesin mengalami henti mendadak selama 45 detik setiap sekitar 3 jam lalu normal sendiri. Strategi investigasi terbaik adalah...`,
      ans: 'Pasang logging trend / trap bit sederhana pada alamat kunci agar kondisi saat trip terekam akurat tanpa menebak',
      code: 'TRAP & LOG',
      wrongs: [
        ['Ganti PLC utama tanpa bukti kerusakan', 'SWAP PLC'],
        ['Abaikan saja karena mesin masih bisa jalan lagi', 'IGNORE'],
        ['Nonaktifkan fitur fault latch agar otomatis jalan', 'AUTO RST'],
      ],
      exp: 'Gangguan intermiten paling efektif diselesaikan dengan data perekaman (trend/trap bit) daripada menebak komponen.',
    },
    {
      prompt: `[${line}] Spare part sensor PNP asli habis, sementara gudang hanya memiliki sensor NPN dengan bentuk fisik sama. Tindakan paling tepat adalah...`,
      ans: 'Jangan pasang langsung — periksa kompatibilitas input PLC atau gunakan relay antarmuka sementara dengan persetujuan teknis',
      code: 'VERIFY SPEC',
      wrongs: [
        ['Pasang langsung dan tukar kabel cokelat dengan biru', 'REVERSE'],
        ['Sambungkan output NPN langsung ke terminal +24 V', 'SHORT'],
        ['Lepas resistor input di dalam kartu PLC', 'MOD PLC'],
      ],
      exp: 'Mencampur PNP dan NPN tanpa penyesuaian membuat sinyal tidak terbaca atau berisiko merusak input.',
    },
    {
      prompt: `[${line}] Setelah modifikasi program, semua output bekerja benar kecuali satu skenario langka saat dua tombol ditekan bersamaan. Tindakan Anda adalah...`,
      ans: 'Perbaiki kondisi edge-case tersebut, tambahkan pengujian di daftar FAT/SAT, dan verifikasi ulang tidak ada efek samping',
      code: 'FIX EDGE CASE',
      wrongs: [
        ['Anggap operator tidak akan pernah menekannya bersamaan', 'ASSUME'],
        ['Rilis ke produksi tanpa mencatat celah logika tersebut', 'SHIP IT'],
        ['Tempel stiker larangan di tombol lalu biarkan kodenya', 'STICKER'],
      ],
      exp: 'Desain otomasi profesional selalu tahan terhadap input manusia yang tidak terduga (defensive interlock).',
    },
  ];

  const sc = scenarios[template];
  const options = shuffleWithRng(rng, [
    { id: 'a', text: sc.ans, codeHint: sc.code },
    ...sc.wrongs.map(([text, codeHint], k) => ({
      id: String.fromCharCode(98 + k),
      text,
      codeHint,
    })),
  ]);

  return {
    id,
    worldId: 10,
    lessonId: 'w10-l3',
    vendor: 'IEC',
    format: 'studi_kasus',
    difficulty: diff,
    prompt: sc.prompt,
    options,
    correctIds: ['a'],
    explanation: sc.exp,
    xpValue: 14,
  };
}

export function generateTrackQuestion(trackId: PracticeTrackId, globalIndex: number): PlcQuestion {
  const safeIdx = Math.max(0, Math.min(QUESTIONS_PER_TRACK - 1, globalIndex));
  const stage = Math.floor(safeIdx / QUESTIONS_PER_STAGE) + 1;
  const id = `q-tr-${trackId}-${String(safeIdx + 1).padStart(4, '0')}`;
  if (trackId === 'sensor') return makeSensorQuestion(id, safeIdx, stage);
  if (trackId === 'maintenance') return makeMaintenanceQuestion(id, safeIdx, stage);
  if (trackId === 'ladder') return makeLadderTrackQuestion(id, safeIdx, stage);
  return makeSjtQuestion(id, safeIdx, stage);
}

export function generateTrackStageQuestions(
  trackId: PracticeTrackId,
  stageNumber: number
): PlcQuestion[] {
  const clampedStage = Math.max(1, Math.min(PRACTICE_STAGES_PER_TRACK, stageNumber));
  const start = (clampedStage - 1) * QUESTIONS_PER_STAGE;
  const list: PlcQuestion[] = [];
  for (let i = 0; i < QUESTIONS_PER_STAGE; i++) {
    list.push(generateTrackQuestion(trackId, start + i));
  }
  return list;
}

/**
 * Generates 800 rich parameterized questions mapped across Worlds 0–10 so the
 * main curriculum bank exceeds 1,000+ unique, deterministic PLC questions.
 */
export function generateCurriculumExpansion(count = 800): PlcQuestion[] {
  const tracks: PracticeTrackId[] = ['ladder', 'sensor', 'maintenance', 'sjt'];
  const lessonByWorld: Record<number, string[]> = {
    0: ['w0-l1', 'w0-l2', 'w0-l3'],
    1: ['w1-l1', 'w1-l2', 'w1-l3'],
    2: ['w2-l1', 'w2-l2', 'w2-l3'],
    3: ['w3-l1', 'w3-l2', 'w3-l3'],
    4: ['w4-l1', 'w4-l2', 'w4-l3', 'w4-l4'],
    5: ['w5-l1', 'w5-l2', 'w5-l3'],
    6: ['w6-l1', 'w6-l2', 'w6-l3'],
    7: ['w7-l1', 'w7-l2', 'w7-l3'],
    8: ['w8-l1', 'w8-l2', 'w8-l3'],
    9: ['w9-l1', 'w9-l2', 'w9-l3'],
    10: ['w10-l1', 'w10-l2', 'w10-l3'],
  };

  const out: PlcQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const tr = tracks[i % tracks.length];
    const baseIdx = 120 + i; // offset so distinct from stage 1-6 preview
    const q = generateTrackQuestion(tr, baseIdx % QUESTIONS_PER_TRACK);
    const worldId = i % 11;
    const lessons = lessonByWorld[worldId];
    const lessonId = lessons[i % lessons.length];
    const vendor = VENDORS[i % VENDORS.length];
    out.push({
      ...q,
      id: `q-exp-${String(i + 1).padStart(4, '0')}`,
      worldId,
      lessonId,
      vendor: q.vendor || vendor,
    });
  }
  return out;
}
