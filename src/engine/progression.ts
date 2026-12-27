import type { LearnerProgress, MasteryRecord, VendorId } from '../types/plc';

export const MAX_HEARTS = 5;
export const DEFAULT_DAILY_GOAL_XP = 50;

export function getTodayKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createInitialProgress(selectedVendor: VendorId = 'IEC'): LearnerProgress {
  return {
    onboarded: false,
    placementLevel: 'zero',
    completedLessonIds: [],
    unlockedWorldIds: [0],
    xp: 0,
    gems: 50,
    hearts: MAX_HEARTS,
    maxHearts: MAX_HEARTS,
    streakDays: 0,
    lastActiveDate: '',
    todayXp: 0,
    dailyGoalXp: DEFAULT_DAILY_GOAL_XP,
    questionHistory: {},
    mastery: {},
    achievementsUnlocked: [],
    xpLog: [],
    completedCaseIds: [],
    triedSimulationIds: [],
    selectedVendor,
    preferredSound: true,
  };
}

/**
 * Computes anti-farming XP award:
 * - First attempt correct: 100% of question xpValue
 * - Solved after previous wrong attempt: 40% of xpValue
 * - Re-answering an already solved question: 1 XP capped review bonus (or 0 if repeated within 10 min)
 */
export function calculateQuestionXp(
  baseXp: number,
  isCorrect: boolean,
  previous: LearnerProgress['questionHistory'][string] | undefined,
  nowMs: number = Date.now()
): number {
  if (!isCorrect) return 0;
  if (!previous) {
    return Math.max(5, Math.round(baseXp));
  }
  if (!previous.solved) {
    return Math.max(2, Math.round(baseXp * 0.4));
  }
  // Already solved before — prevent unlimited XP farming
  const tenMinutes = 10 * 60 * 1000;
  if (nowMs - previous.lastAttemptAt < tenMinutes) {
    return 0;
  }
  return 1;
}

/**
 * SM-2 inspired spaced repetition mastery update.
 */
export function updateMasteryRecord(
  existing: MasteryRecord | undefined,
  key: string,
  isCorrect: boolean,
  isFirstAttempt: boolean,
  nowMs: number = Date.now()
): MasteryRecord {
  const base: MasteryRecord = existing ?? {
    key,
    attempts: 0,
    firstAttemptCorrect: 0,
    totalCorrect: 0,
    streak: 0,
    easeFactor: 2.5,
    intervalDays: 0,
    nextReviewAt: nowMs,
    lastPracticedAt: nowMs,
  };

  const attempts = base.attempts + 1;
  const firstAttemptCorrect = base.firstAttemptCorrect + (isFirstAttempt && isCorrect ? 1 : 0);
  const totalCorrect = base.totalCorrect + (isCorrect ? 1 : 0);

  let streak = isCorrect ? base.streak + 1 : 0;
  let easeFactor = base.easeFactor;
  let intervalDays = base.intervalDays;

  if (isCorrect) {
    if (streak === 1) intervalDays = 1;
    else if (streak === 2) intervalDays = 3;
    else intervalDays = Math.max(4, Math.round(intervalDays * easeFactor));
    easeFactor = Math.min(3.0, Math.round((easeFactor + 0.1) * 100) / 100);
  } else {
    intervalDays = 0; // Review due immediately / today
    easeFactor = Math.max(1.3, Math.round((easeFactor - 0.2) * 100) / 100);
  }

  const nextReviewAt = nowMs + intervalDays * 24 * 60 * 60 * 1000;

  return {
    key,
    attempts,
    firstAttemptCorrect,
    totalCorrect,
    streak,
    easeFactor,
    intervalDays,
    nextReviewAt,
    lastPracticedAt: nowMs,
  };
}

/**
 * Calculates competency percentage (0-100) weighing first-attempt accuracy higher than repeat accuracy.
 */
export function computeMasteryScore(record: MasteryRecord | undefined): number {
  if (!record || record.attempts === 0) return 0;
  const eventualAcc = record.totalCorrect / record.attempts;
  const firstAcc = record.firstAttemptCorrect / Math.max(1, record.attempts);
  const volumeBonus = 0.6 + 0.4 * Math.min(1, record.attempts / 4);
  return Math.round((firstAcc * 0.65 + eventualAcc * 0.35) * volumeBonus * 100);
}

export function getDueReviewKeys(
  mastery: Record<string, MasteryRecord>,
  nowMs: number = Date.now()
): string[] {
  return Object.values(mastery)
    .filter((m) => m.attempts > 0 && (m.nextReviewAt <= nowMs || computeMasteryScore(m) < 70))
    .sort((a, b) => a.nextReviewAt - b.nextReviewAt)
    .map((m) => m.key);
}

export function computeUpdatedStreak(
  currentStreak: number,
  lastActiveDate: string,
  todayKey: string = getTodayKey()
): number {
  if (!lastActiveDate) return 1;
  if (lastActiveDate === todayKey) return Math.max(1, currentStreak);
  const last = new Date(`${lastActiveDate}T00:00:00`);
  const today = new Date(`${todayKey}T00:00:00`);
  const diffDays = Math.round((today.getTime() - last.getTime()) / (24 * 60 * 60 * 1000));
  if (diffDays === 1) return currentStreak + 1;
  return 1;
}

export function computePlacementUnlocks(level: 'zero' | 'basic' | 'intermediate'): number[] {
  if (level === 'intermediate') return [0, 1, 2, 3, 4];
  if (level === 'basic') return [0, 1, 2];
  return [0];
}
