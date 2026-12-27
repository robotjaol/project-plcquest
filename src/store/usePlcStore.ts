import { create } from 'zustand';
import type { LearnerProgress, VendorId } from '../types/plc';
import {
  calculateQuestionXp,
  computePlacementUnlocks,
  computeUpdatedStreak,
  createInitialProgress,
  getTodayKey,
  MAX_HEARTS,
  updateMasteryRecord,
} from '../engine/progression';
import { WORLDS } from '../data/curriculum';
import { QUESTIONS_BY_ID } from '../data/questions';
import { clearProgressStorage, loadProgressFromIdb, saveProgressToIdb } from './indexedDb';
import { DEFAULT_MASCOT_LOADOUT, type MascotCategory, type MascotLoadout } from '../types/mascot';
import { setSoundEnabled } from '../engine/soundEngine';

export type AppTab = 'belajar' | 'simulator' | 'instruksi' | 'kasus' | 'analitik';

interface PlcStoreState {
  hydrated: boolean;
  progress: LearnerProgress;
  activeTab: AppTab;
  activeLessonId: string | null;
  activeSimScenarioId: string;
  activeCaseId: string | null;
  reviewModeActive: boolean;
  toastMessage: string | null;
  mascotLoadout: MascotLoadout;
  wardrobeOpen: boolean;

  hydrate: () => Promise<void>;
  setActiveTab: (tab: AppTab) => void;
  startLesson: (lessonId: string) => void;
  exitLesson: () => void;
  startReviewSession: () => void;
  setActiveSimScenario: (scenarioId: string) => void;
  setActiveCaseId: (caseId: string | null) => void;
  completeOnboarding: (level: 'zero' | 'basic' | 'intermediate', vendor: VendorId) => void;
  setSelectedVendor: (vendor: VendorId) => void;
  setDailyGoal: (xp: number) => void;
  recordQuestionAnswer: (questionId: string, isCorrect: boolean) => { awardedXp: number };
  completeLesson: (lessonId: string, bonusXp?: number) => void;
  completeCaseStudy: (caseId: string) => void;
  markSimulationTried: (scenarioId: string) => void;
  refillHearts: () => void;
  setMascotItem: (category: MascotCategory, itemId: string) => void;
  setMascotLoadout: (loadout: MascotLoadout) => void;
  setWardrobeOpen: (open: boolean) => void;
  toggleSound: () => void;
  resetAllProgress: () => Promise<void>;
  clearToast: () => void;
}

const PREF_KEY = 'plc_quest_prefs_v1';
const MASCOT_KEY = 'plc_quest_mascot_v1';

function readMascot(): MascotLoadout {
  try {
    const raw = localStorage.getItem(MASCOT_KEY);
    if (raw) {
      return { ...DEFAULT_MASCOT_LOADOUT, ...JSON.parse(raw) };
    }
  } catch {
    // Ignore
  }
  return DEFAULT_MASCOT_LOADOUT;
}

function writeMascot(loadout: MascotLoadout) {
  try {
    localStorage.setItem(MASCOT_KEY, JSON.stringify(loadout));
  } catch {
    // Ignore
  }
}

function readPrefs(): { vendor: VendorId; sound: boolean } {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        vendor: (parsed.vendor as VendorId) || 'IEC',
        sound: parsed.sound !== false,
      };
    }
  } catch {
    // Ignore
  }
  return { vendor: 'IEC', sound: true };
}

function writePrefs(vendor: VendorId, sound: boolean) {
  try {
    localStorage.setItem(PREF_KEY, JSON.stringify({ vendor, sound }));
  } catch {
    // Ignore
  }
}

function evaluateNewAchievements(p: LearnerProgress): string[] {
  const unlocked = new Set(p.achievementsUnlocked);
  const newlyAdded: string[] = [];
  const check = (id: string, cond: boolean) => {
    if (cond && !unlocked.has(id)) {
      unlocked.add(id);
      newlyAdded.push(id);
    }
  };

  check('first_lesson', p.completedLessonIds.length >= 1);
  const w0Lessons = WORLDS[0]?.lessons.map((l) => l.id) ?? [];
  check('world_0_clear', w0Lessons.length > 0 && w0Lessons.every((id) => p.completedLessonIds.includes(id)));
  const firstCorrectCount = Object.values(p.questionHistory).filter((h) => h.firstAttemptCorrect).length;
  check('ladder_reader', firstCorrectCount >= 10);
  const w4Solved = Object.keys(p.questionHistory).filter(
    (qid) => p.questionHistory[qid].solved && QUESTIONS_BY_ID[qid]?.worldId === 4
  ).length;
  check('data_master', w4Solved >= 10);
  check('sim_explorer', p.triedSimulationIds.length >= 4);
  check('case_detective', p.completedCaseIds.length >= 3);
  check('streak_3', p.streakDays >= 3);
  check('xp_500', p.xp >= 500);

  return newlyAdded;
}

export const usePlcStore = create<PlcStoreState>((set, get) => ({
  hydrated: false,
  progress: createInitialProgress(readPrefs().vendor),
  activeTab: 'belajar',
  activeLessonId: null,
  activeSimScenarioId: 'sim-start-stop',
  activeCaseId: null,
  reviewModeActive: false,
  toastMessage: null,
  mascotLoadout: readMascot(),
  wardrobeOpen: false,

  hydrate: async () => {
    const saved = await loadProgressFromIdb();
    const prefs = readPrefs();
    setSoundEnabled(prefs.sound);
    const autostart =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('autostart') === '1';

    if (saved) {
      const todayKey = getTodayKey();
      const next: LearnerProgress = {
        ...createInitialProgress(prefs.vendor),
        ...saved,
        onboarded: autostart ? true : saved.onboarded,
        todayXp: saved.lastActiveDate === todayKey ? saved.todayXp : 0,
        selectedVendor: saved.selectedVendor || prefs.vendor,
        preferredSound: prefs.sound,
        hearts: MAX_HEARTS,
      };
      set({ progress: next, mascotLoadout: readMascot(), hydrated: true });
    } else {
      const fresh = createInitialProgress(prefs.vendor);
      fresh.preferredSound = prefs.sound;
      if (autostart) {
        fresh.onboarded = true;
      }
      set({ progress: fresh, mascotLoadout: readMascot(), hydrated: true });
    }
  },

  setActiveTab: (tab) =>
    set({
      activeTab: tab,
      activeLessonId: null,
      reviewModeActive: false,
    }),

  startLesson: (lessonId) =>
    set({
      activeLessonId: lessonId,
      reviewModeActive: false,
    }),

  exitLesson: () =>
    set({
      activeLessonId: null,
      reviewModeActive: false,
    }),

  startReviewSession: () =>
    set({
      reviewModeActive: true,
      activeLessonId: null,
    }),

  setActiveSimScenario: (scenarioId) =>
    set({
      activeSimScenarioId: scenarioId,
    }),

  setActiveCaseId: (caseId) => set({ activeCaseId: caseId }),

  completeOnboarding: (level, vendor) => {
    const unlocks = computePlacementUnlocks(level);
    const todayKey = getTodayKey();
    const current = get().progress;
    const next: LearnerProgress = {
      ...current,
      onboarded: true,
      placementLevel: level,
      unlockedWorldIds: Array.from(new Set([...current.unlockedWorldIds, ...unlocks])).sort((a, b) => a - b),
      selectedVendor: vendor,
      lastActiveDate: todayKey,
      streakDays: Math.max(1, current.streakDays),
    };
    writePrefs(vendor, next.preferredSound);
    saveProgressToIdb(next);
    set({ progress: next, toastMessage: 'Jalur belajar PLC QUEST siap dimulai!' });
  },

  setSelectedVendor: (vendor) => {
    const current = get().progress;
    const next = { ...current, selectedVendor: vendor };
    writePrefs(vendor, next.preferredSound);
    saveProgressToIdb(next);
    set({ progress: next });
  },

  setDailyGoal: (xp) => {
    const next = { ...get().progress, dailyGoalXp: xp };
    saveProgressToIdb(next);
    set({ progress: next });
  },

  recordQuestionAnswer: (questionId, isCorrect) => {
    const now = Date.now();
    const todayKey = getTodayKey();
    const q = QUESTIONS_BY_ID[questionId];
    const current = get().progress;
    const prevHist = current.questionHistory[questionId];
    const isFirstAttempt = !prevHist;
    const awardedXp = calculateQuestionXp(q?.xpValue ?? 12, isCorrect, prevHist, now);

    const nextHistory = {
      ...current.questionHistory,
      [questionId]: {
        attempts: (prevHist?.attempts ?? 0) + 1,
        firstAttemptCorrect: isFirstAttempt ? isCorrect : prevHist.firstAttemptCorrect,
        solved: isCorrect || Boolean(prevHist?.solved),
        lastAttemptAt: now,
        awardedXp: (prevHist?.awardedXp ?? 0) + awardedXp,
      },
    };

    const masteryKey = q?.instructionRef || `W${q?.worldId ?? 0}`;
    const nextMastery = {
      ...current.mastery,
      [masteryKey]: updateMasteryRecord(
        current.mastery[masteryKey],
        masteryKey,
        isCorrect,
        isFirstAttempt,
        now
      ),
    };

    // Unlimited hearts: never punish curiosity or block learning!
    const nextHearts = MAX_HEARTS;
    const nextTodayXp = (current.lastActiveDate === todayKey ? current.todayXp : 0) + awardedXp;
    const nextStreak = computeUpdatedStreak(current.streakDays, current.lastActiveDate, todayKey);
    const nextXpLog =
      awardedXp > 0
        ? [
            { id: `${now}-${questionId}`, reason: `Soal ${questionId}`, amount: awardedXp, timestamp: now },
            ...current.xpLog,
          ].slice(0, 40)
        : current.xpLog;

    const draft: LearnerProgress = {
      ...current,
      xp: current.xp + awardedXp,
      todayXp: nextTodayXp,
      streakDays: nextStreak,
      lastActiveDate: todayKey,
      hearts: nextHearts,
      questionHistory: nextHistory,
      mastery: nextMastery,
      xpLog: nextXpLog,
    };

    const newAch = evaluateNewAchievements(draft);
    if (newAch.length > 0) {
      draft.achievementsUnlocked = [...draft.achievementsUnlocked, ...newAch];
    }

    saveProgressToIdb(draft);
    set({ progress: draft });
    return { awardedXp };
  },

  completeLesson: (lessonId, bonusXp = 20) => {
    const current = get().progress;
    const alreadyDone = current.completedLessonIds.includes(lessonId);
    const nextCompleted = alreadyDone
      ? current.completedLessonIds
      : [...current.completedLessonIds, lessonId];

    // Unlock next world when the current world has >= 1 lesson finished or checkpoint done
    const lessonWorld = WORLDS.find((w) => w.lessons.some((l) => l.id === lessonId));
    const nextUnlocked = new Set(current.unlockedWorldIds);
    if (lessonWorld) {
      const worldLessonIds = lessonWorld.lessons.map((l) => l.id);
      const isLastInWorld = worldLessonIds[worldLessonIds.length - 1] === lessonId;
      const doneInWorld = worldLessonIds.filter((id) => nextCompleted.includes(id)).length;
      if (isLastInWorld || doneInWorld >= 2) {
        const nextWorldId = lessonWorld.id + 1;
        if (WORLDS.some((w) => w.id === nextWorldId)) {
          nextUnlocked.add(nextWorldId);
        }
      }
    }

    const earn = alreadyDone ? 5 : bonusXp;
    const now = Date.now();
    const todayKey = getTodayKey();
    const draft: LearnerProgress = {
      ...current,
      completedLessonIds: nextCompleted,
      unlockedWorldIds: Array.from(nextUnlocked).sort((a, b) => a - b),
      xp: current.xp + earn,
      gems: current.gems + (alreadyDone ? 2 : 10),
      todayXp: (current.lastActiveDate === todayKey ? current.todayXp : 0) + earn,
      lastActiveDate: todayKey,
      streakDays: computeUpdatedStreak(current.streakDays, current.lastActiveDate, todayKey),
      xpLog: [
        { id: `ls-${now}`, reason: `Selesai pelajaran ${lessonId}`, amount: earn, timestamp: now },
        ...current.xpLog,
      ].slice(0, 40),
    };

    const newAch = evaluateNewAchievements(draft);
    if (newAch.length > 0) {
      draft.achievementsUnlocked = [...draft.achievementsUnlocked, ...newAch];
    }

    saveProgressToIdb(draft);
    set({
      progress: draft,
      toastMessage: `Pelajaran selesai! +${earn} XP${alreadyDone ? '' : ' & +10 Gem'}`,
    });
  },

  completeCaseStudy: (caseId) => {
    const current = get().progress;
    const already = current.completedCaseIds.includes(caseId);
    const nextCases = already ? current.completedCaseIds : [...current.completedCaseIds, caseId];
    const draft: LearnerProgress = {
      ...current,
      completedCaseIds: nextCases,
      xp: current.xp + (already ? 0 : 40),
    };
    const newAch = evaluateNewAchievements(draft);
    if (newAch.length > 0) {
      draft.achievementsUnlocked = [...draft.achievementsUnlocked, ...newAch];
    }
    saveProgressToIdb(draft);
    set({ progress: draft });
  },

  markSimulationTried: (scenarioId) => {
    const current = get().progress;
    if (current.triedSimulationIds.includes(scenarioId)) return;
    const draft: LearnerProgress = {
      ...current,
      triedSimulationIds: [...current.triedSimulationIds, scenarioId],
      xp: current.xp + 10,
    };
    const newAch = evaluateNewAchievements(draft);
    if (newAch.length > 0) {
      draft.achievementsUnlocked = [...draft.achievementsUnlocked, ...newAch];
    }
    saveProgressToIdb(draft);
    set({ progress: draft });
  },

  refillHearts: () => {
    const next: LearnerProgress = {
      ...get().progress,
      hearts: MAX_HEARTS,
    };
    saveProgressToIdb(next);
    set({ progress: next, toastMessage: 'Nyawa tak terbatas aktif — belajar tanpa batas!' });
  },

  setMascotItem: (category, itemId) => {
    const next = { ...get().mascotLoadout, [category]: itemId };
    writeMascot(next);
    set({ mascotLoadout: next });
  },

  setMascotLoadout: (loadout) => {
    writeMascot(loadout);
    set({ mascotLoadout: loadout });
  },

  setWardrobeOpen: (open) => set({ wardrobeOpen: open }),

  toggleSound: () => {
    const current = get().progress;
    const nextSound = !current.preferredSound;
    setSoundEnabled(nextSound);
    const next = { ...current, preferredSound: nextSound };
    writePrefs(next.selectedVendor, nextSound);
    saveProgressToIdb(next);
    set({ progress: next });
  },

  resetAllProgress: async () => {
    await clearProgressStorage();
    const fresh = createInitialProgress(get().progress.selectedVendor);
    fresh.onboarded = true;
    await saveProgressToIdb(fresh);
    set({
      progress: fresh,
      activeLessonId: null,
      reviewModeActive: false,
      toastMessage: 'Progres telah direset ke awal (World 0).',
    });
  },

  clearToast: () => set({ toastMessage: null }),
}));
