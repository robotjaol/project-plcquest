import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Code2, Pause, Play, Plus, RotateCcw, SkipForward, Trash2 } from 'lucide-react';
import { BUILDER_PRESETS } from '../../engine/ladderSandbox';
import { createEmptyState, runScanCycle } from '../../engine/plcEngine';
import type { ElementKind, LadderElement, LadderNetwork, LadderProgram, PlcMemoryState, ScanResult } from '../../types/plc';
import { LadderDiagram } from '../diagrams/LadderDiagram';
import { HmiDesignerPanel } from '../simulator/HmiDesignerPanel';
import { LadderExportModal } from '../simulator/LadderExportModal';
import { playRelayClick, playSwitchClick, playTap } from '../../engine/soundEngine';

const ADD_OPTIONS: Array<{ label: string; kind: ElementKind; address?: string; operands?: Record<string, string>; code: string }> = [
  { label: 'NO', kind: 'NO', address: 'I0.0', code: '-| |-' },
  { label: 'NC', kind: 'NC', address: 'I0.1', code: '-|/|-' },
  { label: 'OUT', kind: 'OUT', address: 'Q0.0', code: '-( )-' },
  { label: 'SET', kind: 'SET', address: 'Q0.0', code: '-(S)-' },
  { label: 'RST', kind: 'RST', address: 'Q0.0', code: '-(R)-' },
  { label: 'TON', kind: 'TON', address: 'T1', operands: { PT: '2000' }, code: '[TON]' },
  { label: 'TOF', kind: 'TOF', address: 'T2', operands: { PT: '2000' }, code: '[TOF]' },
  { label: 'CTU', kind: 'CTU', address: 'C1', operands: { PV: '5' }, code: '[CTU]' },
  { label: 'MOV', kind: 'MOV', operands: { SRC: 'K100', DST: 'D100' }, code: '[MOV]' },
  { label: 'ADD', kind: 'ADD', operands: { IN1: 'D100', IN2: 'K10', DST: 'D104' }, code: '[ADD]' },
  { label: 'SUB', kind: 'SUB', operands: { IN1: 'D100', IN2: 'D102', DST: 'D104' }, code: '[SUB]' },
  { label: 'EQU', kind: 'EQU', operands: { IN1: 'D100', IN2: 'K100' }, code: '[EQU]' },
  { label: 'GEQ', kind: 'GEQ', operands: { IN1: 'D100', IN2: 'K80' }, code: '[GEQ]' },
];

const BIT_ADDRS = ['I0.0', 'I0.1', 'I0.2', 'I0.3', 'I0.4', 'I0.5', 'Q0.0', 'Q0.1', 'Q0.2', 'M0.0', 'M0.1', 'M0.2'];
const INPUT_SWITCHES = ['I0.0', 'I0.1', 'I0.2', 'I0.3', 'I0.4', 'I0.5'];
const OUTPUT_LAMPS = ['Q0.0', 'Q0.1', 'Q0.2', 'Q0.3'];

let seqId = 100;
const nextId = (prefix: string) => `${prefix}-${++seqId}`;

export function LadderBuilderPanel() {
  const [presetId, setPresetId] = useState(BUILDER_PRESETS[0].id);
  const [networks, setNetworks] = useState<LadderNetwork[]>(() => structuredClone(BUILDER_PRESETS[0].networks));
  const [running, setRunning] = useState(true);
  const [exportOpen, setExportOpen] = useState(false);
  const [editing, setEditing] = useState<{ netIdx: number; elIdx: number } | null>(null);

  const initialPreset = useMemo(
    () => BUILDER_PRESETS.find((p) => p.id === presetId) ?? BUILDER_PRESETS[0],
    [presetId]
  );

  const program: LadderProgram = useMemo(
    () => ({
      id: 'user-builder-prog',
      title: 'Program Rakitan Anda',
      vendor: 'IEC',
      plcFamily: 'IEC 61131-3 Sandbox',
      software: 'PLC QUEST Builder',
      modelNote: 'Evaluasi real-time atas-ke-bawah, kiri-ke-kanan.',
      networks,
    }),
    [networks]
  );

  const buildInitialState = useCallback(
    () =>
      createEmptyState({
        words: { D100: 0, D102: 20, D104: 0, ...(initialPreset.initialWords ?? {}) },
        timers: { T1: { PT: 2000 }, T2: { PT: 2000 }, ...(initialPreset.initialTimers ?? {}) },
        counters: { C1: { PV: 5 }, ...(initialPreset.initialCounters ?? {}) },
      }),
    [initialPreset]
  );

  const [simState, setSimState] = useState<PlcMemoryState>(buildInitialState);
  const [scanResult, setScanResult] = useState<ScanResult>(() => runScanCycle(program, buildInitialState(), 0));
  const stateRef = useRef(simState);
  useEffect(() => {
    stateRef.current = simState;
  }, [simState]);

  const prevOutRef = useRef<string>('');
  const executeScan = useCallback(
    (dt = 100) => {
      const res = runScanCycle(program, stateRef.current, dt);
      const b = res.nextState.bits;
      const snap = `${b['Q0.0'] ? 1 : 0}${b['Q0.1'] ? 1 : 0}${b['Q0.2'] ? 1 : 0}${b['Q0.3'] ? 1 : 0}`;
      if (prevOutRef.current && snap !== prevOutRef.current) {
        const gained = snap.split('').some((c, i) => c === '1' && prevOutRef.current[i] === '0');
        playRelayClick(gained);
      }
      prevOutRef.current = snap;
      stateRef.current = res.nextState;
      setSimState(res.nextState);
      setScanResult(res);
    },
    [program]
  );

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => executeScan(100), 150);
    return () => window.clearInterval(id);
  }, [running, executeScan]);

  const applyPreset = (id: string) => {
    const preset = BUILDER_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    playTap();
    setPresetId(id);
    setNetworks(structuredClone(preset.networks));
    setEditing(null);
    const fresh = createEmptyState({
      words: { D100: 0, D102: 20, D104: 0, ...(preset.initialWords ?? {}) },
      timers: { T1: { PT: 2000 }, T2: { PT: 2000 }, ...(preset.initialTimers ?? {}) },
      counters: { C1: { PV: 5 }, ...(preset.initialCounters ?? {}) },
    });
    stateRef.current = fresh;
    setSimState(fresh);
  };

  const addNetwork = () => {
    if (networks.length >= 6) return;
    playTap();
    const num = networks.length + 1;
    setNetworks((prev) => [
      ...prev,
      {
        id: nextId('net'),
        number: num,
        title: `Network ${num}`,
        elements: [
          { id: nextId('el'), kind: 'NO', address: 'I0.0', tag: 'IN' },
          { id: nextId('el'), kind: 'OUT', address: 'Q0.0', tag: 'OUT' },
        ],
      },
    ]);
  };

  const removeNetwork = (netIdx: number) => {
    if (networks.length <= 1) return;
    playTap();
    setEditing(null);
    setNetworks((prev) =>
      prev.filter((_, i) => i !== netIdx).map((n, i) => ({ ...n, number: i + 1, title: `Network ${i + 1}` }))
    );
  };

  const addElementToNetwork = (netIdx: number, opt: (typeof ADD_OPTIONS)[number]) => {
    playTap();
    setNetworks((prev) =>
      prev.map((net, i) => {
        if (i !== netIdx || net.elements.length >= 6) return net;
        const el: LadderElement = {
          id: nextId('el'),
          kind: opt.kind,
          address: opt.address,
          instanceName: opt.kind === 'TON' || opt.kind === 'TOF' || opt.kind === 'CTU' ? opt.address : undefined,
          operands: opt.operands ? { ...opt.operands } : undefined,
          tag: opt.address ?? opt.label,
        };
        return { ...net, elements: [...net.elements, el] };
      })
    );
  };

  const removeElement = (netIdx: number, elIdx: number) => {
    playTap();
    setEditing(null);
    setNetworks((prev) =>
      prev.map((net, i) =>
        i === netIdx ? { ...net, elements: net.elements.filter((_, j) => j !== elIdx) } : net
      )
    );
  };

  const updateElement = (netIdx: number, elIdx: number, patch: Partial<LadderElement>) => {
    setNetworks((prev) =>
      prev.map((net, i) =>
        i === netIdx
          ? {
              ...net,
              elements: net.elements.map((el, j) => (j === elIdx ? { ...el, ...patch } : el)),
            }
          : net
      )
    );
  };

  const toggleInput = (addr: string) => {
    const nextVal = !stateRef.current.bits[addr];
    playSwitchClick(nextVal);
    const next: PlcMemoryState = {
      ...stateRef.current,
      bits: { ...stateRef.current.bits, [addr]: nextVal },
    };
    stateRef.current = next;
    executeScan(0);
  };

  const setBit = (addr: string, val: boolean) => {
    if (Boolean(stateRef.current.bits[addr]) !== val) {
      playSwitchClick(val);
    }
    const next: PlcMemoryState = {
      ...stateRef.current,
      bits: { ...stateRef.current.bits, [addr]: val },
    };
    stateRef.current = next;
    executeScan(0);
  };

  const setWordD100 = (val: number) => {
    const next: PlcMemoryState = {
      ...stateRef.current,
      words: { ...stateRef.current.words, D100: val },
    };
    stateRef.current = next;
    executeScan(0);
  };

  const resetSim = () => {
    playTap();
    const fresh = buildInitialState();
    stateRef.current = fresh;
    setSimState(fresh);
    setScanResult(runScanCycle(program, fresh, 0));
  };

  const activeEl = editing ? networks[editing.netIdx]?.elements[editing.elIdx] : null;

  return (
    <div className="space-y-6 stage-enter">
      {/* Starter Template Strip + Export Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#777777] mr-1">
            Template:
          </span>
          {BUILDER_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                presetId === p.id
                  ? 'bg-[#100F3E] text-white'
                  : 'bg-[#F1F5F9] text-[#777777] hover:text-[#4B4B4B]'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
        {/* Left: Live Ladder View + HMI Designer + Clean Rung Editor */}
        <div className="space-y-5 min-w-0">
          <LadderDiagram program={program} state={simState} scanResult={scanResult} dark />
          <HmiDesignerPanel simState={simState} onToggleBit={toggleInput} onSetBit={setBit} />

          {/* Clean Network Composer */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#777777]">
                Editor Rangkaian ({networks.length}/6 Network)
              </h2>
              <button
                type="button"
                disabled={networks.length >= 6}
                onClick={addNetwork}
                className="btn-duo btn-duo-blue h-9 px-3.5 text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Rung
              </button>
            </div>

            {networks.map((net, netIdx) => (
              <div key={net.id} className="card-duo p-4 space-y-3 card-pop-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-[#100F3E]">
                    Network {net.number}
                  </span>
                  {networks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeNetwork(netIdx)}
                      aria-label={`Hapus Network ${net.number}`}
                      className="text-xs font-bold text-[#AFAFAF] hover:text-[#FF4B4B] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Hapus
                    </button>
                  )}
                </div>

                {/* Element chips */}
                <div className="flex flex-wrap items-center gap-2">
                  {net.elements.map((el, elIdx) => {
                    const isSelected = editing?.netIdx === netIdx && editing?.elIdx === elIdx;
                    const label =
                      el.kind === 'MOV'
                        ? `MOV ${el.operands?.SRC ?? 'K0'}→${el.operands?.DST ?? 'D100'}`
                        : el.kind === 'ADD'
                          ? `ADD ${el.operands?.IN1 ?? 'D100'}+${el.operands?.IN2 ?? 'K10'}→${el.operands?.DST ?? 'D104'}`
                          : el.kind === 'SUB'
                            ? `SUB ${el.operands?.IN1 ?? 'D100'}-${el.operands?.IN2 ?? 'D102'}→${el.operands?.DST ?? 'D104'}`
                            : el.kind === 'GEQ'
                              ? `GEQ ${el.operands?.IN1 ?? 'D100'}≥${el.operands?.IN2 ?? 'K80'}`
                              : el.kind === 'EQU'
                                ? `EQU ${el.operands?.IN1 ?? 'D100'}=${el.operands?.IN2 ?? 'K100'}`
                                : el.kind === 'TON' || el.kind === 'TOF'
                                  ? `${el.kind} ${el.address ?? 'T1'} ${el.operands?.PT ?? '2000'}ms`
                                  : el.kind === 'CTU'
                                    ? `CTU ${el.address ?? 'C1'} PV=${el.operands?.PV ?? '5'}`
                                    : `${el.kind} ${el.address ?? ''}`;
                    return (
                      <button
                        key={el.id}
                        type="button"
                        onClick={() => {
                          playTap();
                          setEditing(isSelected ? null : { netIdx, elIdx });
                        }}
                        className={`slot-snap px-3 py-1.5 rounded-xl border-2 font-mono text-xs font-extrabold cursor-pointer transition-colors ${
                          isSelected
                            ? 'border-[#1CB0F6] bg-[#E0F2FE] text-[#0369A1]'
                            : 'border-[#E5E5E5] bg-[#F8FAFC] text-[#100F3E] hover:border-[#1CB0F6]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Add instruction bar */}
                {net.elements.length < 6 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#F1F5F9]">
                    <span className="text-[11px] font-bold text-[#AFAFAF] mr-1">+ Tambah:</span>
                    {ADD_OPTIONS.map((opt) => (
                      <button
                        key={opt.kind}
                        type="button"
                        onClick={() => addElementToNetwork(netIdx, opt)}
                        className="px-2.5 py-1 rounded-lg bg-[#F1F5F9] hover:bg-[#100F3E] hover:text-white text-[11px] font-mono font-bold text-[#4B4B4B] transition-colors cursor-pointer"
                        title={opt.label}
                      >
                        {opt.code}
                      </button>
                    ))}
                  </div>
                )}

                {/* Focused Element Inspector */}
                {activeEl && editing?.netIdx === netIdx && (
                  <div className="p-3 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] flex flex-wrap items-center justify-between gap-3 text-xs card-pop-in">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-[#0369A1]">Ubah {activeEl.kind}:</span>
                      {['NO', 'NC', 'OUT', 'SET', 'RST'].includes(activeEl.kind) && (
                        <select
                          aria-label="Pilih alamat"
                          value={activeEl.address ?? 'I0.0'}
                          onChange={(e) =>
                            updateElement(editing.netIdx, editing.elIdx, {
                              address: e.target.value,
                              tag: e.target.value,
                            })
                          }
                          className="h-8 px-2 rounded-lg border border-[#BAE6FD] bg-white font-mono font-bold text-[#100F3E]"
                        >
                          {BIT_ADDRS.map((a) => (
                            <option key={a} value={a}>{a}</option>
                          ))}
                        </select>
                      )}
                      {(activeEl.kind === 'TON' || activeEl.kind === 'TOF') && (
                        <select
                          aria-label="Pilih waktu preset"
                          value={activeEl.operands?.PT ?? '2000'}
                          onChange={(e) =>
                            updateElement(editing.netIdx, editing.elIdx, {
                              operands: { ...activeEl.operands, PT: e.target.value },
                            })
                          }
                          className="h-8 px-2 rounded-lg border border-[#BAE6FD] bg-white font-mono font-bold text-[#100F3E]"
                        >
                          <option value="1000">1000 ms (1s)</option>
                          <option value="2000">2000 ms (2s)</option>
                          <option value="3000">3000 ms (3s)</option>
                          <option value="5000">5000 ms (5s)</option>
                        </select>
                      )}
                      {activeEl.kind === 'CTU' && (
                        <select
                          aria-label="Pilih preset counter"
                          value={activeEl.operands?.PV ?? '5'}
                          onChange={(e) =>
                            updateElement(editing.netIdx, editing.elIdx, {
                              operands: { ...activeEl.operands, PV: e.target.value },
                            })
                          }
                          className="h-8 px-2 rounded-lg border border-[#BAE6FD] bg-white font-mono font-bold text-[#100F3E]"
                        >
                          <option value="3">PV = 3</option>
                          <option value="5">PV = 5</option>
                          <option value="10">PV = 10</option>
                          <option value="20">PV = 20</option>
                        </select>
                      )}
                      {activeEl.kind === 'MOV' && (
                        <select
                          aria-label="Pilih nilai sumber"
                          value={activeEl.operands?.SRC ?? 'K100'}
                          onChange={(e) =>
                            updateElement(editing.netIdx, editing.elIdx, {
                              operands: { SRC: e.target.value, DST: 'D100' },
                            })
                          }
                          className="h-8 px-2 rounded-lg border border-[#BAE6FD] bg-white font-mono font-bold text-[#100F3E]"
                        >
                          <option value="K0">K0 → D100</option>
                          <option value="K50">K50 → D100</option>
                          <option value="K100">K100 → D100</option>
                          <option value="K150">K150 → D100</option>
                        </select>
                      )}
                      {(activeEl.kind === 'ADD' || activeEl.kind === 'SUB') && (
                        <select
                          aria-label="Pilih operan aritmatika"
                          value={activeEl.operands?.IN2 ?? (activeEl.kind === 'ADD' ? 'K10' : 'D102')}
                          onChange={(e) =>
                            updateElement(editing.netIdx, editing.elIdx, {
                              operands: { IN1: 'D100', IN2: e.target.value, DST: 'D104' },
                            })
                          }
                          className="h-8 px-2 rounded-lg border border-[#BAE6FD] bg-white font-mono font-bold text-[#100F3E]"
                        >
                          <option value="K10">D100 {activeEl.kind === 'ADD' ? '+' : '-'} 10 → D104</option>
                          <option value="K25">D100 {activeEl.kind === 'ADD' ? '+' : '-'} 25 → D104</option>
                          <option value="D102">D100 {activeEl.kind === 'ADD' ? '+' : '-'} D102 → D104</option>
                        </select>
                      )}
                      {(activeEl.kind === 'GEQ' || activeEl.kind === 'EQU') && (
                        <select
                          aria-label="Pilih batas perbandingan"
                          value={activeEl.operands?.IN2 ?? 'K80'}
                          onChange={(e) =>
                            updateElement(editing.netIdx, editing.elIdx, {
                              operands: { IN1: 'D100', IN2: e.target.value },
                            })
                          }
                          className="h-8 px-2 rounded-lg border border-[#BAE6FD] bg-white font-mono font-bold text-[#100F3E]"
                        >
                          <option value="K50">D100 {activeEl.kind === 'GEQ' ? '≥' : '='} 50</option>
                          <option value="K80">D100 {activeEl.kind === 'GEQ' ? '≥' : '='} 80</option>
                          <option value="K100">D100 {activeEl.kind === 'GEQ' ? '≥' : '='} 100</option>
                        </select>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeElement(editing.netIdx, editing.elIdx)}
                      className="text-[#FF4B4B] font-extrabold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Hapus
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Minimal Live I/O Control Deck */}
        <aside className="space-y-4 lg:sticky lg:top-20">
          <div className="card-duo p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold uppercase tracking-wider text-[#777777]">Scan CPU</span>
              <span className={`font-mono font-bold ${running ? 'text-[#58CC02]' : 'text-[#FF9600]'}`}>
                {running ? '● RUN' : '❚❚ PAUSE'} · #{simState.scanCount}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className={`btn-duo h-9 text-xs ${running ? 'btn-duo-neutral' : 'btn-duo-green'}`}
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {running ? 'Jeda' : 'Run'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  executeScan(100);
                }}
                className="btn-duo btn-duo-blue h-9 text-xs"
              >
                <SkipForward className="w-3.5 h-3.5" />
                Step
              </button>
              <button type="button" onClick={resetSim} className="btn-duo btn-duo-outline h-9 text-xs">
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="card-duo p-4 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#777777]">
              Saklar Input
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {INPUT_SWITCHES.map((addr) => {
                const on = Boolean(simState.bits[addr]);
                return (
                  <button
                    key={addr}
                    type="button"
                    onClick={() => toggleInput(addr)}
                    className={`btn-duo h-11 flex-col gap-0 text-[11px] font-mono ${
                      on ? 'btn-duo-green' : 'btn-duo-neutral'
                    }`}
                  >
                    <span>{addr}</span>
                    <span className="text-[10px] opacity-85">{on ? '1' : '0'}</span>
                  </button>
                );
              })}
            </div>
            <div className="pt-2 border-t border-[#E5E5E5] space-y-1">
              <div className="flex justify-between text-xs font-mono font-bold">
                <label htmlFor="builder-d100" className="text-[#777777]">Register D100</label>
                <span className="text-[#100F3E] tabular-nums">{simState.words.D100 ?? 0}</span>
              </div>
              <input
                id="builder-d100"
                type="range"
                min={0}
                max={200}
                step={5}
                value={simState.words.D100 ?? 0}
                onChange={(e) => setWordD100(Number(e.target.value))}
                className="w-full accent-[#1CB0F6]"
              />
            </div>
          </div>

          <div className="card-duo p-4 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#777777]">
              Output & Timer
            </h3>
            <div className="grid grid-cols-4 gap-2">
              {OUTPUT_LAMPS.map((addr) => {
                const on = Boolean(simState.bits[addr]);
                return (
                  <div
                    key={addr}
                    className={`p-2 rounded-xl border text-center font-mono text-[11px] font-extrabold transition-all ${
                      on
                        ? 'bg-[#DCFCE7] border-[#58CC02] text-[#166534] correct-burst'
                        : 'bg-[#F8FAFC] border-[#E5E5E5] text-[#AFAFAF]'
                    }`}
                  >
                    {addr}
                    <div className="text-[10px]">{on ? 'ON' : 'OFF'}</div>
                  </div>
                );
              })}
            </div>
            {simState.timers.T1 && (
              <div className="text-xs font-mono flex justify-between pt-2 border-t border-[#E5E5E5]">
                <span className="text-[#777777]">T1 ET/PT</span>
                <span className="font-bold text-[#100F3E] tabular-nums">
                  {simState.timers.T1.ET} / {simState.timers.T1.PT} ms
                </span>
              </div>
            )}
            {simState.timers.T2 && (
              <div className="text-xs font-mono flex justify-between">
                <span className="text-[#777777]">T2 (TOF) ET/PT</span>
                <span className="font-bold text-[#100F3E] tabular-nums">
                  {simState.timers.T2.ET} / {simState.timers.T2.PT} ms
                </span>
              </div>
            )}
            {simState.counters.C1 && (
              <div className="text-xs font-mono flex justify-between">
                <span className="text-[#777777]">C1 (CTU) CV/PV</span>
                <span className="font-bold text-[#100F3E] tabular-nums">
                  {simState.counters.C1.CV} / {simState.counters.C1.PV}
                </span>
              </div>
            )}
            <div className="text-xs font-mono flex justify-between pt-2 border-t border-[#E5E5E5]">
              <span className="text-[#777777]">D102 / D104</span>
              <span className="font-bold text-[#100F3E] tabular-nums">
                {simState.words.D102 ?? 0} / {simState.words.D104 ?? 0}
              </span>
            </div>
          </div>
        </aside>
      </div>
      <LadderExportModal open={exportOpen} program={program} onClose={() => setExportOpen(false)} />
    </div>
  );
}
