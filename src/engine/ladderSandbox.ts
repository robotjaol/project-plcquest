import { createEmptyState, runScanCycle } from './plcEngine';
import type { LadderElement, LadderNetwork, LadderProgram, PlcMemoryState } from '../types/plc';
import type { BlankOption, LadderChallenge } from '../types/practice';

export interface VectorCheckResult {
  name: string;
  passed: boolean;
  detail: string;
}

export interface ChallengeValidationResult {
  allPassed: boolean;
  results: VectorCheckResult[];
  finalState: PlcMemoryState;
  finalProgram: LadderProgram;
}

/**
 * Builds an executable LadderProgram by replacing placeholder blank slots with user-picked options.
 */
export function buildProgramFromSlots(
  challenge: LadderChallenge,
  selections: Record<string, string | null>
): LadderProgram {
  const paletteById = new Map<string, BlankOption>(challenge.palette.map((p) => [p.id, p]));
  const networks: LadderNetwork[] = challenge.networks.map((net) => ({
    ...net,
    elements: net.elements.map((el) => {
      const slot = challenge.slots.find((s) => s.slotId === el.id);
      if (!slot) return el;
      const chosenId = selections[slot.slotId];
      const opt = chosenId ? paletteById.get(chosenId) : undefined;
      if (!opt) return el;
      const nextEl: LadderElement = {
        id: el.id,
        kind: opt.kind,
        address: opt.address,
        tag: opt.tag ?? opt.label,
        operands: opt.operands,
        instanceName: opt.kind === 'TON' || opt.kind === 'TOF' || opt.kind === 'CTU' ? opt.address : undefined,
      };
      return nextEl;
    }),
  }));

  return {
    id: challenge.id,
    title: challenge.title,
    vendor: 'IEC',
    plcFamily: 'IEC 61131-3 Lab',
    software: 'PLC QUEST Builder',
    modelNote: 'Evaluasi deterministik atas-ke-bawah, kiri-ke-kanan.',
    networks,
  };
}

/**
 * Runs real plcEngine scan cycles against every testVector of a Fill-in-the-Blank challenge.
 */
export function validateLadderChallenge(
  challenge: LadderChallenge,
  selections: Record<string, string | null>
): ChallengeValidationResult {
  const program = buildProgramFromSlots(challenge, selections);
  let state = createEmptyState({
    bits: challenge.initialBits,
    words: challenge.initialWords,
    timers: challenge.initialTimers,
    counters: challenge.initialCounters,
  });

  const results: VectorCheckResult[] = [];
  for (const vec of challenge.testVectors) {
    if (vec.bits) {
      state = { ...state, bits: { ...state.bits, ...vec.bits } };
    }
    if (vec.words) {
      state = { ...state, words: { ...state.words, ...vec.words } };
    }

    const steps = vec.steps ?? 1;
    const dt = vec.dtMs ?? 100;
    for (let s = 0; s < steps; s++) {
      state = runScanCycle(program, state, dt).nextState;
    }

    const mismatches: string[] = [];
    if (vec.expectBits) {
      for (const [addr, expected] of Object.entries(vec.expectBits)) {
        const actual = Boolean(state.bits[addr]);
        if (actual !== expected) {
          mismatches.push(`${addr}: hasil ${actual ? 1 : 0}, seharusnya ${expected ? 1 : 0}`);
        }
      }
    }
    if (vec.expectWords) {
      for (const [addr, expected] of Object.entries(vec.expectWords)) {
        const actual = state.words[addr] ?? 0;
        if (actual !== expected) {
          mismatches.push(`${addr}: hasil ${actual}, seharusnya ${expected}`);
        }
      }
    }

    results.push({
      name: vec.name,
      passed: mismatches.length === 0,
      detail: mismatches.length === 0 ? 'Sesuai' : mismatches.join(' · '),
    });
  }

  return {
    allPassed: results.length > 0 && results.every((r) => r.passed),
    results,
    finalState: state,
    finalProgram: program,
  };
}

export interface BuilderPreset {
  id: string;
  name: string;
  description: string;
  networks: LadderNetwork[];
  initialWords?: Record<string, number>;
  initialTimers?: Record<string, { PT: number }>;
  initialCounters?: Record<string, { PV: number }>;
}

export const BUILDER_PRESETS: BuilderPreset[] = [
  {
    id: 'preset-start-stop',
    name: 'Start–Stop Dasar',
    description: 'I0.0 Start dan I0.1 Stop NC mengendalikan motor Q0.0.',
    networks: [
      {
        id: 'b-net-1',
        number: 1,
        title: 'Motor Q0.0',
        elements: [
          { id: 'b-e1', kind: 'NO', address: 'I0.0', tag: 'START' },
          { id: 'b-e2', kind: 'NC', address: 'I0.1', tag: 'STOP' },
          { id: 'b-e3', kind: 'OUT', address: 'Q0.0', tag: 'MOTOR' },
        ],
      },
    ],
  },
  {
    id: 'preset-latch',
    name: 'Latch SET / RST',
    description: 'I0.0 mengunci Q0.0 ON, I0.1 mereset Q0.0 OFF.',
    networks: [
      {
        id: 'b-l1',
        number: 1,
        title: 'SET Motor',
        elements: [
          { id: 'b-le1', kind: 'NO', address: 'I0.0', tag: 'START' },
          { id: 'b-le2', kind: 'SET', address: 'Q0.0', tag: 'MOTOR' },
        ],
      },
      {
        id: 'b-l2',
        number: 2,
        title: 'RST Motor',
        elements: [
          { id: 'b-le3', kind: 'NO', address: 'I0.1', tag: 'RESET' },
          { id: 'b-le4', kind: 'RST', address: 'Q0.0', tag: 'MOTOR' },
        ],
      },
    ],
  },
  {
    id: 'preset-ton',
    name: 'Timer Tunda TON',
    description: 'Tahan I0.0 selama 2 detik untuk menyalakan Q0.0.',
    networks: [
      {
        id: 'b-t1',
        number: 1,
        title: 'Delay 2 Detik',
        elements: [
          { id: 'b-te1', kind: 'NO', address: 'I0.0', tag: 'START' },
          { id: 'b-te2', kind: 'TON', instanceName: 'T1', operands: { PT: '2000' }, tag: 'T1' },
          { id: 'b-te3', kind: 'OUT', address: 'Q0.0', tag: 'KONVEYOR' },
        ],
      },
    ],
    initialTimers: { T1: { PT: 2000 } },
  },
  {
    id: 'preset-mov-cmp',
    name: 'MOV & Komparator',
    description: 'I0.0 menyalin K100 ke D100; jika D100 ≥ 80 maka Q0.1 menyala.',
    networks: [
      {
        id: 'b-m1',
        number: 1,
        title: 'Isi Nilai D100',
        elements: [
          { id: 'b-me1', kind: 'NO', address: 'I0.0', tag: 'SET_100' },
          { id: 'b-me2', kind: 'MOV', operands: { SRC: 'K100', DST: 'D100' }, tag: 'MOV' },
        ],
      },
      {
        id: 'b-m2',
        number: 2,
        title: 'Alarm Suhu Tinggi',
        elements: [
          { id: 'b-me3', kind: 'GEQ', operands: { IN1: 'D100', IN2: 'K80' }, tag: 'GEQ' },
          { id: 'b-me4', kind: 'OUT', address: 'Q0.1', tag: 'ALARM' },
        ],
      },
    ],
    initialWords: { D100: 0 },
  },
  {
    id: 'preset-empty',
    name: 'Kanvas Kosong',
    description: 'Rakit rangkaian Ladder Anda sendiri dari nol.',
    networks: [
      {
        id: 'b-empty-1',
        number: 1,
        title: 'Network 1',
        elements: [
          { id: 'b-emp-e1', kind: 'NO', address: 'I0.0', tag: 'IN_0' },
          { id: 'b-emp-e2', kind: 'OUT', address: 'Q0.0', tag: 'OUT_0' },
        ],
      },
    ],
  },
];
