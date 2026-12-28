import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Code2, Pause, Play, RotateCcw } from 'lucide-react';
import {
  HMI_SECTORS,
  TOTAL_HMI_CASES,
  generateHmiCase,
  getHmiCasesPage,
  type HmiIndustrialCase,
  type HmiSector,
} from '../../data/hmiCasesFactory';
import { createEmptyState, runScanCycle } from '../../engine/plcEngine';
import type { PlcMemoryState, ScanResult } from '../../types/plc';
import { HmiIndustrialCanvas } from '../diagrams/HmiIndustrialCanvas';
import { LadderDiagram } from '../diagrams/LadderDiagram';
import { LadderExportModal } from '../simulator/LadderExportModal';
import { usePlcStore } from '../../store/usePlcStore';
import { playTap } from '../../engine/soundEngine';

export function HmiCasesPanel() {
  const markHmiCaseTried = usePlcStore((s) => s.markHmiCaseTried);
  const triedHmiIds = usePlcStore((s) => s.triedHmiIds);

  const [sector, setSector] = useState<HmiSector | 'all'>('all');
  const [page, setPage] = useState(1);
  const [jumpVal, setJumpVal] = useState('');
  const [activeCase, setActiveCase] = useState<HmiIndustrialCase | null>(null);
  const [exportOpen, setExportOpen] = useState(false);

  const { items, total, totalPages } = useMemo(
    () => getHmiCasesPage(sector, page, 12),
    [sector, page]
  );

  // Live simulation state for opened case
  const [running, setRunning] = useState(true);
  const [simState, setSimState] = useState<PlcMemoryState>(() => createEmptyState());
  const [scanResult, setScanResult] = useState<ScanResult | undefined>(undefined);
  const stateRef = useRef<PlcMemoryState>(simState);

  const openCase = useCallback(
    (c: HmiIndustrialCase) => {
      playTap();
      const base = createEmptyState({
        bits: c.initialBits,
        words: c.initialWords,
        timers: c.initialTimers,
      });
      const res = runScanCycle(c.program, base, 0);
      stateRef.current = res.nextState;
      setSimState(res.nextState);
      setScanResult(res);
      setRunning(true);
      setActiveCase(c);
      markHmiCaseTried(c.id);
    },
    [markHmiCaseTried]
  );

  useEffect(() => {
    if (!activeCase || !running) return;
    const id = window.setInterval(() => {
      const res = runScanCycle(activeCase.program, stateRef.current, 100);
      stateRef.current = res.nextState;
      setSimState(res.nextState);
      setScanResult(res);
    }, 180);
    return () => window.clearInterval(id);
  }, [activeCase, running]);

  const toggleBit = (addr: string) => {
    if (!activeCase) return;
    playTap();
    const next = {
      ...stateRef.current,
      bits: { ...stateRef.current.bits, [addr]: !stateRef.current.bits[addr] },
    };
    const res = runScanCycle(activeCase.program, next, 0);
    stateRef.current = res.nextState;
    setSimState(res.nextState);
    setScanResult(res);
  };

  const setWord = (addr: string, val: number) => {
    if (!activeCase) return;
    const next = {
      ...stateRef.current,
      words: { ...stateRef.current.words, [addr]: val },
    };
    const res = runScanCycle(activeCase.program, next, 0);
    stateRef.current = res.nextState;
    setSimState(res.nextState);
    setScanResult(res);
  };

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(jumpVal, 10);
    if (Number.isFinite(num) && num >= 1 && num <= TOTAL_HMI_CASES) {
      setJumpVal('');
      openCase(generateHmiCase(num));
    }
  };

  if (activeCase) {
    return (
      <div className="space-y-5 stage-enter">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              playTap();
              setActiveCase(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#777777] hover:text-[#100F3E] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Galeri 1.020 HMI
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playTap();
                setExportOpen(true);
              }}
              className="btn-duo btn-duo-neutral h-9 px-3.5 text-xs"
            >
              <Code2 className="w-3.5 h-3.5" />
              Ekspor Kode
            </button>
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className={`btn-duo h-9 px-3.5 text-xs ${running ? 'btn-duo-neutral' : 'btn-duo-green'}`}
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? 'Jeda' : 'Run'}
            </button>
            <button
              type="button"
              onClick={() => openCase(activeCase)}
              className="btn-duo btn-duo-outline h-9 px-3 text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-5 items-start">
          <div className="space-y-4 min-w-0">
            <HmiIndustrialCanvas hmiCase={activeCase} state={simState} />
            <LadderDiagram program={activeCase.program} state={simState} scanResult={scanResult} dark />
          </div>

          <aside className="card-duo p-5 space-y-4">
            <div>
              <p className="text-[11px] font-mono font-bold text-[#1CB0F6]">
                {activeCase.code} · {activeCase.vendor} · {activeCase.difficulty}
              </p>
              <h2 className="text-lg font-black text-[#4B4B4B] mt-0.5">{activeCase.title}</h2>
              <p className="text-xs text-[#777777] mt-1 leading-relaxed">{activeCase.summary}</p>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#777777]">
                Kontrol Panel HMI
              </p>
              {activeCase.hmiControls.map((ctrl) => {
                const on = Boolean(simState.bits[ctrl.addr]);
                return (
                  <button
                    key={ctrl.addr}
                    type="button"
                    onClick={() => toggleBit(ctrl.addr)}
                    className={`w-full btn-duo h-10 justify-between px-4 text-xs ${
                      ctrl.kind === 'estop'
                        ? on
                          ? 'btn-duo-red'
                          : 'btn-duo-neutral'
                        : on
                          ? 'btn-duo-green'
                          : 'btn-duo-neutral'
                    }`}
                  >
                    <span>{ctrl.label}</span>
                    <span className="font-mono">{ctrl.addr}: {on ? '1' : '0'}</span>
                  </button>
                );
              })}
            </div>

            {activeCase.analogControl && (
              <div className="pt-2 border-t border-[#E5E5E5] space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor="hmi-pv-slider" className="text-[#4B4B4B]">
                    {activeCase.analogControl.label}
                  </label>
                  <span className="font-mono text-[#1CB0F6] tabular-nums">
                    {simState.words[activeCase.analogControl.addr] ?? 0} {activeCase.analogControl.unit}
                  </span>
                </div>
                <input
                  id="hmi-pv-slider"
                  type="range"
                  min={activeCase.analogControl.min}
                  max={activeCase.analogControl.max}
                  value={simState.words[activeCase.analogControl.addr] ?? 0}
                  onChange={(e) => setWord(activeCase.analogControl!.addr, Number(e.target.value))}
                  className="w-full accent-[#1CB0F6]"
                />
              </div>
            )}

            <div className="pt-2 border-t border-[#E5E5E5] grid grid-cols-2 gap-2">
              {activeCase.outputTags.map((out) => {
                const on = Boolean(simState.bits[out.addr]);
                return (
                  <div
                    key={out.addr}
                    className={`p-2.5 rounded-xl border text-xs ${
                      on ? 'bg-[#DCFCE7] border-[#58CC02] text-[#166534]' : 'bg-[#F8FAFC] border-[#E5E5E5] text-[#777777]'
                    }`}
                  >
                    <p className="font-mono font-bold text-[10px]">{out.addr}</p>
                    <p className="font-extrabold truncate">{out.label}</p>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>

        <LadderExportModal open={exportOpen} program={activeCase.program} onClose={() => setExportOpen(false)} />
      </div>
    );
  }

  return (
    <div className="space-y-5 stage-enter">
      {/* Sector Filter + Instant Jump */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {HMI_SECTORS.map((s) => {
            const active = sector === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  playTap();
                  setSector(s.id);
                  setPage(1);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  active ? 'bg-[#100F3E] text-white' : 'bg-[#F1F5F9] text-[#777777] hover:text-[#4B4B4B]'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
        <form onSubmit={handleJump} className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            max={TOTAL_HMI_CASES}
            value={jumpVal}
            onChange={(e) => setJumpVal(e.target.value)}
            placeholder={`Kasus 1–${TOTAL_HMI_CASES}`}
            aria-label="Lompat nomor kasus HMI"
            className="w-36 h-9 px-3 rounded-xl border-2 border-[#E5E5E5] text-xs font-bold focus:outline-none focus:border-[#1CB0F6]"
          />
          <button type="submit" className="btn-duo btn-duo-blue h-9 px-3.5 text-xs">
            Buka
          </button>
        </form>
      </div>

      {/* Gallery Grid (12 crisp live 2D HMI previews per page) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((c, idx) => {
          const tried = triedHmiIds.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => openCase(c)}
              style={{ animationDelay: `${idx * 30}ms` }}
              className="card-pop-in card-interactive text-left p-3 rounded-2xl border-2 border-[#E5E5E5] bg-white hover:border-[#1CB0F6] space-y-2.5 cursor-pointer"
            >
              <HmiIndustrialCanvas hmiCase={c} mini />
              <div className="px-1">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#777777]">
                  <span className="text-[#1CB0F6]">{c.code}</span>
                  <span>{tried ? '✓ Dicoba' : c.difficulty}</span>
                </div>
                <h3 className="text-sm font-black text-[#4B4B4B] leading-snug mt-0.5 truncate">
                  {c.title}
                </h3>
                <p className="text-[11px] text-[#777777]">{c.sectorLabel} · {c.vendor.replace('_', ' ')}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Compact Pagination */}
      <div className="flex items-center justify-between pt-2 text-xs font-bold text-[#777777]">
        <span>
          Halaman {page} / {totalPages} · {total.toLocaleString('id-ID')} desain 2D PLC + HMI
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="btn-duo btn-duo-neutral h-9 px-3.5 text-xs"
          >
            Sebelumnya
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="btn-duo btn-duo-neutral h-9 px-3.5 text-xs"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>
  );
}
