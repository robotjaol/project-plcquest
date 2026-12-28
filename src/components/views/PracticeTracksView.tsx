import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Cpu,
  Flame,
  Heart,
  Infinity as InfinityIcon,
  Lightbulb,
  Play,
  Radio,
  Wrench,
  X,
  Briefcase,
} from 'lucide-react';
import {
  PRACTICE_STAGES_PER_TRACK,
  PRACTICE_TIERS,
  PRACTICE_TRACKS,
  QUESTIONS_PER_STAGE,
  QUESTIONS_PER_TRACK,
  TRACKS_BY_ID,
  generateTrackStageQuestions,
  getTierForStage,
} from '../../data/practiceTracks';
import { CASE_STUDIES } from '../../data/caseStudies';
import type { PracticeTrackId } from '../../types/practice';
import { usePlcStore } from '../../store/usePlcStore';
import { playSoftOops, playSuccessPop, playSwitchClick, playTap, playTrumpet } from '../../engine/soundEngine';
import { BitBotMascot } from '../mascot/BitBotMascot';
import { MascotFeedbackOverlay } from '../mascot/MascotFeedbackOverlay';
import { ConfettiBurst } from '../ui/ConfettiBurst';
import { PracticeQuestionVisual } from '../diagrams/PracticeQuestionVisual';
import { CaseStudiesView } from './CaseStudiesView';

function TrackIcon({ name, className }: { name: 'radio' | 'wrench' | 'cpu' | 'compass'; className?: string }) {
  if (name === 'radio') return <Radio className={className} />;
  if (name === 'wrench') return <Wrench className={className} />;
  if (name === 'cpu') return <Cpu className={className} />;
  return <Compass className={className} />;
}

export function PracticeTracksView() {
  const progressMap = usePlcStore((s) => s.practiceTrackProgress);
  const completedCaseIds = usePlcStore((s) => s.progress.completedCaseIds);
  const mascotLoadout = usePlcStore((s) => s.mascotLoadout);
  const recordPracticeStageComplete = usePlcStore((s) => s.recordPracticeStageComplete);

  const [showCases, setShowCases] = useState(false);
  const [selectedTrackId, setSelectedTrackId] = useState<PracticeTrackId | null>(null);
  const [selectedTierIdx, setSelectedTierIdx] = useState(0);
  const [jumpInput, setJumpInput] = useState('');
  const [activeStage, setActiveStage] = useState<number | null>(null);

  // Active quiz state
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [finished, setFinished] = useState(false);

  const activeTrack = selectedTrackId ? TRACKS_BY_ID[selectedTrackId] : null;
  const activeTier = PRACTICE_TIERS[selectedTierIdx];

  const stageQuestions = useMemo(() => {
    if (!selectedTrackId || !activeStage) return [];
    return generateTrackStageQuestions(selectedTrackId, activeStage);
  }, [selectedTrackId, activeStage]);

  const startStage = (stageNum: number) => {
    const clamped = Math.max(1, Math.min(PRACTICE_STAGES_PER_TRACK, stageNum));
    playSwitchClick(true);
    setActiveStage(clamped);
    setQIdx(0);
    setSelectedOpt(null);
    setChecked(false);
    setIsCorrect(false);
    setShowHint(false);
    setCorrectCount(0);
    setCombo(0);
    setFinished(false);
  };

  const exitStage = () => {
    playSwitchClick(false);
    setActiveStage(null);
    setFinished(false);
  };

  const handleCheck = () => {
    const q = stageQuestions[qIdx];
    if (!q || !selectedOpt) return;
    const ok = q.correctIds.includes(selectedOpt);
    setIsCorrect(ok);
    setChecked(true);
    if (ok) {
      playSuccessPop();
      setCorrectCount((c) => c + 1);
      setCombo((c) => c + 1);
      setBurstKey((k) => k + 1);
    } else {
      playSoftOops();
      setCombo(0);
    }
  };

  const handleNext = () => {
    if (!selectedTrackId || !activeStage) return;
    if (qIdx + 1 >= stageQuestions.length) {
      playTrumpet();
      recordPracticeStageComplete(selectedTrackId, activeStage, correctCount, stageQuestions.length);
      setFinished(true);
      setBurstKey((k) => k + 1);
      return;
    }
    playTap();
    setQIdx((i) => i + 1);
    setSelectedOpt(null);
    setChecked(false);
    setIsCorrect(false);
    setShowHint(false);
  };

  // ---------------------- EMBEDDED INDUSTRIAL CASE STUDIES ----------------------
  if (showCases) {
    return (
      <div className="stage-enter">
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 pt-6">
          <button
            type="button"
            onClick={() => {
              playSwitchClick(false);
              setShowCases(false);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#777777] hover:text-[#100F3E] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Semua Kategori Latihan
          </button>
        </div>
        <CaseStudiesView />
      </div>
    );
  }

  // ---------------------- STAGE COMPLETION VIEW ----------------------
  if (activeTrack && activeStage && finished) {
    const acc = Math.round((correctCount / stageQuestions.length) * 100);
    const hasNext = activeStage < PRACTICE_STAGES_PER_TRACK;
    return (
      <div className="max-w-[560px] mx-auto px-4 py-12 stage-enter">
        <div className="relative card-duo p-8 text-center space-y-6 overflow-hidden">
          <ConfettiBurst key={burstKey} active />
          <div className="flex justify-center">
            <BitBotMascot loadout={mascotLoadout} size={128} waving happy floating interactive onTap={playTrumpet} />
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#58CC02]">
              {activeTrack.shortTitle} · Stage {activeStage}
            </p>
            <h1 className="text-3xl font-black text-[#4B4B4B] mt-1">Stage Tuntas!</h1>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0]">
              <p className="text-[11px] font-extrabold text-[#15803D] uppercase">Benar</p>
              <p className="text-2xl font-black text-[#58CC02] tabular-nums number-pop">
                {correctCount}/{stageQuestions.length}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
              <p className="text-[11px] font-extrabold text-[#0369A1] uppercase">Akurasi</p>
              <p className="text-2xl font-black text-[#1CB0F6] tabular-nums number-pop">
                {acc}%
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button type="button" onClick={exitStage} className="btn-duo btn-duo-neutral h-11 flex-1 text-sm">
              Pilih Stage Lain
            </button>
            {hasNext && (
              <button
                type="button"
                onClick={() => startStage(activeStage + 1)}
                className="btn-duo btn-duo-green h-11 flex-1 text-sm"
              >
                Stage {activeStage + 1}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------------------- ACTIVE 20-QUESTION STAGE RUNNER ----------------------
  if (activeTrack && activeStage && stageQuestions.length > 0) {
    const q = stageQuestions[qIdx];
    const tierInfo = getTierForStage(activeStage);
    const pct = Math.round(((qIdx + (checked ? 1 : 0)) / stageQuestions.length) * 100);

    return (
      <div className="min-h-[calc(100vh-4rem)] bg-white flex flex-col">
        {/* Clean Minimal Progress Header */}
        <div className="max-w-[900px] w-full mx-auto px-4 md:px-6 pt-5 pb-2 flex items-center gap-3">
          <button
            type="button"
            onClick={exitStage}
            aria-label="Kembali ke daftar stage"
            className="p-2 rounded-xl text-[#777777] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex-1 h-3.5 bg-[#E5E5E5] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300 progress-shimmer"
              style={{ width: `${Math.max(5, pct)}%`, backgroundColor: activeTrack.accentColor }}
            />
          </div>
          {combo >= 2 && (
            <span
              key={`combo-${combo}`}
              className="inline-flex items-center gap-1 text-xs font-black text-[#FF9600] number-pop shrink-0"
            >
              <Flame className="w-4 h-4 fill-[#FF9600]/25" />
              {combo}×
            </span>
          )}
          <span className="flex items-center gap-1 text-xs font-black text-[#FF4B4B] shrink-0" title="Nyawa tak terbatas">
            <Heart className="w-4 h-4 fill-[#FF4B4B]/20" />
            <InfinityIcon className="w-4 h-4 stroke-[2.5]" />
          </span>
        </div>

        {/* Question Card */}
        <div key={q.id} className="flex-1 max-w-[900px] w-full mx-auto px-4 md:px-6 py-4 pb-36 space-y-4 stage-enter">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#777777]">
            <span>
              <strong style={{ color: activeTrack.accentColor }}>{activeTrack.shortTitle}</strong> · Stage {activeStage} ({tierInfo.label}) · Soal {qIdx + 1}/{stageQuestions.length}
            </span>
            {!checked && q.hint && (
              <button
                type="button"
                onClick={() => {
                  playSwitchClick(!showHint);
                  setShowHint((h) => !h);
                }}
                className="inline-flex items-center gap-1 text-[#FF9600] hover:underline cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Petunjuk
              </button>
            )}
          </div>

          <h1 className="text-xl md:text-2xl font-black text-[#4B4B4B] leading-snug">
            {q.prompt}
          </h1>

          {/* Unique, interactive 2D SVG engineering design for EVERY single question */}
          <PracticeQuestionVisual
            trackId={activeTrack.id}
            questionId={q.id}
            prompt={q.prompt}
            stageNumber={activeStage}
            questionNumber={qIdx + 1}
          />

          {showHint && q.hint && (
            <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs font-bold text-[#92400E] card-pop-in">
              {q.hint}
            </div>
          )}

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {q.options.map((opt, i) => {
              const selected = selectedOpt === opt.id;
              const isAnswer = q.correctIds.includes(opt.id);
              let style = 'border-[#E5E5E5] bg-white hover:bg-[#F7F9FB] text-[#4B4B4B]';
              let anim = '';
              if (checked) {
                if (isAnswer) {
                  style = 'border-[#58CC02] bg-[#58CC02]/12 text-[#166534]';
                  anim = 'correct-burst';
                } else if (selected) {
                  style = 'border-[#FF4B4B] bg-[#FF4B4B]/12 text-[#991B1B]';
                  anim = 'wrong-shake';
                } else {
                  style = 'border-[#E5E5E5] bg-white opacity-55 text-[#777777]';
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
                    setSelectedOpt(opt.id);
                  }}
                  style={{ animationDelay: `${i * 45}ms` }}
                  className={`relative w-full text-left p-4 rounded-2xl border-2 flex items-start gap-3 card-interactive cursor-pointer disabled:cursor-default ${
                    checked ? anim : 'card-pop-in'
                  } ${style}`}
                >
                  {checked && isAnswer && selected && <ConfettiBurst key={burstKey} active />}
                  <span className="w-7 h-7 rounded-lg border-2 border-current/25 flex items-center justify-center font-mono text-xs font-extrabold shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex flex-col gap-1">
                    {opt.codeHint && opt.codeHint.trim().toLowerCase() !== opt.text.trim().toLowerCase() && (
                      <code className="inline-block font-mono text-xs font-black px-2 py-0.5 rounded-md bg-[#100F3E] text-[#7DD3FC] w-fit">
                        {opt.codeHint}
                      </code>
                    )}
                    <span className="text-sm font-bold leading-snug">{opt.text}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Frameless BitBot Mascot Speech Feedback (zero emdash!) */}
        <MascotFeedbackOverlay
          visible={checked}
          isCorrect={isCorrect}
          headline={isCorrect ? 'Mantap, jawabanmu tepat!' : 'Belum tepat, ayo cek penjelasannya:'}
          body={q.explanation}
          loadout={mascotLoadout}
        />

        {/* Sleek Neutral Action Dock */}
        <footer className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 border-t-2 border-[#E5E5E5]">
          <div className="max-w-[900px] mx-auto px-4 md:px-6 py-3.5 flex items-center justify-between gap-4">
            <p className="text-xs font-bold text-[#777777]">
              {checked
                ? isCorrect
                  ? 'Bagus! Lanjut ke soal berikutnya.'
                  : 'Simak tips BitBot lalu lanjutkan.'
                : 'Pilih satu jawaban terbaik lalu tekan Periksa.'}
            </p>
            <div className="shrink-0">
              {!checked ? (
                <button
                  type="button"
                  disabled={!selectedOpt}
                  onClick={handleCheck}
                  className="btn-duo btn-duo-green h-11 px-7 text-sm"
                >
                  Periksa
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className={`btn-duo h-11 px-7 text-sm ${
                    isCorrect ? 'btn-duo-green' : 'btn-duo-red'
                  }`}
                >
                  {qIdx + 1 >= stageQuestions.length ? 'Lihat Hasil' : 'Lanjut'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // ---------------------- STAGE PICKER FOR SELECTED TRACK ----------------------
  if (activeTrack) {
    const trackMap = progressMap[activeTrack.id] ?? {};
    const doneStages = Object.values(trackMap).filter((r) => r.completed).length;
    const tierStages: number[] = [];
    for (let s = activeTier.startStage; s <= activeTier.endStage; s++) {
      tierStages.push(s);
    }

    const handleJumpSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const num = parseInt(jumpInput, 10);
      if (Number.isFinite(num) && num >= 1 && num <= PRACTICE_STAGES_PER_TRACK) {
        setJumpInput('');
        startStage(num);
      }
    };

    return (
      <main className="max-w-[1040px] mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6 stage-enter">
        <button
          type="button"
          onClick={() => {
            playSwitchClick(false);
            setSelectedTrackId(null);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#777777] hover:text-[#100F3E] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Semua Kategori
        </button>

        {/* Clean Header */}
        <section
          className="rounded-3xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 card-pop-in"
          style={{
            backgroundColor: activeTrack.accentColor,
            boxShadow: `0 6px 0 ${activeTrack.accentShadow}`,
          }}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider opacity-90">
              <TrackIcon name={activeTrack.iconName} className="w-4 h-4" />
              <span>{QUESTIONS_PER_TRACK.toLocaleString('id-ID')} Soal · {PRACTICE_STAGES_PER_TRACK} Stage</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black">{activeTrack.title}</h1>
            <p className="text-sm opacity-95 max-w-[60ch]">{activeTrack.subtitle}</p>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <p className="text-xs font-bold opacity-85">Stage Selesai</p>
            <p className="text-3xl font-black tabular-nums">
              {doneStages}<span className="text-base opacity-80">/{PRACTICE_STAGES_PER_TRACK}</span>
            </p>
          </div>
        </section>

        {/* Apple-clean Tier Segmented Tabs + Quick Jump */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Pilih tingkat kesulitan">
            {PRACTICE_TIERS.map((tier, idx) => {
              const active = idx === selectedTierIdx;
              return (
                <button
                  key={tier.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    playSwitchClick(true);
                    setSelectedTierIdx(idx);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#100F3E] text-white shadow-sm'
                      : 'bg-[#F1F5F9] text-[#777777] hover:text-[#4B4B4B]'
                  }`}
                >
                  {tier.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleJumpSubmit} className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={PRACTICE_STAGES_PER_TRACK}
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              placeholder={`Lompat 1–${PRACTICE_STAGES_PER_TRACK}`}
              aria-label="Nomor stage tujuan"
              className="w-36 h-9 px-3 rounded-xl border-2 border-[#E5E5E5] text-xs font-bold text-[#4B4B4B] focus:outline-none focus:border-[#1CB0F6]"
            />
            <button type="submit" className="btn-duo btn-duo-blue h-9 px-3.5 text-xs">
              Lompat
            </button>
          </form>
        </section>

        {/* Focused Stage Grid */}
        <section className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {tierStages.map((stageNum, i) => {
            const rec = trackMap[stageNum];
            const done = Boolean(rec?.completed);
            const firstQ = (stageNum - 1) * QUESTIONS_PER_STAGE + 1;
            const lastQ = stageNum * QUESTIONS_PER_STAGE;
            return (
              <button
                key={stageNum}
                type="button"
                onClick={() => startStage(stageNum)}
                style={{ animationDelay: `${i * 35}ms` }}
                className={`card-pop-in card-interactive p-4 rounded-2xl border-2 text-left flex flex-col justify-between gap-3 cursor-pointer ${
                  done
                    ? 'border-[#58CC02] bg-[#F0FDF4]'
                    : 'border-[#E5E5E5] bg-white hover:border-[#1CB0F6]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg font-black text-[#100F3E] tabular-nums">
                    #{stageNum}
                  </span>
                  {done ? (
                    <span className="w-6 h-6 rounded-full bg-[#58CC02] text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  ) : (
                    <Play className="w-4 h-4 text-[#AFAFAF]" />
                  )}
                </div>
                <div>
                  <p className="text-[11px] font-mono font-bold text-[#777777]">
                    Soal {firstQ}–{lastQ}
                  </p>
                  <p className="text-xs font-extrabold mt-0.5" style={{ color: done ? '#15803D' : activeTrack.accentColor }}>
                    {done ? `Terbaik ${rec.bestAccuracy}%` : 'Mulai'}
                  </p>
                </div>
              </button>
            );
          })}
        </section>
      </main>
    );
  }

  // ---------------------- LATIHAN HUB (4 TRACKS + INTEGRATED CASE STUDIES) ----------------------
  const casePct = Math.round((completedCaseIds.length / CASE_STUDIES.length) * 100);

  return (
    <main className="max-w-[1040px] mx-auto px-4 md:px-8 py-8 md:py-10 space-y-8 stage-enter">
      <header className="space-y-1.5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#58CC02]">
          Latihan Spesialis & Studi Kasus Industri
        </p>
        <h1 className="text-2xl md:text-3xl font-black text-[#100F3E]">
          4 Kategori ({(QUESTIONS_PER_TRACK * 4).toLocaleString('id-ID')} Soal) + {CASE_STUDIES.length} Studi Kasus
        </h1>
        <p className="text-sm text-[#777777] max-w-[65ch]">
          Setiap soal dilengkapi ilustrasi interaktif yang berbeda. Pilih bidang keahlian atau selesaikan diagnosis studi kasus industri nyata.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {PRACTICE_TRACKS.map((track, idx) => {
          const map = progressMap[track.id] ?? {};
          const done = Object.values(map).filter((r) => r.completed).length;
          const pct = Math.round((done / track.totalStages) * 100);
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => {
                playSwitchClick(true);
                setSelectedTrackId(track.id);
                setSelectedTierIdx(0);
              }}
              style={{ animationDelay: `${idx * 55}ms` }}
              className="card-pop-in card-interactive text-left p-6 rounded-3xl border-2 border-[#E5E5E5] bg-white hover:border-[#1CB0F6] flex flex-col gap-5 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-4">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0"
                  style={{
                    backgroundColor: track.accentColor,
                    boxShadow: `0 4px 0 ${track.accentShadow}`,
                  }}
                >
                  <TrackIcon name={track.iconName} className="w-6 h-6" />
                </div>
                <span className="font-mono text-xs font-extrabold text-[#777777] tabular-nums">
                  {track.totalQuestions.toLocaleString('id-ID')} soal
                </span>
              </div>

              <div className="space-y-1">
                <h2 className="text-xl font-black text-[#4B4B4B]">{track.title}</h2>
                <p className="text-xs md:text-sm text-[#777777] leading-relaxed">
                  {track.subtitle}
                </p>
              </div>

              <div className="space-y-1.5 mt-auto">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="text-[#777777]">{done} / {track.totalStages} stage selesai</span>
                  <span style={{ color: track.accentColor }} className="tabular-nums">{pct}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#F1F5F9] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500 progress-shimmer"
                    style={{ width: `${Math.max(done > 0 ? 4 : 0, pct)}%`, backgroundColor: track.accentColor }}
                  />
                </div>
              </div>
            </button>
          );
        })}

        {/* 5th Integrated Card: Studi Kasus Industri */}
        <button
          type="button"
          onClick={() => {
            playSwitchClick(true);
            setShowCases(true);
          }}
          style={{ animationDelay: '220ms' }}
          className="md:col-span-2 card-pop-in card-interactive text-left p-6 rounded-3xl border-2 border-[#FF9600]/40 bg-gradient-to-r from-[#FFFBEB] via-white to-[#FFF7ED] hover:border-[#FF9600] flex flex-col sm:flex-row sm:items-center justify-between gap-5 cursor-pointer"
        >
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 bg-[#FF9600]"
              style={{ boxShadow: '0 4px 0 #CC7800' }}
            >
              <Briefcase className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#D97706]">
                Troubleshooting Pabrik Nyata · {CASE_STUDIES.length} Kasus Lengkap
              </span>
              <h2 className="text-xl font-black text-[#4B4B4B]">Studi Kasus Industri Terintegrasi</h2>
              <p className="text-xs md:text-sm text-[#777777] max-w-[60ch]">
                Bedah daftar I/O, kondisi awal, dan Ladder Diagram bermasalah dari mesin nyata untuk melacak akar gangguan seperti insinyur senior.
              </p>
            </div>
          </div>

          <div className="shrink-0 sm:w-44 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-[#777777]">{completedCaseIds.length}/{CASE_STUDIES.length} selesai</span>
              <span className="text-[#D97706] tabular-nums">{casePct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#FDE68A]/50 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500 progress-shimmer bg-[#FF9600]"
                style={{ width: `${Math.max(completedCaseIds.length > 0 ? 6 : 0, casePct)}%` }}
              />
            </div>
          </div>
        </button>
      </div>
    </main>
  );
}
