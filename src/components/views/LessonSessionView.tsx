import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Heart,
  Infinity as InfinityIcon,
  Lightbulb,
  X,
} from 'lucide-react';
import { LESSONS_BY_ID } from '../../data/curriculum';
import { ALL_QUESTIONS, QUESTIONS_BY_ID } from '../../data/questions';
import { SYMBOL_QUESTIONS } from '../../data/symbolQuestions';
import { usePlcStore } from '../../store/usePlcStore';
import { getDueReviewKeys } from '../../engine/progression';
import { playSoftOops, playSuccessPop, playSwitchClick, playTap, playTrumpet } from '../../engine/soundEngine';
import { BitBotMascot } from '../mascot/BitBotMascot';
import { MascotFeedbackOverlay } from '../mascot/MascotFeedbackOverlay';
import { ConfettiBurst } from '../ui/ConfettiBurst';
import { LadderDiagram } from '../diagrams/LadderDiagram';
import { ElectricalSchematic } from '../diagrams/ElectricalSchematic';
import { TimingDiagram } from '../diagrams/TimingDiagram';
import { createEmptyState, runScanCycle } from '../../engine/plcEngine';
import type { QuestionOption } from '../../types/plc';

function shuffleDeterministic(options: QuestionOption[], seed: string): QuestionOption[] {
  const arr = [...options];
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  for (let i = arr.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    const j = Math.abs(h) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function LessonSessionView() {
  const activeLessonId = usePlcStore((s) => s.activeLessonId);
  const reviewModeActive = usePlcStore((s) => s.reviewModeActive);
  const progress = usePlcStore((s) => s.progress);
  const mascotLoadout = usePlcStore((s) => s.mascotLoadout);
  const exitLesson = usePlcStore((s) => s.exitLesson);
  const recordQuestionAnswer = usePlcStore((s) => s.recordQuestionAnswer);
  const completeLesson = usePlcStore((s) => s.completeLesson);

  const lesson = activeLessonId ? LESSONS_BY_ID[activeLessonId] : null;

  // Build question sequence (lesson questions OR quick practice mixing symbol-code questions!)
  const questions = useMemo(() => {
    if (reviewModeActive) {
      const due = getDueReviewKeys(progress.mastery);
      const matching = ALL_QUESTIONS.filter((q) => q.instructionRef && due.includes(q.instructionRef));
      const symbolPick = [...SYMBOL_QUESTIONS].sort((a, b) => a.id.localeCompare(b.id)).slice(0, 6);
      const pool = matching.length >= 3 ? [...matching.slice(0, 3), ...symbolPick] : symbolPick;
      return pool.slice(0, 6);
    }
    if (!lesson) return [];
    return lesson.questionIds.map((id) => QUESTIONS_BY_ID[id]).filter(Boolean);
  }, [lesson, reviewModeActive, progress.mastery]);

  const conceptCount = lesson ? lesson.concepts.length : 0;
  const totalSteps = conceptCount + questions.length;

  const [stepIdx, setStepIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);

  if (!reviewModeActive && !lesson) {
    return null;
  }

  const isConceptStep = stepIdx < conceptCount;
  const currentConcept = isConceptStep && lesson ? lesson.concepts[stepIdx] : null;
  const currentQuestion = !isConceptStep ? questions[stepIdx - conceptCount] : null;
  const progressPct = totalSteps > 0 ? Math.round(((stepIdx + (checked ? 1 : 0)) / totalSteps) * 100) : 100;

  // Pre-evaluate Ladder Diagram snapshot if provided so power rail shows clean static state
  const conceptScan = useMemo(() => {
    if (!currentConcept?.ladder) return undefined;
    const st = currentConcept.ladderSnapshot ?? createEmptyState();
    return runScanCycle(currentConcept.ladder, st);
  }, [currentConcept]);

  const questionScan = useMemo(() => {
    if (!currentQuestion?.ladder) return undefined;
    if (currentQuestion.ladderStateSnapshot) {
      return runScanCycle(currentQuestion.ladder, currentQuestion.ladderStateSnapshot);
    }
    return undefined;
  }, [currentQuestion]);

  const handleCheckAnswer = () => {
    if (!currentQuestion || !selectedOption) return;
    const ok = currentQuestion.correctIds.includes(selectedOption);
    const res = recordQuestionAnswer(currentQuestion.id, ok);
    setIsCorrect(ok);
    setChecked(true);
    setEarnedXp(res.awardedXp);
    if (ok) {
      playSuccessPop();
      setSessionCorrect((c) => c + 1);
      setSessionXp((x) => x + res.awardedXp);
    } else {
      playSoftOops();
    }
  };

  const handleNext = () => {
    setSelectedOption(null);
    setChecked(false);
    setIsCorrect(false);
    setShowHint(false);
    setEarnedXp(0);
    if (stepIdx + 1 >= totalSteps) {
      playTrumpet();
      if (lesson) {
        completeLesson(lesson.id, 20);
        setSessionXp((x) => x + 20);
      }
      setFinished(true);
    } else {
      playTap();
      setStepIdx((i) => i + 1);
    }
  };

  if (finished) {
    const accuracy =
      questions.length > 0 ? Math.round((sessionCorrect / questions.length) * 100) : 100;
    return (
      <div className="min-h-screen bg-[#F7F9FB] flex items-center justify-center p-5 stage-enter">
        <div className="relative w-full max-w-[540px] card-duo p-8 text-center space-y-6 overflow-hidden modal-spring-in">
          <ConfettiBurst active />
          <div className="flex justify-center">
            <BitBotMascot loadout={mascotLoadout} size={136} waving happy floating interactive onTap={playTrumpet} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-[#4B4B4B]">
              {reviewModeActive ? 'Ulasan Selesai!' : 'Pelajaran Selesai!'}
            </h1>
            <p className="text-sm text-[#777777] mt-1">
              {lesson ? lesson.title : 'Latihan penguatan berbasis spaced repetition'}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A]">
              <p className="text-xs font-bold text-[#B45309] uppercase">XP Diperoleh</p>
              <p className="text-2xl font-black text-[#D97706] tabular-nums">+{sessionXp}</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0]">
              <p className="text-xs font-bold text-[#15803D] uppercase">Akurasi Sesi</p>
              <p className="text-2xl font-black text-[#58CC02] tabular-nums">{accuracy}%</p>
            </div>
          </div>
          <button
            type="button"
            onClick={exitLesson}
            className="btn-duo btn-duo-green w-full h-12 text-sm"
          >
            Kembali ke Jalur Belajar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Top Progress Bar */}
      <div className="max-w-[920px] w-full mx-auto px-4 md:px-6 pt-5 pb-2 flex items-center gap-4">
        <button
          type="button"
          onClick={exitLesson}
          aria-label="Keluar dari sesi pelajaran"
          className="p-2 rounded-xl text-[#777777] hover:bg-[#F1F5F9] cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>
        <div className="flex-1 h-4 bg-[#E5E5E5] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#58CC02] transition-all duration-300 rounded-full progress-shimmer"
            style={{ width: `${Math.max(6, progressPct)}%` }}
          />
        </div>
        <div className="flex items-center gap-1 text-sm font-black text-[#FF4B4B] shrink-0" title="Nyawa tak terbatas">
          <Heart className="w-5 h-5 fill-[#FF4B4B]/20" />
          <InfinityIcon className="w-5 h-5 stroke-[2.5]" />
        </div>
      </div>

      {/* Main Content Stage */}
      <div className="flex-1 max-w-[920px] w-full mx-auto px-4 md:px-6 py-3 pb-28 space-y-4">

        {/* CONCEPT STEP */}
        {isConceptStep && currentConcept && (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6] mb-1">
                Konsep Inti · {lesson?.title}
              </p>
              <h1 className="text-2xl md:text-3xl font-black text-[#4B4B4B]">
                {currentConcept.heading}
              </h1>
              <p className="text-base text-[#4B4B4B] leading-relaxed mt-2 max-w-[70ch]">
                {currentConcept.body}
              </p>
            </div>

            {currentConcept.ladder && (
              <LadderDiagram
                program={currentConcept.ladder}
                state={conceptScan?.nextState}
                scanResult={conceptScan}
              />
            )}
            {currentConcept.schematic && <ElectricalSchematic spec={currentConcept.schematic} />}
            {currentConcept.timing && <TimingDiagram spec={currentConcept.timing} />}

            {currentConcept.workedExample && (
              <div className="card-duo p-5 bg-[#F8FAFC] space-y-3">
                <h2 className="text-sm font-extrabold text-[#100F3E]">
                  {currentConcept.workedExample.title}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-white border border-[#E5E5E5]">
                    <p className="font-extrabold text-[#777777] mb-1">Sebelum</p>
                    {currentConcept.workedExample.before.map((r) => (
                      <div key={r.addr} className="font-mono font-bold text-[#4B4B4B]">
                        {r.addr} = {r.value}
                      </div>
                    ))}
                  </div>
                  <div className="p-3 rounded-xl bg-[#E0F2FE] border border-[#BAE6FD] flex items-center justify-center font-bold text-[#0369A1] text-center">
                    {currentConcept.workedExample.action}
                  </div>
                  <div className="p-3 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0]">
                    <p className="font-extrabold text-[#15803D] mb-1">Sesudah</p>
                    {currentConcept.workedExample.after.map((r) => (
                      <div key={r.addr} className="font-mono font-bold text-[#166534]">
                        {r.addr} = {r.value}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="card-duo p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#777777] mb-2">
                Poin Kunci
              </p>
              <ul className="space-y-2 text-sm text-[#4B4B4B]">
                {currentConcept.keyPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#58CC02] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {currentConcept.safetyNote && (
              <div className="flex items-start gap-3 p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
                <span>{currentConcept.safetyNote}</span>
              </div>
            )}
          </div>
        )}

        {/* QUESTION STEP */}
        {!isConceptStep && currentQuestion && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#777777]">
              <span>
                Pertanyaan {stepIdx - conceptCount + 1} dari {questions.length} ·{' '}
                <span className="text-[#1CB0F6]">{currentQuestion.difficulty}</span>
                {currentQuestion.instructionRef && (
                  <>
                    {' · '}
                    <span className="font-mono text-[#4B4B4B]">{currentQuestion.instructionRef}</span>
                  </>
                )}
              </span>
              {!checked && currentQuestion.hint && (
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1 text-[#FF9600] hover:underline cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  Petunjuk
                </button>
              )}
            </div>

            <h1 className="text-xl md:text-2xl font-black text-[#4B4B4B] leading-snug">
              {currentQuestion.prompt}
            </h1>

            {showHint && currentQuestion.hint && (
              <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
                {currentQuestion.hint}
              </div>
            )}

            {/* Explicit Initial Conditions Table */}
            {currentQuestion.initialConditions && currentQuestion.initialConditions.length > 0 && (
              <div className="flex flex-wrap gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5E5E5] text-xs">
                <span className="font-extrabold text-[#777777] uppercase tracking-wider self-center mr-1">
                  Kondisi Awal:
                </span>
                {currentQuestion.initialConditions.map((ic) => (
                  <span key={ic.label} className="font-mono font-bold text-[#100F3E]">
                    {ic.label}: <span className="text-[#0284C7]">{ic.value}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Visual Engineering Artifact */}
            {currentQuestion.ladder && (
              <LadderDiagram
                program={currentQuestion.ladder}
                state={currentQuestion.ladderStateSnapshot}
                scanResult={questionScan}
                compact
              />
            )}
            {currentQuestion.schematic && <ElectricalSchematic spec={currentQuestion.schematic} />}
            {currentQuestion.timing && <TimingDiagram spec={currentQuestion.timing} />}

            {/* Answer Choices (with crisp PLC code-symbol chips when codeHint exists) */}
            <div className={`grid gap-2.5 pt-1 ${currentQuestion.options.some((o) => o.codeHint) ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
              {shuffleDeterministic(currentQuestion.options, currentQuestion.id).map((opt, idx) => {
                const selected = selectedOption === opt.id;
                const isAnswer = currentQuestion.correctIds.includes(opt.id);
                let style = 'border-[#E5E5E5] bg-white hover:bg-[#F7F9FB] text-[#4B4B4B]';
                let anim = 'card-pop-in';
                if (checked) {
                  if (isAnswer) {
                    style = 'border-[#58CC02] bg-[#58CC02]/12 text-[#166534]';
                    anim = 'correct-burst';
                  } else if (selected && !isAnswer) {
                    style = 'border-[#FF4B4B] bg-[#FF4B4B]/12 text-[#991B1B]';
                    anim = 'wrong-shake';
                  } else {
                    style = 'border-[#E5E5E5] bg-white opacity-60 text-[#777777]';
                    anim = '';
                  }
                } else if (selected) {
                  style = 'border-[#1CB0F6] bg-[#1CB0F6]/10 text-[#0369A1] shadow-[0_3px_0_#1CB0F6]';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={checked}
                    onClick={() => {
                      playSwitchClick(true);
                      setSelectedOption(opt.id);
                    }}
                    style={{ animationDelay: `${idx * 40}ms` }}
                    className={`relative w-full text-left p-3.5 rounded-2xl border-2 flex items-center gap-3.5 card-interactive cursor-pointer disabled:cursor-default ${anim} ${style}`}
                  >
                    {checked && isAnswer && selected && <ConfettiBurst active />}
                    <span className="w-8 h-8 rounded-lg border-2 border-current/25 flex items-center justify-center font-mono text-xs font-extrabold shrink-0">
                      {idx + 1}
                    </span>
                    {opt.codeHint ? (
                      <div className="min-w-0 flex flex-col gap-0.5">
                        <code className="inline-block font-mono text-sm md:text-[15px] font-black tracking-tight px-2 py-0.5 rounded-lg bg-[#100F3E] text-[#7DD3FC] w-fit">
                          {opt.codeHint}
                        </code>
                        {opt.text !== opt.codeHint && (
                          <span className="text-xs font-bold opacity-80 truncate">{opt.text}</span>
                        )}
                      </div>
                    ) : (
                      <span className="text-sm md:text-base font-bold leading-snug">{opt.text}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Frameless BitBot Mascot Speech Feedback (zero emdash!) */}
      <MascotFeedbackOverlay
        visible={Boolean(checked && currentQuestion)}
        isCorrect={isCorrect}
        headline={isCorrect ? 'Mantap, jawabanmu tepat!' : 'Belum tepat, ayo cek logikanya:'}
        body={
          currentQuestion
            ? `${
                !isCorrect && selectedOption && currentQuestion.misconceptionByOption?.[selectedOption]
                  ? `${currentQuestion.misconceptionByOption[selectedOption]} `
                  : ''
              }${currentQuestion.explanation}`
            : ''
        }
        xpBonus={earnedXp}
        loadout={mascotLoadout}
      />

      {/* Sleek Neutral Action Dock */}
      <footer className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 border-t-2 border-[#E5E5E5]">
        <div className="max-w-[920px] mx-auto px-4 md:px-6 py-3.5 flex items-center justify-between gap-4">
          <p className="text-xs font-bold text-[#777777]">
            {isConceptStep
              ? 'Pahami diagram di atas, lalu lanjut ke latihan.'
              : checked
                ? isCorrect
                  ? 'Siap lanjut ke tantangan berikutnya?'
                  : 'Pahami penjelasan BitBot lalu lanjutkan.'
                : 'Pilih jawaban yang paling tepat berdasarkan logika Ladder.'}
          </p>

          <div className="shrink-0">
            {isConceptStep ? (
              <button type="button" onClick={handleNext} className="btn-duo btn-duo-green h-11 px-8 text-sm">
                Lanjut
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : !checked ? (
              <button
                type="button"
                disabled={!selectedOption}
                onClick={handleCheckAnswer}
                className="btn-duo btn-duo-green h-11 px-8 text-sm"
              >
                Periksa
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className={`btn-duo h-11 px-8 text-sm ${
                  isCorrect ? 'btn-duo-green' : 'btn-duo-red'
                }`}
              >
                Lanjutkan
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
