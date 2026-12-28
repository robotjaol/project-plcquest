import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Code2, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { SIMULATION_SCENARIOS } from '../../data/simulations';
import { usePlcStore } from '../../store/usePlcStore';
import { createEmptyState, runScanCycle } from '../../engine/plcEngine';
import type { PlcMemoryState, ScanResult } from '../../types/plc';
import { LadderDiagram } from '../diagrams/LadderDiagram';
import { ProcessStage } from '../diagrams/ProcessStage';
import { VENDOR_PROFILES } from '../../data/vendors';
import { LadderBuilderPanel } from './LadderBuilderPanel';
import { LadderFillBlankPanel } from './LadderFillBlankPanel';
import { HmiCasesPanel } from './HmiCasesPanel';
import { LadderExportModal } from '../simulator/LadderExportModal';
import { playRelayClick, playSwitchClick, playTap } from '../../engine/soundEngine';

type SimMode = 'lab' | 'builder' | 'rumpang' | 'hmi';

const DT_MS = 100;

function initScenarioState(scenarioId: string): { state: PlcMemoryState; scan: ScanResult } {
  const sc = SIMULATION_SCENARIOS.find((s) => s.id === scenarioId) ?? SIMULATION_SCENARIOS[0];
  const base = createEmptyState({
    bits: sc.initialBits,
    words: sc.initialWords,
    timers: sc.initialTimers,
    counters: sc.initialCounters,
  });
  const scan = runScanCycle(sc.program, base, 0);
  return { state: scan.nextState, scan };
}

export function SimulatorView() {
  const activeScenarioId = usePlcStore((s) => s.activeSimScenarioId);
  const setActiveSimScenario = usePlcStore((s) => s.setActiveSimScenario);
  const markSimulationTried = usePlcStore((s) => s.markSimulationTried);

  const scenario =
    SIMULATION_SCENARIOS.find((s) => s.id === activeScenarioId) ?? SIMULATION_SCENARIOS[0];

  const [mode, setMode] = useState<SimMode>('lab');
  const [exportOpen, setExportOpen] = useState(false);
  const [running, setRunning] = useState(true);
  const [simState, setSimState] = useState<PlcMemoryState>(() => initScenarioState(scenario.id).state);
  const [scanResult, setScanResult] = useState<ScanResult>(() => initScenarioState(scenario.id).scan);
  const stateRef = useRef<PlcMemoryState>(simState);
  const prevOutputsRef = useRef<string>('');

  useEffect(() => {
    stateRef.current = simState;
  }, [simState]);

  // Reset when scenario changes
  useEffect(() => {
    const fresh = initScenarioState(scenario.id);
    stateRef.current = fresh.state;
    setSimState(fresh.state);
    setScanResult(fresh.scan);
    markSimulationTried(scenario.id);
  }, [scenario.id, markSimulationTried]);

  const executeOneScan = useCallback(
    (dtMs: number = DT_MS) => {
      const res = runScanCycle(scenario.program, stateRef.current, dtMs);
      const outSnap = ['Q0.0', 'Q0.1', 'Q0.2', 'Y0']
        .map((k) => (res.nextState.bits[k] ? '1' : '0'))
        .join('');
      if (prevOutputsRef.current && outSnap !== prevOutputsRef.current) {
        const gained = outSnap.split('').filter((ch, i) => ch === '1' && prevOutputsRef.current[i] === '0').length > 0;
        playRelayClick(gained);
      }
      prevOutputsRef.current = outSnap;
      stateRef.current = res.nextState;
      setSimState(res.nextState);
      setScanResult(res);
    },
    [scenario.program]
  );

  // Continuous scan loop
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      executeOneScan(DT_MS);
    }, 140);
    return () => window.clearInterval(id);
  }, [running, executeOneScan]);

  const handleToggleBit = (addr: string) => {
    const nextVal = !stateRef.current.bits[addr];
    playSwitchClick(nextVal);
    const next: PlcMemoryState = {
      ...stateRef.current,
      bits: {
        ...stateRef.current.bits,
        [addr]: nextVal,
      },
    };
    stateRef.current = next;
    executeOneScan(0);
  };

  const handleSetBit = (addr: string, val: boolean) => {
    if (Boolean(stateRef.current.bits[addr]) !== val) {
      playSwitchClick(val);
    }
    const next: PlcMemoryState = {
      ...stateRef.current,
      bits: {
        ...stateRef.current.bits,
        [addr]: val,
      },
    };
    stateRef.current = next;
    executeOneScan(0);
  };

  const handleSetWord = (addr: string, val: number) => {
    const next: PlcMemoryState = {
      ...stateRef.current,
      words: {
        ...stateRef.current.words,
        [addr]: val,
      },
    };
    stateRef.current = next;
    executeOneScan(0);
  };

  const handleReset = () => {
    const fresh = initScenarioState(scenario.id);
    stateRef.current = fresh.state;
    setSimState(fresh.state);
    setScanResult(fresh.scan);
  };

  const vendor = VENDOR_PROFILES[scenario.vendor];

  return (
    <main className="max-w-[1320px] mx-auto px-4 md:px-8 py-6 space-y-6 stage-enter">
      {/* Apple-clean 3-mode segmented switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Mode simulator PLC"
          className="inline-flex flex-wrap p-1 rounded-2xl bg-[#F1F5F9] border border-[#E5E5E5] self-start"
        >
          {([
            { id: 'lab', label: 'Lab Skenario' },
            { id: 'builder', label: 'Rakit Ladder' },
            { id: 'rumpang', label: 'Lengkapi Rumpang' },
            { id: 'hmi', label: 'HMI 2D' },
          ] as Array<{ id: SimMode; label: string }>).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  playTap();
                  setMode(tab.id);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#100F3E] shadow-sm'
                    : 'text-[#777777] hover:text-[#4B4B4B]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {mode === 'lab' && (
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="sim-scenario-select" className="text-xs font-extrabold text-[#777777]">
              Skenario:
            </label>
            <select
              id="sim-scenario-select"
              value={scenario.id}
              onChange={(e) => setActiveSimScenario(e.target.value)}
              className="h-10 px-3 rounded-xl border-2 border-[#E5E5E5] bg-white text-sm font-bold text-[#4B4B4B] focus:outline-none focus:border-[#1CB0F6]"
            >
              {SIMULATION_SCENARIOS.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  [{sc.category}] {sc.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                playTap();
                setExportOpen(true);
              }}
              className="btn-duo btn-duo-neutral h-10 px-3.5 text-xs"
            >
              <Code2 className="w-4 h-4" />
              Ekspor Kode
            </button>
          </div>
        )}
      </div>

      {mode === 'builder' ? (
        <LadderBuilderPanel />
      ) : mode === 'rumpang' ? (
        <LadderFillBlankPanel />
      ) : mode === 'hmi' ? (
        <HmiCasesPanel />
      ) : (
        <>
          {/* Lab Scenario Header */}
          <section>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6] mb-1">
              Lab Simulator PLC Interaktif · {vendor.shortName}
            </p>
            <h1 className="text-2xl md:text-3xl font-black text-[#4B4B4B]">
              {scenario.title}
            </h1>
            <p className="text-sm text-[#777777] mt-1 max-w-[70ch]">
              {scenario.description}
            </p>
          </section>

          {/* Two-Zone Sandbox Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        {/* Left Zone: Live Stage + Interactive Ladder Diagram */}
        <div className="space-y-5 min-w-0">
          <ProcessStage scenario={scenario} state={simState} />
          <LadderDiagram
            program={scenario.program}
            state={simState}
            scanResult={scanResult}
            dark
          />
          {/* Scan Cycle Pipeline Explainer */}
          <div className="card-duo p-4 grid grid-cols-3 gap-3 text-center text-xs">
            <div className="p-3 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0]">
              <p className="font-black text-[#15803D]">1. Input Image</p>
              <p className="text-[#4B4B4B] mt-0.5 font-mono">
                {Object.entries(simState.bits)
                  .filter(([k]) => k.startsWith('I') || k.startsWith('X'))
                  .filter(([, v]) => v)
                  .map(([k]) => k)
                  .join(', ') || 'Semua 0'}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#E0F2FE] border border-[#BAE6FD]">
              <p className="font-black text-[#0369A1]">2. Eksekusi Ladder</p>
              <p className="text-[#4B4B4B] mt-0.5 font-mono tabular-nums">
                {scenario.program.networks.length} Network · Scan #{simState.scanCount}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A]">
              <p className="font-black text-[#B45309]">3. Output Image</p>
              <p className="text-[#4B4B4B] mt-0.5 font-mono">
                {Object.entries(simState.bits)
                  .filter(([k]) => k.startsWith('Q') || k.startsWith('Y'))
                  .filter(([, v]) => v)
                  .map(([k]) => k)
                  .join(', ') || 'Semua 0'}
              </p>
            </div>
          </div>
        </div>

        {/* Right Zone: Control Deck, I/O Switches & Registers */}
        <aside className="space-y-5 lg:sticky lg:top-20">
          {/* Playback Controls */}
          <div className="card-duo p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold uppercase tracking-wider text-[#777777]">
                Kontrol Scan CPU
              </span>
              <span className={`font-mono font-bold ${running ? 'text-[#58CC02]' : 'text-[#FF9600]'}`}>
                {running ? '● RUN' : '❚❚ PAUSE'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className={`btn-duo h-10 text-xs ${running ? 'btn-duo-neutral' : 'btn-duo-green'}`}
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {running ? 'Jeda' : 'Jalankan'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  executeOneScan(DT_MS);
                }}
                className="btn-duo btn-duo-blue h-10 text-xs"
              >
                <SkipForward className="w-4 h-4" />
                1 Scan
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="btn-duo btn-duo-outline h-10 text-xs"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            </div>
          </div>

          {/* Interactive Inputs */}
          <div className="card-duo p-4 space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#777777]">
              Panel Input Lapangan
            </h2>
            <div className="space-y-3">
              {scenario.inputs.map((inp) => {
                if (inp.type === 'analog') {
                  const val = simState.words[inp.address] ?? (inp.defaultValue as number) ?? 0;
                  return (
                    <div key={inp.address} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <label htmlFor={`sl-${inp.address}`} className="text-[#4B4B4B]">
                          {inp.label}
                        </label>
                        <span className="font-mono text-[#1CB0F6] tabular-nums">
                          {val} {inp.unit ?? ''}
                        </span>
                      </div>
                      <input
                        id={`sl-${inp.address}`}
                        type="range"
                        min={inp.min ?? 0}
                        max={inp.max ?? 27648}
                        step={64}
                        value={val}
                        onChange={(e) => handleSetWord(inp.address, Number(e.target.value))}
                        className="w-full accent-[#1CB0F6]"
                      />
                      {inp.description && (
                        <p className="text-[11px] text-[#777777]">{inp.description}</p>
                      )}
                    </div>
                  );
                }

                const active = Boolean(simState.bits[inp.address]);
                const isMomentary = inp.type === 'momentary';
                const isEstop = inp.type === 'estop';

                return (
                  <div
                    key={inp.address}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E5E5E5]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#4B4B4B] truncate">{inp.label}</p>
                      <p className="font-mono text-[11px] text-[#777777]">
                        {inp.address} · {active ? 'ON (1)' : 'OFF (0)'}
                      </p>
                    </div>
                    {isMomentary ? (
                      <button
                        type="button"
                        aria-label={`Tekan ${inp.label}`}
                        onMouseDown={() => handleSetBit(inp.address, true)}
                        onMouseUp={() => handleSetBit(inp.address, false)}
                        onMouseLeave={() => active && handleSetBit(inp.address, false)}
                        onClick={() => {
                          // Keyboard/click accessible pulse: latch true then auto-release after 300ms
                          handleSetBit(inp.address, true);
                          window.setTimeout(() => handleSetBit(inp.address, false), 300);
                        }}
                        className="btn-duo btn-duo-blue h-9 px-3.5 text-xs shrink-0"
                      >
                        Tekan
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Toggle ${inp.label}`}
                        onClick={() => handleToggleBit(inp.address)}
                        className={`btn-duo h-9 px-3.5 text-xs shrink-0 ${
                          isEstop
                            ? active
                              ? 'btn-duo-red'
                              : 'btn-duo-neutral'
                            : active
                              ? 'btn-duo-green'
                              : 'btn-duo-neutral'
                        }`}
                      >
                        {active ? 'AKTIF' : 'MATI'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Outputs, Timers, Counters & Registers */}
          <div className="card-duo p-4 space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#777777]">
              Status Output & Register
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {scenario.outputs.map((out) => {
                const on = Boolean(simState.bits[out.address]);
                return (
                  <div
                    key={out.address}
                    className={`p-2.5 rounded-xl border text-xs ${
                      on
                        ? out.kind === 'alarm'
                          ? 'bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B]'
                          : 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]'
                        : 'bg-[#F8FAFC] border-[#E5E5E5] text-[#777777]'
                    }`}
                  >
                    <p className="font-mono font-bold text-[11px]">{out.address}</p>
                    <p className="font-extrabold truncate">{out.label}</p>
                    <p className="font-mono text-[10px] mt-0.5">{on ? '● ON (1)' : '○ OFF (0)'}</p>
                  </div>
                );
              })}
            </div>

            {Object.entries(simState.words).length > 0 && (
              <div className="pt-2 border-t border-[#E5E5E5] space-y-1.5">
                {Object.entries(simState.words)
                  .filter(([k]) => !k.includes('_INT'))
                  .map(([addr, val]) => (
                    <div key={addr} className="flex items-center justify-between text-xs font-mono">
                      <span className="text-[#777777] font-bold">{addr}</span>
                      <span className="font-extrabold text-[#100F3E] tabular-nums">{val}</span>
                    </div>
                  ))}
              </div>
            )}

            {Object.entries(simState.timers).map(([name, t]) => (
              <div key={name} className="pt-2 border-t border-[#E5E5E5] text-xs font-mono space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{name} (Timer)</span>
                  <span className={t.Q ? 'text-[#58CC02]' : 'text-[#777777]'}>Q={t.Q ? 1 : 0}</span>
                </div>
                <div className="flex justify-between text-[11px] text-[#777777]">
                  <span>ET: {t.ET} ms</span>
                  <span>PT: {t.PT} ms</span>
                </div>
              </div>
            ))}

            {Object.entries(simState.counters).map(([name, c]) => (
              <div key={name} className="pt-2 border-t border-[#E5E5E5] text-xs font-mono space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{name} (Counter)</span>
                  <span className={c.Q ? 'text-[#58CC02]' : 'text-[#777777]'}>Q={c.Q ? 1 : 0}</span>
                </div>
                <div className="flex justify-between text-[11px] text-[#777777]">
                  <span>CV: {c.CV}</span>
                  <span>PV: {c.PV}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Progressive disclosure: Guided Experiment Steps */}
          <details className="card-duo group">
            <summary className="px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-[#777777] cursor-pointer select-none flex items-center justify-between">
              <span>Langkah Eksperimen ({scenario.guidedSteps.length})</span>
              <span className="text-[#1CB0F6] text-[11px] normal-case group-open:hidden">Lihat</span>
            </summary>
            <ol className="px-4 pb-4 list-decimal list-inside space-y-1.5 text-xs text-[#4B4B4B] leading-relaxed border-t border-[#E5E5E5] pt-3">
              {scenario.guidedSteps.map((st, idx) => (
                <li key={idx}>{st}</li>
              ))}
            </ol>
          </details>

          {scenario.safetyDisclaimer && (
            <details className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[11px] text-[#92400E]">
              <summary className="px-3.5 py-2.5 flex items-center gap-2 font-extrabold cursor-pointer select-none">
                <AlertTriangle className="w-4 h-4 shrink-0 text-[#D97706]" />
                <span>Catatan Keselamatan Industri</span>
              </summary>
              <p className="px-3.5 pb-3 leading-relaxed">{scenario.safetyDisclaimer}</p>
            </details>
          )}
        </aside>
      </div>
          <LadderExportModal open={exportOpen} program={scenario.program} onClose={() => setExportOpen(false)} />
        </>
      )}
    </main>
  );
}
