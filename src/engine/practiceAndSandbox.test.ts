import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRACTICE_STAGES_PER_TRACK,
  PRACTICE_TRACKS,
  QUESTIONS_PER_STAGE,
  QUESTIONS_PER_TRACK,
  generateTrackStageQuestions,
} from '../data/practiceTracks.ts';
import { ALL_QUESTIONS } from '../data/questions.ts';
import { LADDER_CHALLENGES } from '../data/ladderChallenges.ts';
import { BUILDER_PRESETS, validateLadderChallenge } from './ladderSandbox.ts';
import { createEmptyState, runScanCycle } from './plcEngine.ts';

test('main curriculum bank has 1000+ unique questions with zero duplicate IDs', () => {
  assert.ok(ALL_QUESTIONS.length >= 1000, `Expected >= 1000, got ${ALL_QUESTIONS.length}`);
  const ids = new Set(ALL_QUESTIONS.map((q) => q.id));
  assert.equal(ids.size, ALL_QUESTIONS.length);
});

test('all 4 practice tracks have 1020 unique questions across 51 stages', () => {
  assert.equal(PRACTICE_TRACKS.length, 4);
  for (const track of PRACTICE_TRACKS) {
    const ids = new Set<string>();
    for (let stage = 1; stage <= PRACTICE_STAGES_PER_TRACK; stage++) {
      const qs = generateTrackStageQuestions(track.id, stage);
      assert.equal(qs.length, QUESTIONS_PER_STAGE);
      for (const q of qs) {
        assert.ok(q.options.length >= 3, `${q.id} should have >=3 options`);
        assert.ok(
          q.correctIds.every((cid) => q.options.some((o) => o.id === cid)),
          `${q.id} correctIds must exist in options`
        );
        ids.add(q.id);
      }
    }
    assert.equal(ids.size, QUESTIONS_PER_TRACK, `${track.id} must have ${QUESTIONS_PER_TRACK} unique questions`);
  }
});

test('all 10 Fill-in-the-Blank Ladder Challenges pass with expected options and reject wrong ones', () => {
  assert.ok(LADDER_CHALLENGES.length >= 10);
  for (const ch of LADDER_CHALLENGES) {
    const correctSelections: Record<string, string | null> = {};
    for (const slot of ch.slots) {
      correctSelections[slot.slotId] = slot.expectedOptionId;
    }
    const res = validateLadderChallenge(ch, correctSelections);
    assert.equal(res.allPassed, true, `Challenge ${ch.id} should pass: ${JSON.stringify(res.results)}`);

    // Verify wrong selection fails at least one vector
    const firstSlot = ch.slots[0];
    const wrongOpt = ch.palette.find((p) => p.id !== firstSlot.expectedOptionId);
    assert.ok(wrongOpt);
    const wrongSelections = { ...correctSelections, [firstSlot.slotId]: wrongOpt!.id };
    const wrongRes = validateLadderChallenge(ch, wrongSelections);
    assert.equal(wrongRes.allPassed, false, `Challenge ${ch.id} should fail for wrong option ${wrongOpt!.id}`);
  }
});

test('all builder starter presets scan cleanly without throwing', () => {
  for (const preset of BUILDER_PRESETS) {
    const st = createEmptyState({
      words: preset.initialWords,
      timers: preset.initialTimers,
      counters: preset.initialCounters,
    });
    const scan = runScanCycle(
      {
        id: preset.id,
        title: preset.name,
        vendor: 'IEC',
        plcFamily: 'IEC 61131-3',
        software: 'Builder',
        modelNote: 'Test',
        networks: preset.networks,
      },
      st,
      100
    );
    assert.ok(scan.nextState.scanCount === 1);
  }
});
