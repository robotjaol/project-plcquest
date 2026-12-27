export type VendorId =
  | 'IEC'
  | 'SIEMENS'
  | 'ALLEN_BRADLEY'
  | 'MITSUBISHI'
  | 'OMRON'
  | 'SCHNEIDER';

export interface VendorProfile {
  id: VendorId;
  name: string;
  shortName: string;
  plcFamily: string;
  software: string;
  addressStyle: string;
  timerNotation: string;
  counterNotation: string;
  moveSyntax: string;
  noContact: string;
  ncContact: string;
  coil: string;
  accentColor: string;
  notes: string;
}

export type Difficulty = 'Pemula' | 'Dasar' | 'Menengah' | 'Lanjut' | 'Ahli';

export type InstructionCategory =
  | 'Kontak & Koil'
  | 'Timer'
  | 'Counter'
  | 'Transfer Data'
  | 'Matematika'
  | 'Perbandingan'
  | 'Logika Bit & Word'
  | 'Scaling & Analog'
  | 'Kontrol Proses';

export type ElementKind =
  | 'NO'
  | 'NC'
  | 'P_EDGE'
  | 'N_EDGE'
  | 'OUT'
  | 'SET'
  | 'RST'
  | 'TON'
  | 'TOF'
  | 'TP'
  | 'RTO'
  | 'CTU'
  | 'CTD'
  | 'CTUD'
  | 'MOV'
  | 'ADD'
  | 'SUB'
  | 'MUL'
  | 'DIV'
  | 'MOD'
  | 'INC'
  | 'DEC'
  | 'CMP'
  | 'EQU'
  | 'NEQ'
  | 'GEQ'
  | 'GRT'
  | 'LEQ'
  | 'LES'
  | 'LIM'
  | 'AND_W'
  | 'OR_W'
  | 'XOR_W'
  | 'NOT_W'
  | 'SHL'
  | 'SHR'
  | 'NORM_X'
  | 'SCALE_X'
  | 'SCALE'
  | 'PID';

export interface LadderOperand {
  label: string;
  value: string; // constant ("100", "T#3S", "K100") or address ("D100", "MW10", "I0.0")
  dataType?: string;
}

export interface LadderElement {
  id: string;
  kind: ElementKind;
  address?: string;
  tag?: string;
  comment?: string;
  instanceName?: string;
  operands?: Record<string, string>; // e.g., { PT: '3000', IN: 'I0.0' } or { SRC: 'K100', DST: 'D100' }
  displaySymbol?: string; // vendor-specific label override (e.g. XIC, XIO, OTE, MOVE, TMR)
  dataType?: string;
  isBranch?: boolean;
  /** Parallel branches (OR paths). Each branch is a series array of LadderElements. */
  branches?: LadderElement[][];
  faulty?: boolean; // Optional visual marker used after answer reveal in debugging questions
}

export interface LadderNetwork {
  id: string;
  number: number;
  title: string;
  comment?: string;
  elements: LadderElement[];
  /** Optional parallel output elements connected at the right rail */
  parallelOutputs?: LadderElement[];
}

export interface LadderProgram {
  id: string;
  title: string;
  vendor: VendorId;
  plcFamily: string;
  software: string;
  modelNote: string;
  networks: LadderNetwork[];
  symbolTable?: Array<{
    address: string;
    tag: string;
    dataType: string;
    description: string;
  }>;
}

export interface TimerState {
  IN: boolean;
  PT: number; // ms
  ET: number; // ms
  Q: boolean;
  running: boolean;
  lastIn: boolean;
}

export interface CounterState {
  CU: boolean;
  CD: boolean;
  R: boolean;
  LD: boolean;
  PV: number;
  CV: number;
  Q: boolean;
  QU: boolean;
  QD: boolean;
  lastCu: boolean;
  lastCd: boolean;
}

export interface PlcMemoryState {
  bits: Record<string, boolean>; // I0.0, Q0.0, M0.0, etc.
  words: Record<string, number>; // D100, MW10, IW64, QW64, etc.
  timers: Record<string, TimerState>;
  counters: Record<string, CounterState>;
  edgePrev: Record<string, boolean>;
  flags: {
    divByZero: boolean;
    overflow: boolean;
    firstScan: boolean;
    faultMessage: string | null;
  };
  scanCount: number;
  simTimeMs: number;
}

export interface ElementEvalResult {
  id: string;
  powerIn: boolean;
  powerOut: boolean;
  executed: boolean;
  summary?: string;
  beforeValue?: string;
  afterValue?: string;
}

export interface NetworkEvalResult {
  networkId: string;
  energized: boolean;
  elements: Record<string, ElementEvalResult>;
  outputEnergized: boolean;
  note?: string;
}

export interface ScanResult {
  nextState: PlcMemoryState;
  networkResults: NetworkEvalResult[];
  elementResults: Record<string, ElementEvalResult>;
}

export interface SchematicSpec {
  id: string;
  title: string;
  kind:
    | 'dol_motor'
    | 'fwd_rev'
    | 'star_delta'
    | 'pnp_npn'
    | 'seal_in_relay'
    | 'sensor_analog_4_20'
    | 'basic_circuit'
    | 'plc_io_wiring';
  caption: string;
  highlights?: string[];
  params?: Record<string, string | number | boolean>;
}

export interface TimingSignal {
  name: string;
  label: string;
  kind: 'digital' | 'analog';
  color: string;
  values: number[]; // digital 0/1 or analog values
  maxVal?: number;
  unit?: string;
}

export interface TimingSpec {
  id: string;
  title: string;
  timeLabels: string[];
  signals: TimingSignal[];
  caption?: string;
  highlightIndex?: number;
}

export type QuestionFormat =
  | 'pilihan_ganda'
  | 'pilih_banyak'
  | 'prediksi_output'
  | 'hitung_register'
  | 'identifikasi_instruksi'
  | 'lacak_eksekusi'
  | 'cari_bug'
  | 'urutkan_jaringan'
  | 'interpretasi_timing'
  | 'diagnosis_mesin'
  | 'studi_kasus';

export interface QuestionOption {
  id: string;
  text: string;
  codeHint?: string;
}

export interface PlcQuestion {
  id: string;
  worldId: number;
  lessonId: string;
  instructionRef?: string;
  vendor: VendorId;
  format: QuestionFormat;
  difficulty: Difficulty;
  prompt: string;
  contextNote?: string;
  initialConditions?: Array<{ label: string; value: string }>;
  ladder?: LadderProgram;
  ladderStateSnapshot?: PlcMemoryState;
  schematic?: SchematicSpec;
  timing?: TimingSpec;
  options: QuestionOption[];
  correctIds: string[]; // 1 for single choice, >1 for multi-select, exact order for urutkan_jaringan
  explanation: string;
  misconceptionByOption?: Record<string, string>;
  hint?: string;
  xpValue: number;
  sourceRef?: string;
}

export interface LessonConcept {
  heading: string;
  body: string;
  keyPoints: string[];
  safetyNote?: string;
  ladder?: LadderProgram;
  ladderSnapshot?: PlcMemoryState;
  schematic?: SchematicSpec;
  timing?: TimingSpec;
  workedExample?: {
    title: string;
    before: Array<{ addr: string; value: string }>;
    action: string;
    after: Array<{ addr: string; value: string }>;
  };
}

export interface LessonDef {
  id: string;
  worldId: number;
  order: number;
  title: string;
  subtitle: string;
  durationMin: number;
  kind: 'materi' | 'latihan' | 'kasus' | 'checkpoint';
  vendor: VendorId;
  instructionFocus?: string[];
  concepts: LessonConcept[];
  questionIds: string[];
}

export interface WorldDef {
  id: number;
  code: string;
  title: string;
  shortTitle: string;
  description: string;
  accentColor: string;
  accentShadow: string;
  vendorFocus: VendorId;
  objectives: string[];
  lessons: LessonDef[];
}

export interface InstructionVendorVariant {
  vendor: VendorId;
  syntax: string;
  example: string;
  note: string;
}

export interface InstructionDef {
  id: string;
  name: string;
  category: InstructionCategory;
  difficulty: Difficulty;
  primaryVendor: VendorId;
  supportedFamilies: string;
  purpose: string;
  syntax: string;
  inputOperands: Array<{ name: string; type: string; desc: string }>;
  outputOperands: Array<{ name: string; type: string; desc: string }>;
  executionCondition: string;
  executionBehavior: string;
  timingOrReset?: string;
  retentiveNote?: string;
  commonMistakes: string[];
  applications: string[];
  vendorVariants: InstructionVendorVariant[];
  exampleProgram: LadderProgram;
  workedBeforeAfter: {
    before: string;
    after: string;
  };
}

export interface SimulationInputDef {
  address: string;
  label: string;
  type: 'toggle' | 'momentary' | 'estop' | 'analog';
  defaultValue?: boolean | number;
  min?: number;
  max?: number;
  unit?: string;
  description?: string;
}

export interface SimulationOutputDef {
  address: string;
  label: string;
  kind: 'lamp' | 'motor' | 'valve' | 'conveyor' | 'alarm' | 'register' | 'heater';
  unit?: string;
}

export interface SimulationScenario {
  id: string;
  title: string;
  category: 'Dasar' | 'Timer & Counter' | 'Data & Matematika' | 'Otomasi Industri' | 'Analog & Proses';
  difficulty: Difficulty;
  vendor: VendorId;
  description: string;
  learningGoal: string;
  processType:
    | 'motor_dol'
    | 'motor_fwd_rev'
    | 'conveyor_delay'
    | 'motor_tof'
    | 'counter_box'
    | 'recipe_mov'
    | 'batch_math'
    | 'conveyor_seq'
    | 'star_delta'
    | 'pump_alt'
    | 'tank_fill'
    | 'bottle_sort'
    | 'analog_temp';
  program: LadderProgram;
  inputs: SimulationInputDef[];
  outputs: SimulationOutputDef[];
  initialBits?: Record<string, boolean>;
  initialWords?: Record<string, number>;
  initialTimers?: Record<string, { PT: number; ET?: number; Q?: boolean }>;
  initialCounters?: Record<string, { PV: number; CV?: number; Q?: boolean }>;
  watchWords?: Array<{ addr: string; label: string; unit?: string }>;
  watchBits?: Array<{ addr: string; label: string }>;
  guidedSteps: string[];
  safetyDisclaimer?: string;
}

export interface CaseStudyDef {
  id: string;
  code: string;
  title: string;
  industry: string;
  difficulty: Difficulty;
  vendor: VendorId;
  durationMin: number;
  processDescription: string;
  requirements: string[];
  ioList: Array<{ address: string; tag: string; dir: 'DI' | 'DO' | 'AI' | 'AO'; device: string; notes: string }>;
  initialConditions: Array<{ label: string; value: string }>;
  expectedSequence: string[];
  faultScenario: string;
  program: LadderProgram;
  schematic?: SchematicSpec;
  timing?: TimingSpec;
  questionIds: string[];
  rootCauseSummary: string;
}

export interface GlossaryTerm {
  term: string;
  category: string;
  definition: string;
  englishRef: string;
  example?: string;
}

export interface MasteryRecord {
  key: string; // instruction id or concept key
  attempts: number;
  firstAttemptCorrect: number;
  totalCorrect: number;
  streak: number;
  easeFactor: number;
  intervalDays: number;
  nextReviewAt: number; // timestamp ms
  lastPracticedAt: number;
}

export interface XpTransaction {
  id: string;
  reason: string;
  amount: number;
  timestamp: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  target: string;
  xpBonus: number;
}

export interface LearnerProgress {
  onboarded: boolean;
  placementLevel: 'zero' | 'basic' | 'intermediate';
  completedLessonIds: string[];
  unlockedWorldIds: number[];
  xp: number;
  gems: number;
  hearts: number;
  maxHearts: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  todayXp: number;
  dailyGoalXp: number;
  questionHistory: Record<
    string,
    {
      attempts: number;
      firstAttemptCorrect: boolean;
      solved: boolean;
      lastAttemptAt: number;
      awardedXp: number;
    }
  >;
  mastery: Record<string, MasteryRecord>;
  achievementsUnlocked: string[];
  xpLog: XpTransaction[];
  completedCaseIds: string[];
  triedSimulationIds: string[];
  selectedVendor: VendorId;
  preferredSound: boolean;
}
