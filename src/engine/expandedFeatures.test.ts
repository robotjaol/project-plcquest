import assert from 'node:assert/strict';
import test from 'node:test';
import { TOTAL_BLANK_CHALLENGES, generateBlankChallenge } from '../data/blankChallengeFactory';
import { TOTAL_HMI_CASES, generateHmiCase, getHmiCasesPage } from '../data/hmiCasesFactory';
import { validateLadderChallenge } from './ladderSandbox';
import { createEmptyState, runScanCycle } from './plcEngine';
import { exportLadderProgram } from './ladderExporter';
import type { LadderProgram } from '../types/plc';

test('blankChallengeFactory generates 1,020 unique valid Ladder fill-in-the-blank challenges', () => {
  assert.equal(TOTAL_BLANK_CHALLENGES, 1020);
  const seen = new Set<string>();

  for (let n = 1; n <= TOTAL_BLANK_CHALLENGES; n++) {
    const ch = generateBlankChallenge(n);
    assert.ok(!seen.has(ch.id), `Duplicate challenge ID: ${ch.id}`);
    seen.add(ch.id);
    assert.equal(ch.number, n);
    assert.ok(ch.slots.length >= 1);
    assert.ok(ch.palette.length >= 2);
    assert.ok(ch.testVectors.length >= 1);
  }
  assert.equal(seen.size, 1020);
});

test('blankChallengeFactory challenges pass validateLadderChallenge for expected answers across all templates', () => {
  const sampleNums = [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
    250, 251, 252, 500, 503, 754, 755, 1018, 1019, 1020,
  ];
  for (const n of sampleNums) {
    const ch = generateBlankChallenge(n);
    const correctSel: Record<string, string> = {};
    for (const s of ch.slots) {
      correctSel[s.slotId] = s.expectedOptionId;
    }
    const okRes = validateLadderChallenge(ch, correctSel);
    assert.equal(okRes.allPassed, true, `Challenge #${n} (${ch.id}) failed with expected options: ${JSON.stringify(okRes.results)}`);
  }
});

test('hmiCasesFactory generates 1,020 unique 2D HMI cases that execute cleanly in runScanCycle', () => {
  assert.equal(TOTAL_HMI_CASES, 1020);
  const seen = new Set<string>();

  for (let n = 1; n <= TOTAL_HMI_CASES; n++) {
    const c = generateHmiCase(n);
    assert.ok(!seen.has(c.id), `Duplicate HMI case ID: ${c.id}`);
    seen.add(c.id);
    assert.ok(c.program.networks.length >= 1);
    assert.ok(c.hmiControls.length >= 1);
  }
  assert.equal(seen.size, 1020);

  // Run scan cycle on sampled cases from all sectors
  const paged = getHmiCasesPage('all', 1, 15);
  assert.equal(paged.total, 1020);
  for (const c of paged.items) {
    const st = createEmptyState({
      bits: c.initialBits,
      words: c.initialWords,
      timers: c.initialTimers,
    });
    const res = runScanCycle(c.program, st, 100);
    assert.equal(res.nextState.flags.faultMessage, null);
    assert.equal(res.networkResults.length, c.program.networks.length);
  }
});

test('ladderExporter generates Siemens S7-1200 STL, Schneider EcoStruxure IL, and Mitsubishi GX Works output', () => {
  const sampleProg: LadderProgram = {
    id: 'test-export-prog',
    title: 'Uji Ekspor Multi-Vendor',
    vendor: 'IEC',
    plcFamily: 'IEC 61131-3',
    software: 'PLC QUEST',
    modelNote: 'Test program',
    networks: [
      {
        id: 'n1',
        number: 1,
        title: 'Start & Timer',
        elements: [
          { id: 'e1', kind: 'NO', address: 'I0.0', tag: 'START' },
          { id: 'e2', kind: 'NC', address: 'I0.1', tag: 'STOP' },
          { id: 'e3', kind: 'TON', address: 'T1', instanceName: 'T1', operands: { PT: '2000' }, tag: 'T1' },
          { id: 'e4', kind: 'OUT', address: 'Q0.0', tag: 'MOTOR' },
        ],
      },
      {
        id: 'n2',
        number: 2,
        title: 'Math & Compare',
        elements: [
          { id: 'e5', kind: 'NO', address: 'M0.0', tag: 'EN' },
          { id: 'e6', kind: 'MOV', operands: { SRC: 'K100', DST: 'D100' }, tag: 'MOV' },
          { id: 'e7', kind: 'ADD', operands: { IN1: 'D100', IN2: 'K10', DST: 'D104' }, tag: 'ADD' },
          { id: 'e8', kind: 'GEQ', operands: { IN1: 'D100', IN2: 'K80' }, tag: 'GEQ' },
          { id: 'e9', kind: 'SET', address: 'Q0.1', tag: 'ALARM' },
        ],
      },
    ],
  };

  const siemens = exportLadderProgram(sampleProg, 'siemens_stl');
  assert.ok(siemens.includes('I0.0'), 'Siemens STL missing I0.0');
  assert.ok(siemens.includes('MW100'), 'Siemens STL should map D100 -> MW100');
  assert.ok(siemens.includes('Q0.0'), 'Siemens STL missing Q0.0');

  const schneider = exportLadderProgram(sampleProg, 'schneider_il');
  assert.ok(schneider.includes('%I0.0'), 'Schneider IL should map I0.0 -> %I0.0');
  assert.ok(schneider.includes('%MW100'), 'Schneider IL should map D100 -> %MW100');
  assert.ok(schneider.includes('%Q0.0'), 'Schneider IL should map Q0.0 -> %Q0.0');

  const mitsubishi = exportLadderProgram(sampleProg, 'mitsubishi_gx');
  assert.ok(mitsubishi.includes('X00'), 'Mitsubishi GX should map I0.0 -> X00');
  assert.ok(mitsubishi.includes('Y00'), 'Mitsubishi GX should map Q0.0 -> Y00');
  assert.ok(mitsubishi.includes('D100'), 'Mitsubishi GX missing D100');
});
