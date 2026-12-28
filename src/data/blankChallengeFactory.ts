import { LADDER_CHALLENGES } from './ladderChallenges';
import type { Difficulty } from '../types/plc';
import type { BlankOption, LadderChallenge } from '../types/practice';

export const TOTAL_BLANK_CHALLENGES = 1020;

const INPUTS = ['I0.0', 'I0.1', 'I0.2', 'I0.3', 'I0.4', 'I0.5'];
const OUTPUTS = ['Q0.0', 'Q0.1', 'Q0.2', 'Q0.3', 'Q0.4'];
const MEM_BITS = ['M0.0', 'M0.1', 'M0.2', 'M0.5', 'M1.0'];
const WORDS = ['D100', 'D102', 'D104', 'D110', 'MW10', 'MW12'];
const TIMERS = ['T1', 'T2', 'T3', 'T4'];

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

function shuffle<T>(rng: () => number, arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function difficultyForNumber(num: number): Difficulty {
  if (num <= 200) return 'Pemula';
  if (num <= 400) return 'Dasar';
  if (num <= 650) return 'Menengah';
  if (num <= 850) return 'Lanjut';
  return 'Ahli';
}

export function generateBlankChallenge(num: number): LadderChallenge {
  const clamped = Math.max(1, Math.min(TOTAL_BLANK_CHALLENGES, num));
  if (clamped <= LADDER_CHALLENGES.length) {
    return LADDER_CHALLENGES[clamped - 1];
  }

  const rng = createRng(700001 + clamped * 6571);
  const diff = difficultyForNumber(clamped);
  const template = clamped % 10;
  const di = pick(rng, INPUTS);
  const di2 = pick(rng, INPUTS.filter((a) => a !== di));
  const dq = pick(rng, OUTPUTS);
  const dq2 = pick(rng, OUTPUTS.filter((a) => a !== dq));
  const dm = pick(rng, MEM_BITS);
  const w1 = pick(rng, WORDS);
  const w2 = pick(rng, WORDS.filter((a) => a !== w1));
  const w3 = pick(rng, WORDS.filter((a) => a !== w1 && a !== w2));
  const tmr = pick(rng, TIMERS);
  const id = `blank-${String(clamped).padStart(4, '0')}`;

  if (template === 0) {
    const slotId = `${id}-s1`;
    const palette: BlankOption[] = shuffle(rng, [
      { id: 'ok', kind: 'NO', address: di, tag: 'START', label: `NO ${di}`, codeHint: `-| |- ${di}` },
      { id: 'w1', kind: 'NC', address: di, tag: 'START', label: `NC ${di}`, codeHint: `-|/|- ${di}` },
      { id: 'w2', kind: 'NO', address: di2, tag: 'ALT', label: `NO ${di2}`, codeHint: `-| |- ${di2}` },
      { id: 'w3', kind: 'SET', address: dq, tag: 'OUT', label: `SET ${dq}`, codeHint: `-(S)- ${dq}` },
    ]);
    return {
      id,
      number: clamped,
      title: `Kontrol Langsung ${dq} dari ${di}`,
      difficulty: diff,
      goal: `Nyalakan output ${dq} hanya saat input ${di} bernilai 1, dan matikan kembali saat ${di} bernilai 0.`,
      hint: `Gunakan kontak Normally Open (-| |-) pada alamat ${di}.`,
      explanation: `Kontak NO ${di} meneruskan daya ke koil ${dq} selama ${di} aktif.`,
      networks: [
        {
          id: `${id}-n1`,
          number: 1,
          title: `Rung Kontrol ${dq}`,
          elements: [
            { id: slotId, kind: 'NO', address: '?', tag: 'Kosong' },
            { id: `${id}-out`, kind: 'OUT', address: dq, tag: 'AKTUATOR' },
          ],
        },
      ],
      slots: [{ slotId, networkIndex: 0, elementIndex: 0, label: 'Kontak Input', expectedOptionId: 'ok' }],
      palette,
      testVectors: [
        { name: `${di} = 0 → ${dq} OFF`, bits: { [di]: false }, expectBits: { [dq]: false } },
        { name: `${di} = 1 → ${dq} ON`, bits: { [di]: true }, expectBits: { [dq]: true } },
        { name: `${di} = 0 → ${dq} OFF`, bits: { [di]: false }, expectBits: { [dq]: false } },
      ],
    };
  }

  if (template === 1) {
    const slotId = `${id}-s1`;
    const palette: BlankOption[] = shuffle(rng, [
      { id: 'ok', kind: 'NC', address: di2, tag: 'STOP', label: `NC ${di2}`, codeHint: `-|/|- ${di2}` },
      { id: 'w1', kind: 'NO', address: di2, tag: 'STOP', label: `NO ${di2}`, codeHint: `-| |- ${di2}` },
      { id: 'w2', kind: 'NC', address: di, tag: 'START', label: `NC ${di}`, codeHint: `-|/|- ${di}` },
      { id: 'w3', kind: 'NO', address: dq, tag: 'OUT', label: `NO ${dq}`, codeHint: `-| |- ${dq}` },
    ]);
    return {
      id,
      number: clamped,
      title: `Pengaman Stop Seri ${di2} untuk ${dq}`,
      difficulty: diff,
      goal: `Aktifkan ${dq} saat ${di}=1 selama ${di2}=0. Begitu ${di2} bernilai 1, ${dq} wajib segera mati.`,
      hint: `Letakkan kontak NC (-|/|-) dari alamat pemutus ${di2} secara seri.`,
      explanation: `Kontak NC ${di2} memutus aliran listrik logika segera setelah sinyal stop ${di2} menjadi 1.`,
      networks: [
        {
          id: `${id}-n1`,
          number: 1,
          title: `Start-Stop Seri ${dq}`,
          elements: [
            { id: `${id}-a`, kind: 'NO', address: di, tag: 'START' },
            { id: slotId, kind: 'NC', address: '?', tag: 'Kosong' },
            { id: `${id}-out`, kind: 'OUT', address: dq, tag: 'MOTOR' },
          ],
        },
      ],
      slots: [{ slotId, networkIndex: 0, elementIndex: 1, label: 'Kontak Stop', expectedOptionId: 'ok' }],
      palette,
      testVectors: [
        { name: `${di}=1, ${di2}=0 → ${dq} ON`, bits: { [di]: true, [di2]: false }, expectBits: { [dq]: true } },
        { name: `${di}=1, ${di2}=1 → ${dq} OFF`, bits: { [di]: true, [di2]: true }, expectBits: { [dq]: false } },
      ],
    };
  }

  if (template === 2) {
    const slotId = `${id}-s1`;
    const palette: BlankOption[] = shuffle(rng, [
      { id: 'ok', kind: 'NO', address: di2, tag: 'SYARAT', label: `NO ${di2}`, codeHint: `-| |- ${di2}` },
      { id: 'w1', kind: 'NC', address: di2, tag: 'SYARAT', label: `NC ${di2}`, codeHint: `-|/|- ${di2}` },
      { id: 'w2', kind: 'NC', address: di, tag: 'IN1', label: `NC ${di}`, codeHint: `-|/|- ${di}` },
      { id: 'w3', kind: 'OUT', address: dq, tag: 'OUT', label: `OUT ${dq}`, codeHint: `-( )- ${dq}` },
    ]);
    return {
      id,
      number: clamped,
      title: `Logika Seri AND (${di} & ${di2})`,
      difficulty: diff,
      goal: `Koil ${dq} hanya boleh menyala ketika ${di} DAN ${di2} sama-sama aktif (1).`,
      hint: `Dua kontak NO seri menghasilkan fungsi logika AND.`,
      explanation: `Dengan NO ${di} dan NO ${di2} seri, daya hanya mengalir saat keduanya bernilai 1.`,
      networks: [
        {
          id: `${id}-n1`,
          number: 1,
          title: `Kontrol Dua Syarat`,
          elements: [
            { id: `${id}-a`, kind: 'NO', address: di, tag: 'IN_1' },
            { id: slotId, kind: 'NO', address: '?', tag: 'Kosong' },
            { id: `${id}-out`, kind: 'OUT', address: dq, tag: 'AKTUATOR' },
          ],
        },
      ],
      slots: [{ slotId, networkIndex: 0, elementIndex: 1, label: 'Syarat AND', expectedOptionId: 'ok' }],
      palette,
      testVectors: [
        { name: `${di}=1, ${di2}=0 → OFF`, bits: { [di]: true, [di2]: false }, expectBits: { [dq]: false } },
        { name: `${di}=0, ${di2}=1 → OFF`, bits: { [di]: false, [di2]: true }, expectBits: { [dq]: false } },
        { name: `${di}=1, ${di2}=1 → ON`, bits: { [di]: true, [di2]: true }, expectBits: { [dq]: true } },
      ],
    };
  }

  if (template === 3) {
    const s1 = `${id}-s1`;
    const s2 = `${id}-s2`;
    const palette: BlankOption[] = shuffle(rng, [
      { id: 'ok-set', kind: 'SET', address: dm, tag: 'LATCH', label: `SET ${dm}`, codeHint: `-(S)- ${dm}` },
      { id: 'ok-rst', kind: 'RST', address: dm, tag: 'LATCH', label: `RST ${dm}`, codeHint: `-(R)- ${dm}` },
      { id: 'w1', kind: 'OUT', address: dm, tag: 'LATCH', label: `OUT ${dm}`, codeHint: `-( )- ${dm}` },
      { id: 'w2', kind: 'NO', address: dm, tag: 'LATCH', label: `NO ${dm}`, codeHint: `-| |- ${dm}` },
    ]);
    return {
      id,
      number: clamped,
      title: `Pengunci Latch Memori ${dm}`,
      difficulty: diff,
      goal: `Saat ${di} ditekan sesaat, bit memori ${dm} mengunci ke 1. Saat ${di2} ditekan, ${dm} direset ke 0.`,
      hint: `Gunakan -(S)- untuk mengunci dan -(R)- untuk menghapus latch.`,
      explanation: `Pasangan SET/RST menjaga nilai bit ${dm} hingga perintah reset datang.`,
      networks: [
        {
          id: `${id}-n1`,
          number: 1,
          title: `Set ${dm}`,
          elements: [
            { id: `${id}-a1`, kind: 'NO', address: di, tag: 'SET_PB' },
            { id: s1, kind: 'SET', address: '?', tag: 'Kosong' },
          ],
        },
        {
          id: `${id}-n2`,
          number: 2,
          title: `Reset ${dm}`,
          elements: [
            { id: `${id}-a2`, kind: 'NO', address: di2, tag: 'RST_PB' },
            { id: s2, kind: 'RST', address: '?', tag: 'Kosong' },
          ],
        },
      ],
      slots: [
        { slotId: s1, networkIndex: 0, elementIndex: 1, label: 'Koil SET', expectedOptionId: 'ok-set' },
        { slotId: s2, networkIndex: 1, elementIndex: 1, label: 'Koil RST', expectedOptionId: 'ok-rst' },
      ],
      palette,
      testVectors: [
        { name: `${di}=1 → ${dm} terkunci ON`, bits: { [di]: true, [di2]: false }, expectBits: { [dm]: true } },
        { name: `${di}=0 → ${dm} tetap ON`, bits: { [di]: false, [di2]: false }, expectBits: { [dm]: true } },
        { name: `${di2}=1 → ${dm} reset OFF`, bits: { [di]: false, [di2]: true }, expectBits: { [dm]: false } },
      ],
    };
  }

  if (template === 4) {
    const slotId = `${id}-s1`;
    const palette: BlankOption[] = shuffle(rng, [
      { id: 'ok', kind: 'NC', address: dq2, tag: 'INTERLOCK', label: `NC ${dq2}`, codeHint: `-|/|- ${dq2}` },
      { id: 'w1', kind: 'NO', address: dq2, tag: 'INTERLOCK', label: `NO ${dq2}`, codeHint: `-| |- ${dq2}` },
      { id: 'w2', kind: 'NC', address: dq, tag: 'SELF', label: `NC ${dq}`, codeHint: `-|/|- ${dq}` },
      { id: 'w3', kind: 'NO', address: di2, tag: 'IN2', label: `NO ${di2}`, codeHint: `-| |- ${di2}` },
    ]);
    return {
      id,
      number: clamped,
      title: `Interlock Silang ${dq} vs ${dq2}`,
      difficulty: diff,
      goal: `Cegah ${dq} aktif apabila aktuator lawan ${dq2} sedang ON (1).`,
      hint: `Interlock silang menggunakan kontak NC dari alamat output lawan (${dq2}).`,
      explanation: `Kontak NC ${dq2} membuka saat ${dq2}=1 sehingga kedua aktuator tidak pernah aktif bersamaan.`,
      networks: [
        {
          id: `${id}-n1`,
          number: 1,
          title: `Proteksi Interlock ${dq}`,
          elements: [
            { id: `${id}-a`, kind: 'NO', address: di, tag: 'CMD' },
            { id: slotId, kind: 'NC', address: '?', tag: 'Kosong' },
            { id: `${id}-out`, kind: 'OUT', address: dq, tag: 'ACT_A' },
          ],
        },
      ],
      slots: [{ slotId, networkIndex: 0, elementIndex: 1, label: 'Interlock', expectedOptionId: 'ok' }],
      palette,
      testVectors: [
        { name: `${di}=1, ${dq2}=0 → ${dq} ON`, bits: { [di]: true, [dq2]: false }, expectBits: { [dq]: true } },
        { name: `${di}=1, ${dq2}=1 → Diblokir`, bits: { [di]: true, [dq2]: true }, expectBits: { [dq]: false } },
      ],
    };
  }

  if (template === 5) {
    const ptSec = pick(rng, [1, 2, 3, 4]);
    const ptMs = ptSec * 1000;
    const slotId = `${id}-s1`;
    const palette: BlankOption[] = shuffle(rng, [
      { id: 'ok', kind: 'TON', address: tmr, operands: { PT: String(ptMs) }, tag: tmr, label: `TON ${ptSec}s`, codeHint: `[TON ${tmr} ${ptSec}s]` },
      { id: 'w1', kind: 'TOF', address: tmr, operands: { PT: String(ptMs) }, tag: tmr, label: `TOF ${ptSec}s`, codeHint: `[TOF ${tmr} ${ptSec}s]` },
      { id: 'w2', kind: 'TON', address: tmr, operands: { PT: String(ptMs * 2) }, tag: tmr, label: `TON ${ptSec * 2}s`, codeHint: `[TON ${tmr} ${ptSec * 2}s]` },
      { id: 'w3', kind: 'NO', address: di2, tag: 'ALT', label: `NO ${di2}`, codeHint: `-| |- ${di2}` },
    ]);
    return {
      id,
      number: clamped,
      title: `Timer Tunda Nyala ${tmr} (${ptSec} Detik)`,
      difficulty: diff,
      goal: `Output ${dq} baru aktif setelah ${di} ditahan selama ${ptSec} detik (${ptMs} ms).`,
      hint: `Pilih blok TON dengan preset PT = ${ptMs} ms.`,
      explanation: `TON menunda output Q=1 selama ${ptSec} detik sejak IN menjadi TRUE.`,
      networks: [
        {
          id: `${id}-n1`,
          number: 1,
          title: `Delay ${ptSec}s ${dq}`,
          elements: [
            { id: `${id}-a`, kind: 'NO', address: di, tag: 'START' },
            { id: slotId, kind: 'TON', instanceName: tmr, operands: { PT: '?' }, tag: 'Kosong' },
            { id: `${id}-out`, kind: 'OUT', address: dq, tag: 'OUT' },
          ],
        },
      ],
      slots: [{ slotId, networkIndex: 0, elementIndex: 1, label: 'Blok Timer', expectedOptionId: 'ok' }],
      palette,
      initialTimers: { [tmr]: { PT: ptMs } },
      testVectors: [
        { name: `Sebelum ${ptSec}s → OFF`, bits: { [di]: true }, steps: 1, dtMs: Math.max(200, ptMs - 500), expectBits: { [dq]: false } },
        { name: `Tepat lewat ${ptSec}s → ON`, bits: { [di]: true }, steps: 2, dtMs: 500, expectBits: { [dq]: true } },
        { name: `Input dilepas → OFF`, bits: { [di]: false }, steps: 1, dtMs: 100, expectBits: { [dq]: false } },
      ],
    };
  }

  if (template === 6) {
    const val = pick(rng, [50, 75, 100, 125, 150, 200, 250, 300, 400]);
    const wrongVal = val + 50;
    const slotId = `${id}-s1`;
    const palette: BlankOption[] = shuffle(rng, [
      { id: 'ok', kind: 'MOV', operands: { SRC: `K${val}`, DST: w1 }, label: `MOV K${val}→${w1}`, codeHint: `[MOV K${val}→${w1}]` },
      { id: 'w1', kind: 'MOV', operands: { SRC: `K${wrongVal}`, DST: w1 }, label: `MOV K${wrongVal}→${w1}`, codeHint: `[MOV K${wrongVal}→${w1}]` },
      { id: 'w2', kind: 'MOV', operands: { SRC: 'K0', DST: w1 }, label: `MOV K0→${w1}`, codeHint: `[MOV K0→${w1}]` },
      { id: 'w3', kind: 'OUT', address: dq, tag: 'OUT', label: `OUT ${dq}`, codeHint: `-( )- ${dq}` },
    ]);
    return {
      id,
      number: clamped,
      title: `Transfer Konstanta ${val} ke ${w1}`,
      difficulty: diff,
      goal: `Saat ${di} aktif, salin nilai konstanta ${val} ke register ${w1}.`,
      hint: `Gunakan [MOV K${val}→${w1}].`,
      explanation: `MOV memindahkan nilai sumber K${val} langsung ke ${w1} ketika rung bernilai TRUE.`,
      networks: [
        {
          id: `${id}-n1`,
          number: 1,
          title: `Load Resep ${w1}`,
          elements: [
            { id: `${id}-a`, kind: 'NO', address: di, tag: 'TRIG' },
            { id: slotId, kind: 'MOV', operands: { SRC: '?', DST: w1 }, tag: 'Kosong' },
          ],
        },
      ],
      slots: [{ slotId, networkIndex: 0, elementIndex: 1, label: 'Blok MOV', expectedOptionId: 'ok' }],
      palette,
      initialWords: { [w1]: 0 },
      testVectors: [
        { name: `${di}=0 → ${w1} tetap 0`, bits: { [di]: false }, expectWords: { [w1]: 0 } },
        { name: `${di}=1 → ${w1} = ${val}`, bits: { [di]: true }, expectWords: { [w1]: val } },
      ],
    };
  }

  if (template === 7) {
    const limit = pick(rng, [40, 60, 75, 80, 90, 100, 120, 150]);
    const slotId = `${id}-s1`;
    const palette: BlankOption[] = shuffle(rng, [
      { id: 'ok', kind: 'GEQ', operands: { IN1: w1, IN2: `K${limit}` }, label: `GEQ ${w1} ≥ ${limit}`, codeHint: `[GEQ ${w1} K${limit}]` },
      { id: 'w1', kind: 'LEQ', operands: { IN1: w1, IN2: `K${limit}` }, label: `LEQ ${w1} ≤ ${limit}`, codeHint: `[LEQ ${w1} K${limit}]` },
      { id: 'w2', kind: 'EQU', operands: { IN1: w1, IN2: `K${limit}` }, label: `EQU ${w1} = ${limit}`, codeHint: `[EQU ${w1} K${limit}]` },
      { id: 'w3', kind: 'GEQ', operands: { IN1: w1, IN2: `K${limit + 40}` }, label: `GEQ ${w1} ≥ ${limit + 40}`, codeHint: `[GEQ ${w1} K${limit + 40}]` },
    ]);
    return {
      id,
      number: clamped,
      title: `Alarm Batas Atas ${w1} ≥ ${limit}`,
      difficulty: diff,
      goal: `Nyalakan alarm ${dq} apabila nilai ${w1} mencapai atau melebihi ${limit}.`,
      hint: `Gunakan komparator GEQ (≥) terhadap K${limit}.`,
      explanation: `GEQ mengalirkan daya saat ${w1} ≥ ${limit}, cocok untuk proteksi batas atas suhu/tekanan.`,
      networks: [
        {
          id: `${id}-n1`,
          number: 1,
          title: `Komparator Batas Atas`,
          elements: [
            { id: slotId, kind: 'GEQ', operands: { IN1: w1, IN2: '?' }, tag: 'Kosong' },
            { id: `${id}-out`, kind: 'OUT', address: dq, tag: 'ALARM' },
          ],
        },
      ],
      slots: [{ slotId, networkIndex: 0, elementIndex: 0, label: 'Komparator', expectedOptionId: 'ok' }],
      palette,
      initialWords: { [w1]: limit - 10 },
      testVectors: [
        { name: `${w1}=${limit - 10} → OFF`, words: { [w1]: limit - 10 }, expectBits: { [dq]: false } },
        { name: `${w1}=${limit} → ON`, words: { [w1]: limit }, expectBits: { [dq]: true } },
        { name: `${w1}=${limit + 15} → ON`, words: { [w1]: limit + 15 }, expectBits: { [dq]: true } },
      ],
    };
  }

  if (template === 8) {
    const a = pick(rng, [20, 30, 40, 50, 60]);
    const b = pick(rng, [10, 15, 25, 35]);
    const slotId = `${id}-s1`;
    const rawOptions: BlankOption[] = [
      { id: 'ok', kind: 'ADD', operands: { IN1: w1, IN2: w2, DST: w3 }, label: `ADD → ${w3}`, codeHint: `[ADD ${w1}+${w2}]` },
      { id: 'w1', kind: 'SUB', operands: { IN1: w1, IN2: w2, DST: w3 }, label: `SUB → ${w3}`, codeHint: `[SUB ${w1}-${w2}]` },
      { id: 'w2', kind: 'MUL', operands: { IN1: w1, IN2: w2, DST: w3 }, label: `MUL → ${w3}`, codeHint: `[MUL ${w1}×${w2}]` },
      { id: 'w3', kind: 'MOV', operands: { SRC: w1, DST: w3 }, label: `MOV → ${w3}`, codeHint: `[MOV ${w1}→${w3}]` },
    ];
    const palette: BlankOption[] = shuffle(rng, rawOptions);
    return {
      id,
      number: clamped,
      title: `Penjumlahan Register ${w1} + ${w2}`,
      difficulty: diff,
      goal: `Saat ${di} bernilai 1, jumlahkan ${w1} + ${w2} dan simpan totalnya ke ${w3}.`,
      hint: `Pilih instruksi aritmetika ADD dengan tujuan ${w3}.`,
      explanation: `ADD menjumlahkan dua register masukan (${a} + ${b} = ${a + b}) dan menyimpannya ke ${w3}.`,
      networks: [
        {
          id: `${id}-n1`,
          number: 1,
          title: `Akumulasi ${w3}`,
          elements: [
            { id: `${id}-a`, kind: 'NO', address: di, tag: 'CALC' },
            { id: slotId, kind: 'ADD', operands: { IN1: w1, IN2: w2, DST: '?' }, tag: 'Kosong' },
          ],
        },
      ],
      slots: [{ slotId, networkIndex: 0, elementIndex: 1, label: 'Blok ADD', expectedOptionId: 'ok' }],
      palette,
      initialWords: { [w1]: a, [w2]: b, [w3]: 0 },
      testVectors: [
        { name: `${a} + ${b} → ${w3}=${a + b}`, bits: { [di]: true }, words: { [w1]: a, [w2]: b }, expectWords: { [w3]: a + b } },
        { name: `100 + 20 → ${w3}=120`, bits: { [di]: true }, words: { [w1]: 100, [w2]: 20 }, expectWords: { [w3]: 120 } },
      ],
    };
  }

  // template === 9: EQU exact mode check
  const modeVal = pick(rng, [1, 2, 3, 4, 5]);
  const slotId = `${id}-s1`;
  const palette: BlankOption[] = shuffle(rng, [
    { id: 'ok', kind: 'EQU', operands: { IN1: w1, IN2: `K${modeVal}` }, label: `EQU ${w1} = ${modeVal}`, codeHint: `[EQU ${w1} K${modeVal}]` },
    { id: 'w1', kind: 'NEQ', operands: { IN1: w1, IN2: `K${modeVal}` }, label: `NEQ ${w1} ≠ ${modeVal}`, codeHint: `[NEQ ${w1} K${modeVal}]` },
    { id: 'w2', kind: 'GEQ', operands: { IN1: w1, IN2: `K${modeVal}` }, label: `GEQ ${w1} ≥ ${modeVal}`, codeHint: `[GEQ ${w1} K${modeVal}]` },
    { id: 'w3', kind: 'LEQ', operands: { IN1: w1, IN2: `K${modeVal}` }, label: `LEQ ${w1} ≤ ${modeVal}`, codeHint: `[LEQ ${w1} K${modeVal}]` },
  ]);
  return {
    id,
    number: clamped,
    title: `Deteksi Tepat Mode ${modeVal} (${w1})`,
    difficulty: diff,
    goal: `Aktifkan indikator ${dq} hanya saat register mode ${w1} tepat sama dengan ${modeVal}.`,
    hint: `Gunakan komparator kesamaan EQU (==).`,
    explanation: `EQU bernilai TRUE hanya ketika ${w1} sama persis dengan K${modeVal}.`,
    networks: [
      {
        id: `${id}-n1`,
        number: 1,
        title: `Indikator Mode ${modeVal}`,
        elements: [
          { id: slotId, kind: 'EQU', operands: { IN1: w1, IN2: '?' }, tag: 'Kosong' },
          { id: `${id}-out`, kind: 'OUT', address: dq, tag: `MODE_${modeVal}` },
        ],
      },
    ],
    slots: [{ slotId, networkIndex: 0, elementIndex: 0, label: 'Komparator', expectedOptionId: 'ok' }],
    palette,
    initialWords: { [w1]: 0 },
    testVectors: [
      { name: `${w1}=${modeVal - 1} → OFF`, words: { [w1]: modeVal - 1 }, expectBits: { [dq]: false } },
      { name: `${w1}=${modeVal} → ON`, words: { [w1]: modeVal }, expectBits: { [dq]: true } },
      { name: `${w1}=${modeVal + 1} → OFF`, words: { [w1]: modeVal + 1 }, expectBits: { [dq]: false } },
    ],
  };
}
