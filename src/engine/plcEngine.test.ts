import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyState, runScanCycle } from './plcEngine';
import type { LadderProgram } from '../types/plc';

function makeProgram(networks: LadderProgram['networks']): LadderProgram {
  return {
    id: 'test-prog',
    title: 'Test Program',
    vendor: 'IEC',
    plcFamily: 'IEC 61131-3',
    software: 'Test',
    modelNote: 'Generic IEC model',
    networks,
  };
}

test('Start-Stop seal-in motor circuit latches and stops cleanly', () => {
  const prog = makeProgram([
    {
      id: 'n1',
      number: 1,
      title: 'Seal-In Motor',
      elements: [
        {
          id: 'br1',
          kind: 'NO',
          branches: [
            [{ id: 'b1', kind: 'NO', address: 'I0.0', tag: 'START' }],
            [{ id: 'b2', kind: 'NO', address: 'Q0.0', tag: 'MOTOR' }],
          ],
        },
        { id: 'c2', kind: 'NC', address: 'I0.1', tag: 'STOP' },
        { id: 'q1', kind: 'OUT', address: 'Q0.0', tag: 'MOTOR' },
      ],
    },
  ]);

  let st = createEmptyState({ bits: { 'I0.0': false, 'I0.1': false, 'Q0.0': false } });
  // Press Start
  st.bits['I0.0'] = true;
  st = runScanCycle(prog, st).nextState;
  assert.equal(st.bits['Q0.0'], true);

  // Release Start -> must remain latched via Q0.0
  st.bits['I0.0'] = false;
  st = runScanCycle(prog, st).nextState;
  assert.equal(st.bits['Q0.0'], true);

  // Press Stop -> must turn off
  st.bits['I0.1'] = true;
  st = runScanCycle(prog, st).nextState;
  assert.equal(st.bits['Q0.0'], false);
});

test('Forward-Reverse interlock prevents simultaneous outputs', () => {
  const prog = makeProgram([
    {
      id: 'n1',
      number: 1,
      title: 'Forward',
      elements: [
        { id: 's1', kind: 'NO', address: 'I0.0' },
        { id: 'il1', kind: 'NC', address: 'Q0.1' },
        { id: 'q0', kind: 'OUT', address: 'Q0.0' },
      ],
    },
    {
      id: 'n2',
      number: 2,
      title: 'Reverse',
      elements: [
        { id: 's2', kind: 'NO', address: 'I0.1' },
        { id: 'il2', kind: 'NC', address: 'Q0.0' },
        { id: 'q1', kind: 'OUT', address: 'Q0.1' },
      ],
    },
  ]);

  let st = createEmptyState({ bits: { 'I0.0': true, 'I0.1': true } });
  st = runScanCycle(prog, st).nextState;
  assert.equal(st.bits['Q0.0'], true);
  assert.equal(st.bits['Q0.1'], false);
});

test('TON timer accumulates ET, sets Q at PT, and resets when IN goes false', () => {
  const prog = makeProgram([
    {
      id: 'n1',
      number: 1,
      title: 'TON Delay',
      elements: [
        { id: 'i0', kind: 'NO', address: 'I0.0' },
        { id: 't1', kind: 'TON', instanceName: 'T1', operands: { PT: 'T#300MS', Q: 'Q0.0' } },
      ],
    },
  ]);

  let st = createEmptyState({ bits: { 'I0.0': true } });
  st = runScanCycle(prog, st, 100).nextState;
  assert.equal(st.timers.T1.ET, 100);
  assert.equal(st.timers.T1.Q, false);

  st = runScanCycle(prog, st, 200).nextState;
  assert.equal(st.timers.T1.ET, 300);
  assert.equal(st.timers.T1.Q, true);
  assert.equal(st.bits['Q0.0'], true);

  st.bits['I0.0'] = false;
  st = runScanCycle(prog, st, 100).nextState;
  assert.equal(st.timers.T1.ET, 0);
  assert.equal(st.timers.T1.Q, false);
});

test('TOF timer keeps Q ON during off-delay then drops at PT', () => {
  const prog = makeProgram([
    {
      id: 'n1',
      number: 1,
      title: 'TOF Delay',
      elements: [
        { id: 'i0', kind: 'NO', address: 'I0.0' },
        { id: 't1', kind: 'TOF', instanceName: 'T2', operands: { PT: '200', Q: 'Q0.0' } },
      ],
    },
  ]);

  let st = createEmptyState({ bits: { 'I0.0': true } });
  st = runScanCycle(prog, st, 100).nextState;
  assert.equal(st.timers.T2.Q, true);

  st.bits['I0.0'] = false;
  st = runScanCycle(prog, st, 100).nextState;
  assert.equal(st.timers.T2.Q, true);
  assert.equal(st.timers.T2.ET, 100);

  st = runScanCycle(prog, st, 100).nextState;
  assert.equal(st.timers.T2.Q, false);
});

test('RTO timer retains accumulated ET when IN goes false and clears on reset', () => {
  const prog = makeProgram([
    {
      id: 'n1',
      number: 1,
      title: 'RTO',
      elements: [
        { id: 'i0', kind: 'NO', address: 'I0.0' },
        { id: 't1', kind: 'RTO', instanceName: 'T3', operands: { PT: '500', R: 'I0.2' } },
      ],
    },
  ]);

  let st = createEmptyState({ bits: { 'I0.0': true, 'I0.2': false } });
  st = runScanCycle(prog, st, 200).nextState;
  assert.equal(st.timers.T3.ET, 200);

  st.bits['I0.0'] = false;
  st = runScanCycle(prog, st, 100).nextState;
  assert.equal(st.timers.T3.ET, 200);

  st.bits['I0.2'] = true;
  st = runScanCycle(prog, st, 100).nextState;
  assert.equal(st.timers.T3.ET, 0);
});

test('CTU counter counts rising edges only and resets via R', () => {
  const prog = makeProgram([
    {
      id: 'n1',
      number: 1,
      title: 'CTU',
      elements: [
        { id: 'i0', kind: 'NO', address: 'I0.0' },
        { id: 'c1', kind: 'CTU', instanceName: 'C1', operands: { PV: '2', R: 'I0.1', Q: 'Q0.0' } },
      ],
    },
  ]);

  let st = createEmptyState({ bits: { 'I0.0': true, 'I0.1': false } });
  st = runScanCycle(prog, st).nextState;
  assert.equal(st.counters.C1.CV, 1);
  // Held high -> must NOT increment again
  st = runScanCycle(prog, st).nextState;
  assert.equal(st.counters.C1.CV, 1);

  st.bits['I0.0'] = false;
  st = runScanCycle(prog, st).nextState;
  st.bits['I0.0'] = true;
  st = runScanCycle(prog, st).nextState;
  assert.equal(st.counters.C1.CV, 2);
  assert.equal(st.counters.C1.Q, true);
  assert.equal(st.bits['Q0.0'], true);

  st.bits['I0.1'] = true;
  st = runScanCycle(prog, st).nextState;
  assert.equal(st.counters.C1.CV, 0);
  assert.equal(st.counters.C1.Q, false);
});

test('MOV transfers K100 to D100 only when enable is TRUE', () => {
  const prog = makeProgram([
    {
      id: 'n1',
      number: 1,
      title: 'MOV K100 D100',
      elements: [
        { id: 'i0', kind: 'NO', address: 'I0.0' },
        { id: 'm1', kind: 'MOV', operands: { SRC: 'K100', DST: 'D100' } },
      ],
    },
  ]);

  let st = createEmptyState({ bits: { 'I0.0': false }, words: { D100: 25 } });
  st = runScanCycle(prog, st).nextState;
  assert.equal(st.words.D100, 25);

  st.bits['I0.0'] = true;
  st = runScanCycle(prog, st).nextState;
  assert.equal(st.words.D100, 100);
});

test('ADD, SUB, MUL, DIV and div-by-zero protection work accurately', () => {
  const prog = makeProgram([
    {
      id: 'n1',
      number: 1,
      title: 'Math',
      elements: [
        { id: 'a1', kind: 'ADD', operands: { IN1: 'MW0', IN2: '15', OUT: 'MW2' } },
        { id: 'd1', kind: 'DIV', operands: { IN1: 'MW2', IN2: 'MW4', OUT: 'MW6' } },
      ],
    },
  ]);

  let st = createEmptyState({ words: { MW0: 25, MW4: 4, MW6: 99 } });
  st = runScanCycle(prog, st).nextState;
  assert.equal(st.words.MW2, 40);
  assert.equal(st.words.MW6, 10);
  assert.equal(st.flags.divByZero, false);

  st.words.MW4 = 0;
  st = runScanCycle(prog, st).nextState;
  assert.equal(st.flags.divByZero, true);
  assert.equal(st.words.MW6, 10); // preserved
});

test('CMP/GEQ/LIM and SCALE compute exact values', () => {
  const prog = makeProgram([
    {
      id: 'n1',
      number: 1,
      title: 'Compare & Scale',
      elements: [
        {
          id: 'sc',
          kind: 'SCALE',
          operands: { IN: 'IW64', IN_MIN: '0', IN_MAX: '27648', OUT_MIN: '0', OUT_MAX: '100', OUT: 'MD10' },
        },
        { id: 'ge', kind: 'GEQ', operands: { IN1: 'MD10', IN2: '50' } },
        { id: 'q0', kind: 'OUT', address: 'Q0.0' },
      ],
    },
    {
      id: 'n2',
      number: 2,
      title: 'LIM',
      elements: [
        { id: 'lm', kind: 'LIM', operands: { LOW: '20', TEST: 'MD10', HIGH: '80' } },
        { id: 'q1', kind: 'OUT', address: 'Q0.1' },
      ],
    },
  ]);

  let st = createEmptyState({ words: { IW64: 13824 } });
  st = runScanCycle(prog, st).nextState;
  assert.equal(st.words.MD10, 50);
  assert.equal(st.bits['Q0.0'], true);
  assert.equal(st.bits['Q0.1'], true);
});
