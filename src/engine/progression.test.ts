import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateQuestionXp,
  computeMasteryScore,
  computePlacementUnlocks,
  computeUpdatedStreak,
  getDueReviewKeys,
  updateMasteryRecord,
} from './progression';

test('calculateQuestionXp prevents unlimited farming on already solved questions', () => {
  const now = 1_000_000;
  assert.equal(calculateQuestionXp(15, true, undefined, now), 15);
  assert.equal(
    calculateQuestionXp(
      15,
      true,
      { attempts: 1, firstAttemptCorrect: false, solved: false, lastAttemptAt: now - 1000, awardedXp: 0 },
      now
    ),
    6
  );
  assert.equal(
    calculateQuestionXp(
      15,
      true,
      { attempts: 1, firstAttemptCorrect: true, solved: true, lastAttemptAt: now - 60_000, awardedXp: 15 },
      now
    ),
    0
  );
  assert.equal(
    calculateQuestionXp(
      15,
      true,
      { attempts: 1, firstAttemptCorrect: true, solved: true, lastAttemptAt: now - 11 * 60_000, awardedXp: 15 },
      now
    ),
    1
  );
});

test('SM-2 mastery record schedules review on mistakes and increases interval on streaks', () => {
  const t0 = 1_000_000;
  const r1 = updateMasteryRecord(undefined, 'MOV', true, true, t0);
  assert.equal(r1.intervalDays, 1);
  assert.equal(r1.firstAttemptCorrect, 1);

  const r2 = updateMasteryRecord(r1, 'MOV', true, true, t0 + 86_400_000);
  assert.equal(r2.intervalDays, 3);

  const r3 = updateMasteryRecord(r2, 'MOV', false, true, t0 + 4 * 86_400_000);
  assert.equal(r3.intervalDays, 0);
  assert.equal(r3.streak, 0);

  const due = getDueReviewKeys({ MOV: r3 }, t0 + 4 * 86_400_000 + 1000);
  assert.deepEqual(due, ['MOV']);
  assert.ok(computeMasteryScore(r3) < computeMasteryScore(r2));
});

test('streak updates properly across consecutive and skipped days', () => {
  assert.equal(computeUpdatedStreak(0, '', '2026-12-27'), 1);
  assert.equal(computeUpdatedStreak(5, '2026-12-26', '2026-12-27'), 6);
  assert.equal(computeUpdatedStreak(5, '2026-12-27', '2026-12-27'), 5);
  assert.equal(computeUpdatedStreak(5, '2026-12-20', '2026-12-27'), 1);
});

test('placement unlocks appropriate worlds', () => {
  assert.deepEqual(computePlacementUnlocks('zero'), [0]);
  assert.deepEqual(computePlacementUnlocks('basic'), [0, 1, 2]);
  assert.deepEqual(computePlacementUnlocks('intermediate'), [0, 1, 2, 3, 4]);
});
