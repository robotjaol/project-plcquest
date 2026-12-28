import type { Difficulty, ElementKind, LadderNetwork, PlcQuestion } from './plc';

export type PracticeTrackId = 'sensor' | 'maintenance' | 'ladder' | 'sjt';

export interface PracticeTrackMeta {
  id: PracticeTrackId;
  title: string;
  shortTitle: string;
  subtitle: string;
  accentColor: string;
  accentShadow: string;
  softBg: string;
  totalStages: number;
  questionsPerStage: number;
  totalQuestions: number;
  iconName: 'radio' | 'wrench' | 'cpu' | 'compass';
}

export interface PracticeTierDef {
  id: Difficulty | 'Master';
  label: string;
  startStage: number; // 1-indexed inclusive
  endStage: number;   // 1-indexed inclusive
}

export interface PracticeStageRecord {
  completed: boolean;
  bestAccuracy: number; // 0-100
  attempts: number;
  bestScore: number;
  totalQuestions: number;
  lastPlayedAt: number;
}

export type PracticeTrackProgressMap = Record<
  PracticeTrackId,
  Record<number, PracticeStageRecord>
>;

export interface TrackStageSession {
  trackId: PracticeTrackId;
  stageNumber: number;
  tier: Difficulty | 'Master';
  questions: PlcQuestion[];
}

export interface BlankOption {
  id: string;
  kind: ElementKind;
  address?: string;
  tag?: string;
  operands?: Record<string, string>;
  label: string;
  codeHint: string;
}

export interface BlankSlotDef {
  slotId: string;
  networkIndex: number;
  elementIndex: number;
  label: string;
  expectedOptionId: string;
}

export interface LadderTestVector {
  name: string;
  bits?: Record<string, boolean>;
  words?: Record<string, number>;
  steps?: number; // number of 500ms scan steps to run
  dtMs?: number;
  expectBits?: Record<string, boolean>;
  expectWords?: Record<string, number>;
}

export interface LadderChallenge {
  id: string;
  number: number;
  title: string;
  difficulty: Difficulty;
  goal: string;
  hint: string;
  explanation: string;
  networks: LadderNetwork[]; // blank positions hold placeholder element id === slotId
  slots: BlankSlotDef[];
  palette: BlankOption[];
  testVectors: LadderTestVector[];
  initialBits?: Record<string, boolean>;
  initialWords?: Record<string, number>;
  initialTimers?: Record<string, { PT: number; ET?: number; Q?: boolean }>;
  initialCounters?: Record<string, { PV: number; CV?: number; Q?: boolean }>;
}
