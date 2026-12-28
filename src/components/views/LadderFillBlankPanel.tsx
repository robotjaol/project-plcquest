import { useCallback, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { TOTAL_BLANK_CHALLENGES, generateBlankChallenge } from '../../data/blankChallengeFactory';
import { buildProgramFromSlots, validateLadderChallenge, type ChallengeValidationResult } from '../../engine/ladderSandbox';
import { usePlcStore } from '../../store/usePlcStore';
import type { PlcMemoryState, ScanResult } from '../../types/plc';
import { LadderDiagram } from '../diagrams/LadderDiagram';
import { BlankChallengeLiveStage } from '../simulator/BlankChallengeLiveStage';
import { ConfettiBurst } from '../ui/ConfettiBurst';
import { playBell, playSoftOops, playSuccessPop, playSwitchClick, playTap } from '../../engine/soundEngine';

const BLANK_TIERS = [
  { id: 'pemula', label: 'Pemula (1–200)', start: 1, end: 200 },
  { id: 'dasar', label: 'Dasar (201–400)', start: 201, end: 400 },
  { id: 'menengah', label: 'Menengah (401–650)', start: 401, end: 650 },
  { id: 'lanjut', label: 'Lanjut (651–850)', start: 651, end: 850 },
  { id: 'ahli', label: 'Ahli (851–1020)', start: 851, end: TOTAL_BLANK_CHALLENGES },
] as const;

const STRIP_SIZE = 10;

export function LadderFillBlankPanel() {
  const solvedBlankIds = usePlcStore((s) => s.solvedBlankIds);
  const markBlankChallengeSolved = usePlcStore((s) => s.markBlankChallengeSolved);

  const [challengeNum, setChallengeNum] = useState(1);
  const [jumpInput, setJumpInput] = useState('');
  const [selections, setSelections] = useState<Record<string, string | null>>({});
  const [activeSlotId, setActiveSlotId] = useState<string>(() => generateBlankChallenge(1).slots[0].slotId);
  const [result, setResult] = useState<ChallengeValidationResult | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [liveState, setLiveState] = useState<PlcMemoryState | undefined>(undefined);
  const [liveScan, setLiveScan] = useState<ScanResult | undefined>(undefined);

  const handleLiveScan = useCallback((state: PlcMemoryState, scanResult: ScanResult) => {
    setLiveState(state);
    setLiveScan(scanResult);
  }, []);

  const challenge = useMemo(() => generateBlankChallenge(challengeNum), [challengeNum]);

  const activeTier =
    BLANK_TIERS.find((t) => challengeNum >= t.start && challengeNum <= t.end) ?? BLANK_TIERS[0];

  const stripStart =
    Math.floor((challengeNum - activeTier.start) / STRIP_SIZE) * STRIP_SIZE + activeTier.start;
  const stripNums: number[] = [];
  for (let n = stripStart; n < Math.min(activeTier.end + 1, stripStart + STRIP_SIZE); n++) {
    stripNums.push(n);
  }

  const selectChallenge = (num: number) => {
    const clamped = Math.max(1, Math.min(TOTAL_BLANK_CHALLENGES, num));
    playTap();
    const next = generateBlankChallenge(clamped);
    setChallengeNum(clamped);
    setSelections({});
    setActiveSlotId(next.slots[0].slotId);
    setResult(null);
    setShowHint(false);
  };

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const n = parseInt(jumpInput, 10);
    if (Number.isFinite(n) && n >= 1 && n <= TOTAL_BLANK_CHALLENGES) {
      setJumpInput('');
      selectChallenge(n);
    }
  };

  const previewProgram = useMemo(
    () => buildProgramFromSlots(challenge, selections),
    [challenge, selections]
  );

  const allFilled = challenge.slots.every((s) => Boolean(selections[s.slotId]));

  const handlePickOption = (optionId: string) => {
    playSwitchClick(true);
    setSelections((prev) => {
      const next = { ...prev, [activeSlotId]: optionId };
      const empty = challenge.slots.find((s) => !next[s.slotId]);
      if (empty) setActiveSlotId(empty.slotId);
      return next;
    });
    setResult(null);
  };

  const handleTest = () => {
    const res = validateLadderChallenge(challenge, selections);
    setResult(res);
    if (res.allPassed) {
      playSuccessPop();
      setBurstKey((k) => k + 1);
      markBlankChallengeSolved(challenge.id);
    } else {
      playSoftOops();
    }
  };

  const handleReset = () => {
    playTap();
    setSelections({});
    setActiveSlotId(challenge.slots[0].slotId);
    setResult(null);
  };

  const solvedSet = useMemo(() => new Set(solvedBlankIds), [solvedBlankIds]);

  return (
    <div className="space-y-5 stage-enter">
      {/* Apple-clean Tier Pills + Jump to #1-1020 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Tingkat tantangan rumpang">
          {BLANK_TIERS.map((tier) => {
            const active = activeTier.id === tier.id;
            return (
              <button
                key={tier.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectChallenge(tier.start)}
                className={`px-3 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#100F3E] text-white'
                    : 'bg-[#F1F5F9] text-[#777777] hover:text-[#4B4B4B]'
                }`}
              >
                {tier.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleJump} className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-[#777777] whitespace-nowrap tabular-nums">
            {solvedBlankIds.length}/{TOTAL_BLANK_CHALLENGES} selesai
          </span>
          <input
            type="number"
            min={1}
            max={TOTAL_BLANK_CHALLENGES}
            value={jumpInput}
            onChange={(e) => setJumpInput(e.target.value)}
            placeholder={`#1–${TOTAL_BLANK_CHALLENGES}`}
            aria-label="Lompat nomor tantangan rumpang"
            className="w-28 h-9 px-3 rounded-xl border-2 border-[#E5E5E5] text-xs font-bold focus:outline-none focus:border-[#1CB0F6]"
          />
          <button type="submit" className="btn-duo btn-duo-blue h-9 px-3.5 text-xs">
            Lompat
          </button>
        </form>
      </div>

      {/* Compact 10-number Page Strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={stripStart <= activeTier.start}
          onClick={() => selectChallenge(Math.max(activeTier.start, stripStart - STRIP_SIZE))}
          aria-label="Halaman tantangan sebelumnya"
          className="h-9 w-9 rounded-xl border-2 border-[#E5E5E5] bg-white flex items-center justify-center text-[#777777] disabled:opacity-35 hover:border-[#1CB0F6] cursor-pointer disabled:cursor-default"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {stripNums.map((num) => {
          const chId = num <= 10 ? generateBlankChallenge(num).id : `blank-${String(num).padStart(4, '0')}`;
          const solved = solvedSet.has(chId);
          const active = num === challengeNum;
          return (
            <button
              key={num}
              type="button"
              onClick={() => selectChallenge(num)}
              className={`h-9 px-3 rounded-xl border-2 text-xs font-extrabold inline-flex items-center gap-1 transition-all cursor-pointer tabular-nums ${
                active
                  ? 'border-[#100F3E] bg-[#100F3E] text-white'
                  : solved
                    ? 'border-[#58CC02] bg-[#F0FDF4] text-[#15803D]'
                    : 'border-[#E5E5E5] bg-white text-[#777777] hover:border-[#1CB0F6]'
              }`}
            >
              {solved && <Check className="w-3 h-3 stroke-[3]" />}
              #{num}
            </button>
          );
        })}

        <button
          type="button"
          disabled={stripStart + STRIP_SIZE > activeTier.end}
          onClick={() => selectChallenge(Math.min(activeTier.end, stripStart + STRIP_SIZE))}
          aria-label="Halaman tantangan berikutnya"
          className="h-9 w-9 rounded-xl border-2 border-[#E5E5E5] bg-white flex items-center justify-center text-[#777777] disabled:opacity-35 hover:border-[#1CB0F6] cursor-pointer disabled:cursor-default"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Main Challenge Card */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
        <div className="space-y-5 min-w-0">
          <div className="card-duo p-5 space-y-2 card-pop-in">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6]">
                Tantangan #{challenge.number} / {TOTAL_BLANK_CHALLENGES} · {challenge.difficulty}
              </span>
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1 text-xs font-extrabold text-[#FF9600] hover:underline cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Petunjuk
              </button>
            </div>
            <h2 className="text-xl font-black text-[#4B4B4B]">{challenge.title}</h2>
            <p className="text-sm text-[#777777] leading-relaxed">{challenge.goal}</p>
            {showHint && (
              <p className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs font-bold text-[#92400E] mt-2 card-pop-in">
                {challenge.hint}
              </p>
            )}
          </div>

          <BlankChallengeLiveStage
            challenge={challenge}
            program={previewProgram}
            hasMissingSlots={!allFilled}
            validationPassed={result ? result.allPassed : null}
            onScanUpdate={handleLiveScan}
          />

          <LadderDiagram
            program={previewProgram}
            state={liveState ?? result?.finalState}
            scanResult={liveScan}
            dark
          />

          <div className="card-duo p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#777777]">
                Slot Kosong:
              </span>
              {challenge.slots.map((slot) => {
                const chosen = challenge.palette.find((p) => p.id === selections[slot.slotId]);
                const focused = activeSlotId === slot.slotId;
                return (
                  <button
                    key={slot.slotId}
                    type="button"
                    onClick={() => {
                      playBell();
                      setActiveSlotId(slot.slotId);
                    }}
                    className={`px-3.5 py-2 rounded-xl border-2 text-xs font-mono font-extrabold transition-all cursor-pointer ${
                      chosen
                        ? 'slot-snap border-[#58CC02] bg-[#F0FDF4] text-[#15803D]'
                        : focused
                          ? 'pulse-ring border-[#1CB0F6] bg-[#F0F9FF] text-[#0369A1]'
                          : 'border-dashed border-[#CBD5E1] bg-white text-[#777777]'
                    }`}
                  >
                    {slot.label}: {chosen ? chosen.codeHint : '[ ? ]'}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {challenge.palette.map((opt) => {
                const pickedHere = selections[activeSlotId] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handlePickOption(opt.id)}
                    className={`card-interactive p-3.5 rounded-2xl border-2 text-left flex items-center justify-between gap-2 cursor-pointer ${
                      pickedHere
                        ? 'border-[#1CB0F6] bg-[#F0F9FF]'
                        : 'border-[#E5E5E5] bg-white hover:border-[#1CB0F6]'
                    }`}
                  >
                    <code className="font-mono text-xs md:text-sm font-black px-2 py-0.5 rounded-lg bg-[#100F3E] text-[#7DD3FC]">
                      {opt.codeHint}
                    </code>
                    <span className="text-xs font-bold text-[#777777]">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                disabled={!allFilled}
                onClick={handleTest}
                className="btn-duo btn-duo-green h-11 px-6 text-sm"
              >
                <Play className="w-4 h-4" />
                Uji Rangkaian
              </button>
              <button type="button" onClick={handleReset} className="btn-duo btn-duo-neutral h-11 px-4 text-xs">
                <RotateCcw className="w-3.5 h-3.5" />
                Ulang
              </button>
            </div>
          </div>
        </div>

        {/* Right: Automated Scan-Cycle Test Results */}
        <aside className="relative card-duo p-5 space-y-4 overflow-hidden">
          <ConfettiBurst key={burstKey} active={Boolean(result?.allPassed)} />
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#777777]">
              Hasil Uji Scan Engine
            </h3>
            <span className="font-mono text-xs font-bold text-[#777777]">
              {challenge.testVectors.length} skenario
            </span>
          </div>

          {!result ? (
            <p className="text-xs text-[#777777] leading-relaxed">
              Isi semua slot kosong pada rung, lalu tekan <strong>Uji Rangkaian</strong>. Simulator akan mengeksekusi program Anda terhadap seluruh skenario uji.
            </p>
          ) : (
            <div className="space-y-3">
              <div
                className={`p-3.5 rounded-2xl border-2 text-sm font-black flex items-center gap-2 ${
                  result.allPassed
                    ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534] correct-burst'
                    : 'bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B] wrong-shake'
                }`}
              >
                {result.allPassed ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    Semua Uji Lulus!
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 shrink-0" />
                    Ada Skenario Gagal
                  </>
                )}
              </div>

              <div className="space-y-2">
                {result.results.map((r, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-xl border text-xs ${
                      r.passed
                        ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                        : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                    }`}
                  >
                    <p className="font-extrabold flex items-center gap-1.5">
                      {r.passed ? <Check className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      {r.name}
                    </p>
                    <p className="text-[11px] opacity-85 mt-0.5">{r.detail}</p>
                  </div>
                ))}
              </div>

              {result.allPassed && (
                <div className="space-y-3 pt-2 border-t border-[#E5E5E5]">
                  <p className="text-xs text-[#4B4B4B] leading-relaxed">{challenge.explanation}</p>
                  {challengeNum < TOTAL_BLANK_CHALLENGES && (
                    <button
                      type="button"
                      onClick={() => selectChallenge(challengeNum + 1)}
                      className="btn-duo btn-duo-green w-full h-10 text-xs"
                    >
                      Tantangan #{challengeNum + 1}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
