import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Zap } from 'lucide-react';
import { createEmptyState, runScanCycle } from '../../engine/plcEngine';
import { playRelayClick, playSwitchClick } from '../../engine/soundEngine';
import type { LadderProgram, PlcMemoryState, ScanResult } from '../../types/plc';
import type { LadderChallenge } from '../../types/practice';

interface BlankChallengeLiveStageProps {
  challenge: LadderChallenge;
  program: LadderProgram;
  hasMissingSlots: boolean;
  validationPassed: boolean | null;
  onScanUpdate?: (state: PlcMemoryState, scanResult: ScanResult) => void;
}

type SceneKind =
  | 'motor'
  | 'press'
  | 'latch'
  | 'interlock'
  | 'timer'
  | 'mov'
  | 'comparator'
  | 'math'
  | 'mode';

function detectSceneKind(challenge: LadderChallenge): SceneKind {
  const txt = `${challenge.id} ${challenge.title} ${challenge.goal}`.toLowerCase();
  const kinds = new Set(challenge.palette.map((p) => p.kind));

  if (txt.includes('interlock') || txt.includes('lawan') || txt.includes('forward') || txt.includes('reverse')) {
    return 'interlock';
  }
  if (txt.includes('dua tangan') || txt.includes('two-hand') || txt.includes('press') || txt.includes('seri and')) {
    return 'press';
  }
  if (kinds.has('TON') || kinds.has('TOF') || kinds.has('RTO') || txt.includes('timer') || txt.includes('tunda')) {
    return 'timer';
  }
  if (kinds.has('SET') && kinds.has('RST') && (txt.includes('latch') || txt.includes('alarm') || txt.includes('kunci'))) {
    return 'latch';
  }
  if (txt.includes('penjumlahan') || txt.includes('add') || txt.includes('sub') || txt.includes('mul') || txt.includes('akumulasi')) {
    return 'math';
  }
  if (txt.includes('mode') || (kinds.has('EQU') && !txt.includes('batas atas') && !txt.includes('geq'))) {
    return 'mode';
  }
  if (kinds.has('GEQ') || kinds.has('LEQ') || txt.includes('batas atas') || txt.includes('alarm suhu') || txt.includes('tangki') || txt.includes('level')) {
    return 'comparator';
  }
  if (kinds.has('MOV') || txt.includes('transfer') || txt.includes('konstanta') || txt.includes('resep')) {
    return 'mov';
  }
  return 'motor';
}

function collectAddresses(challenge: LadderChallenge) {
  const inputs = new Set<string>();
  const outputs = new Set<string>();
  const words = new Set<string>();
  const timers = new Set<string>();

  const classifyBit = (addr?: string) => {
    if (!addr || addr === '?') return;
    if (/^I\d/i.test(addr)) inputs.add(addr.toUpperCase());
    else if (/^(Q|M|Y)\d/i.test(addr)) outputs.add(addr.toUpperCase());
  };

  for (const net of challenge.networks) {
    for (const el of net.elements) {
      classifyBit(el.address);
      if (el.instanceName && /^T/i.test(el.instanceName)) timers.add(el.instanceName.toUpperCase());
      if (el.operands) {
        for (const v of Object.values(el.operands)) {
          if (/^(D|MW|VW|R)\d+/i.test(v)) words.add(v.toUpperCase());
        }
      }
    }
  }
  const expectedIds = new Set(challenge.slots.map((s) => s.expectedOptionId));
  for (const opt of challenge.palette) {
    if (!expectedIds.has(opt.id)) continue;
    classifyBit(opt.address);
    if (opt.kind === 'TON' || opt.kind === 'TOF' || opt.kind === 'RTO') {
      if (opt.address) timers.add(opt.address.toUpperCase());
    }
    if (opt.operands) {
      for (const v of Object.values(opt.operands)) {
        if (/^(D|MW|VW|R)\d+/i.test(v)) words.add(v.toUpperCase());
      }
    }
  }
  for (const vec of challenge.testVectors) {
    if (vec.bits) Object.keys(vec.bits).forEach((k) => classifyBit(k));
    if (vec.expectBits) Object.keys(vec.expectBits).forEach((k) => classifyBit(k));
    if (vec.words) Object.keys(vec.words).forEach((k) => words.add(k.toUpperCase()));
    if (vec.expectWords) Object.keys(vec.expectWords).forEach((k) => words.add(k.toUpperCase()));
  }
  if (challenge.initialWords) Object.keys(challenge.initialWords).forEach((k) => words.add(k.toUpperCase()));
  if (challenge.initialTimers) Object.keys(challenge.initialTimers).forEach((k) => timers.add(k.toUpperCase()));

  // Also ensure interlock secondary output can be manually toggled as simulated field/opponent state
  return {
    inputs: Array.from(inputs).sort().slice(0, 4),
    outputs: Array.from(outputs).sort().slice(0, 3),
    words: Array.from(words).sort().slice(0, 3),
    timers: Array.from(timers).sort().slice(0, 1),
  };
}

function extractNumberTarget(challenge: LadderChallenge): number {
  const m = `${challenge.title} ${challenge.goal}`.match(/\b(\d{1,3})\b/);
  return m ? Number(m[1]) : 100;
}

export function BlankChallengeLiveStage({
  challenge,
  program,
  hasMissingSlots,
  validationPassed,
  onScanUpdate,
}: BlankChallengeLiveStageProps) {
  const sceneKind = useMemo(() => detectSceneKind(challenge), [challenge]);
  const addrs = useMemo(() => collectAddresses(challenge), [challenge]);
  const targetNum = useMemo(() => extractNumberTarget(challenge), [challenge]);

  const primaryOut = addrs.outputs[0] ?? 'Q0.0';
  const secondaryOut = addrs.outputs[1] ?? (primaryOut === 'Q0.0' ? 'Q0.1' : 'Q0.0');
  const primaryIn = addrs.inputs[0] ?? 'I0.0';
  const secondaryIn = addrs.inputs[1] ?? 'I0.1';
  const primaryWord = addrs.words[0] ?? 'D100';
  const secondWord = addrs.words[1] ?? 'D102';
  const dstWord = addrs.words[2] ?? addrs.words[0] ?? 'D104';
  const primaryTimer = addrs.timers[0] ?? 'T1';

  const makeInitialState = useCallback(
    () =>
      createEmptyState({
        bits: { ...(challenge.initialBits ?? {}) },
        words: { ...(challenge.initialWords ?? {}) },
        timers: { ...(challenge.initialTimers ?? {}) },
        counters: { ...(challenge.initialCounters ?? {}) },
      }),
    [challenge]
  );

  const [running, setRunning] = useState(true);
  const [simState, setSimState] = useState<PlcMemoryState>(makeInitialState);
  const [activeVectorIdx, setActiveVectorIdx] = useState<number | null>(null);

  const stateRef = useRef<PlcMemoryState>(simState);
  const programRef = useRef<LadderProgram>(program);
  const prevOutRef = useRef<string>('');
  const onScanUpdateRef = useRef(onScanUpdate);

  useEffect(() => {
    programRef.current = program;
  }, [program]);
  useEffect(() => {
    onScanUpdateRef.current = onScanUpdate;
  }, [onScanUpdate]);

  // Reset PLC memory cleanly when switching challenge
  useEffect(() => {
    const fresh = makeInitialState();
    stateRef.current = fresh;
    prevOutRef.current = '';
    setSimState(fresh);
    setActiveVectorIdx(null);
    setRunning(true);
    const res = runScanCycle(programRef.current, fresh, 0);
    onScanUpdateRef.current?.(res.nextState, res);
  }, [challenge.id, makeInitialState]);

  const executeTick = useCallback(
    (dtMs: number) => {
      const res = runScanCycle(programRef.current, stateRef.current, dtMs);
      const snap = addrs.outputs.map((o) => (res.nextState.bits[o] ? '1' : '0')).join('');
      if (prevOutRef.current && snap !== prevOutRef.current) {
        const gained = snap.split('').some((c, i) => c === '1' && prevOutRef.current[i] === '0');
        playRelayClick(gained);
      }
      prevOutRef.current = snap;
      stateRef.current = res.nextState;
      setSimState(res.nextState);
      onScanUpdateRef.current?.(res.nextState, res);
    },
    [addrs.outputs]
  );

  // Re-evaluate instantaneously when user picks a blank slot option
  useEffect(() => {
    executeTick(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [program]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => executeTick(120), 120);
    return () => window.clearInterval(id);
  }, [running, executeTick]);

  // ---------------- 60fps requestAnimationFrame Physics Refs ----------------
  const rotorRef = useRef<SVGGElement | null>(null);
  const rpmTextRef = useRef<SVGTextElement | null>(null);
  const pressRamRef = useRef<SVGGElement | null>(null);
  const beaconConeRef = useRef<SVGPolygonElement | null>(null);
  const beaconCoreRef = useRef<SVGCircleElement | null>(null);
  const box1Ref = useRef<SVGRectElement | null>(null);
  const box2Ref = useRef<SVGRectElement | null>(null);
  const wavePathRef = useRef<SVGPathElement | null>(null);
  const bubble1Ref = useRef<SVGCircleElement | null>(null);
  const bubble2Ref = useRef<SVGCircleElement | null>(null);
  const packetRef = useRef<SVGGElement | null>(null);
  const flowDashRef = useRef<SVGLineElement | null>(null);

  const liveBitsRef = useRef(simState.bits);
  const liveWordsRef = useRef(simState.words);
  useEffect(() => {
    liveBitsRef.current = simState.bits;
    liveWordsRef.current = simState.words;
  }, [simState]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let angle = 0;
    let rpm = 0;
    let ramY = 0;
    let boxX = 0;
    let phase = 0;
    let packetT = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      phase += dt;

      const outOn = Boolean(liveBitsRef.current[primaryOut]);
      const out2On = Boolean(liveBitsRef.current[secondaryOut]);
      const wordVal = liveWordsRef.current[primaryWord] ?? 0;

      // Motor rotor inertia physics
      const targetRpm = outOn ? 1480 : 0;
      rpm += (targetRpm - rpm) * Math.min(1, dt * (outOn ? 2.6 : 1.7));
      if (rpm < 2 && !outOn) rpm = 0;
      angle = (angle + rpm * 0.42 * dt) % 360;
      if (rotorRef.current) {
        rotorRef.current.setAttribute('transform', `rotate(${angle.toFixed(1)} 332 82)`);
      }
      if (rpmTextRef.current) {
        rpmTextRef.current.textContent = `${Math.round(rpm)} RPM`;
      }

      // Hydraulic press ram descent/retract (kisses top of workpiece cleanly)
      const targetRam = outOn ? 32 : 0;
      ramY += (targetRam - ramY) * Math.min(1, dt * (outOn ? 8 : 5));
      if (pressRamRef.current) {
        pressRamRef.current.setAttribute('transform', `translate(0, ${ramY.toFixed(1)})`);
      }

      // Rotating siren beacon cone
      if (beaconConeRef.current) {
        if (outOn) {
          const swing = Math.sin(phase * 7) * 48;
          beaconConeRef.current.setAttribute('transform', `rotate(${swing.toFixed(1)} 320 74)`);
          beaconConeRef.current.setAttribute('opacity', (0.35 + Math.abs(Math.sin(phase * 9)) * 0.35).toFixed(2));
        } else {
          beaconConeRef.current.setAttribute('opacity', '0');
        }
      }
      if (beaconCoreRef.current) {
        beaconCoreRef.current.setAttribute('fill', outOn ? (Math.sin(phase * 10) > 0 ? '#FF4B4B' : '#FF9600') : '#334155');
      }

      // Conveyor boxes
      if (outOn) {
        boxX = (boxX + dt * 92) % 310;
      }
      if (box1Ref.current) {
        box1Ref.current.setAttribute('x', (78 + boxX).toFixed(1));
      }
      if (box2Ref.current) {
        box2Ref.current.setAttribute('x', (78 + ((boxX + 155) % 310)).toFixed(1));
      }

      // Liquid tank animated surface wave + rising bubbles
      const maxRef = Math.max(targetNum * 1.4, 100);
      const fillPct = Math.max(0.08, Math.min(0.95, wordVal / maxRef));
      const topY = 138 - fillPct * 102;
      if (wavePathRef.current) {
        const w1 = Math.sin(phase * 3.8) * 3.5;
        const w2 = Math.cos(phase * 4.2) * 3.5;
        const d = `M 250 ${topY.toFixed(1)} Q 285 ${(topY + w1).toFixed(1)} 320 ${topY.toFixed(1)} T 390 ${(topY + w2).toFixed(1)} L 390 142 L 250 142 Z`;
        wavePathRef.current.setAttribute('d', d);
      }
      if (bubble1Ref.current) {
        const by = 138 - ((phase * 42) % Math.max(12, 138 - topY));
        bubble1Ref.current.setAttribute('cy', by.toFixed(1));
        bubble1Ref.current.setAttribute('opacity', fillPct > 0.15 ? '0.65' : '0');
      }
      if (bubble2Ref.current) {
        const by = 138 - (((phase * 35) + 34) % Math.max(12, 138 - topY));
        bubble2Ref.current.setAttribute('cy', by.toFixed(1));
        bubble2Ref.current.setAttribute('opacity', fillPct > 0.15 ? '0.5' : '0');
      }

      // Traveling MOV data packet
      if (packetRef.current) {
        if (Boolean(liveBitsRef.current[primaryIn]) || out2On || wordVal > 0) {
          packetT = (packetT + dt * 1.1) % 1;
          const px = 166 + packetT * 238;
          packetRef.current.setAttribute('transform', `translate(${px.toFixed(1)}, 78)`);
          packetRef.current.setAttribute('opacity', '1');
        } else {
          packetRef.current.setAttribute('opacity', '0');
        }
      }

      // Subtle dashed pipe flow
      if (flowDashRef.current) {
        flowDashRef.current.setAttribute('stroke-dashoffset', (-(phase * 48)).toFixed(1));
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [primaryIn, primaryOut, primaryWord, secondaryOut, targetNum]);

  const toggleBit = (addr: string) => {
    const nextVal = !stateRef.current.bits[addr];
    playSwitchClick(nextVal);
    setActiveVectorIdx(null);
    stateRef.current = {
      ...stateRef.current,
      bits: { ...stateRef.current.bits, [addr]: nextVal },
    };
    executeTick(0);
  };

  const setWord = (addr: string, val: number) => {
    setActiveVectorIdx(null);
    stateRef.current = {
      ...stateRef.current,
      words: { ...stateRef.current.words, [addr]: val },
    };
    executeTick(0);
  };

  const applyVector = (idx: number) => {
    const vec = challenge.testVectors[idx];
    if (!vec) return;
    playSwitchClick(true);
    setActiveVectorIdx(idx);
    stateRef.current = {
      ...stateRef.current,
      bits: { ...stateRef.current.bits, ...(vec.bits ?? {}) },
      words: { ...stateRef.current.words, ...(vec.words ?? {}) },
    };
    const steps = vec.steps ?? 1;
    const dt = vec.dtMs ?? 120;
    for (let s = 0; s < steps; s++) {
      executeTick(dt);
    }
  };

  const resetSim = () => {
    playSwitchClick(false);
    const fresh = makeInitialState();
    stateRef.current = fresh;
    prevOutRef.current = '';
    setSimState(fresh);
    setActiveVectorIdx(null);
    executeTick(0);
  };

  const outOn = Boolean(simState.bits[primaryOut]);
  const out2On = Boolean(simState.bits[secondaryOut]);
  const conflict = sceneKind === 'interlock' && outOn && out2On;
  const wordVal = simState.words[primaryWord] ?? 0;
  const word2Val = simState.words[secondWord] ?? 0;
  const dstVal = simState.words[dstWord] ?? 0;
  const timerObj = simState.timers[primaryTimer] ?? { ET: 0, PT: 2000, Q: false };
  const timerPct = Math.max(0, Math.min(100, Math.round((timerObj.ET / Math.max(1, timerObj.PT)) * 100)));

  const sliderMax = Math.max(targetNum * 1.5, wordVal + 20, sceneKind === 'mode' ? 6 : 150);

  return (
    <div
      className="rounded-2xl border-2 overflow-hidden transition-colors card-pop-in"
      style={{
        backgroundColor: '#0F172A',
        borderColor: conflict
          ? '#FF4B4B'
          : validationPassed === true
            ? '#58CC02'
            : hasMissingSlots
              ? '#334155'
              : '#1CB0F6',
      }}
    >
      {/* Top Status & Controls Bar */}
      <div className="px-4 py-2.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{
              backgroundColor: conflict ? '#FF4B4B' : outOn ? '#58CC02' : running ? '#1CB0F6' : '#FF9600',
              boxShadow: outOn ? '0 0 10px #58CC02' : conflict ? '0 0 12px #FF4B4B' : 'none',
            }}
          />
          <span className="font-extrabold uppercase tracking-wider text-sky-300">
            Simulasi Live Kasus Nyata
          </span>
          {hasMissingSlots && (
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px]">
              Rung belum lengkap
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 tabular-nums mr-1">Scan #{simState.scanCount}</span>
          <button
            type="button"
            onClick={() => {
              playSwitchClick(!running);
              setRunning((r) => !r);
            }}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            {running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {running ? 'Jeda' : 'Run'}
          </button>
          <button
            type="button"
            onClick={resetSim}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>
      </div>

      {/* Live 2D Industrial Machine Canvas */}
      <div className="p-2 flex justify-center">
        <svg viewBox="0 0 640 176" className="w-full h-auto max-h-[210px]" role="img" aria-label={`Simulasi live ${challenge.title}`}>
          <defs>
            <pattern id="blank-stage-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="640" height="176" fill="url(#blank-stage-grid)" />
          <line x1="20" y1="158" x2="620" y2="158" stroke="#334155" strokeWidth="2" />

          {/* 1. MOTOR / START-STOP SCENE */}
          {sceneKind === 'motor' && (
            <g>
              <rect x="52" y="34" width="144" height="96" rx="14" fill="#1E293B" stroke={outOn ? '#58CC02' : '#475569'} strokeWidth="2.5" />
              <text x="124" y="56" textAnchor="middle" fill="#94A3B8" fontSize="10" fontWeight="900" fontFamily="monospace">KONTAKTOR {primaryOut}</text>
              <rect x="78" y="68" width="92" height="32" rx="8" fill={outOn ? '#58CC02' : '#334155'} />
              <text x="124" y="88" textAnchor="middle" fill={outOn ? '#0F172A' : '#CBD5E1'} fontSize="11" fontWeight="900" fontFamily="monospace">
                {outOn ? 'TERTARIK' : 'LEPAS'}
              </text>
              <line x1="196" y1="62" x2="274" y2="62" stroke={outOn ? '#FF4B4B' : '#475569'} strokeWidth="3.5" strokeDasharray={outOn ? '8 5' : 'none'} className={outOn ? 'ladder-flow-active' : ''} />
              <line x1="196" y1="82" x2="274" y2="82" stroke={outOn ? '#FF9600' : '#475569'} strokeWidth="3.5" strokeDasharray={outOn ? '8 5' : 'none'} className={outOn ? 'ladder-flow-active' : ''} />
              <line x1="196" y1="102" x2="274" y2="102" stroke={outOn ? '#1CB0F6' : '#475569'} strokeWidth="3.5" strokeDasharray={outOn ? '8 5' : 'none'} className={outOn ? 'ladder-flow-active' : ''} />

              <circle cx="332" cy="82" r="52" fill="#1E293B" stroke={outOn ? '#58CC02' : '#475569'} strokeWidth="4" />
              <g ref={rotorRef}>
                {[0, 60, 120, 180, 240, 300].map((a) => (
                  <rect key={a} x="327" y="42" width="10" height="32" rx="4" fill={outOn ? '#58CC02' : '#64748B'} transform={`rotate(${a} 332 82)`} />
                ))}
                <circle cx="332" cy="82" r="14" fill="#0F172A" stroke="#E2E8F0" strokeWidth="3" />
              </g>
              <text ref={rpmTextRef} x="332" y="151" textAnchor="middle" fill={outOn ? '#58CC02' : '#94A3B8'} fontSize="12" fontWeight="900" fontFamily="monospace">0 RPM</text>

              <rect x="444" y="34" width="142" height="96" rx="14" fill="#1E293B" stroke="#334155" strokeWidth="2" />
              <circle cx="484" cy="64" r="14" fill={outOn ? '#58CC02' : '#334155'} />
              <text x="512" y="69" fill={outOn ? '#58CC02' : '#64748B'} fontSize="12" fontWeight="900" fontFamily="monospace">RUN</text>
              <circle cx="484" cy="102" r="14" fill={!outOn ? '#FF4B4B' : '#334155'} />
              <text x="512" y="107" fill={!outOn ? '#FF4B4B' : '#64748B'} fontSize="12" fontWeight="900" fontFamily="monospace">STOP</text>
            </g>
          )}

          {/* 2. TWO-HAND SAFETY PRESS SCENE */}
          {sceneKind === 'press' && (
            <g>
              {/* Left & Right Hand Indicator Towers */}
              <rect x="64" y="54" width="96" height="84" rx="14" fill="#1E293B" stroke={simState.bits[primaryIn] ? '#58CC02' : '#475569'} strokeWidth="2.5" />
              <circle cx="112" cy="84" r="16" fill={simState.bits[primaryIn] ? '#58CC02' : '#334155'} />
              <text x="112" y="122" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="900" fontFamily="monospace">KIRI {primaryIn}</text>

              <rect x="480" y="54" width="96" height="84" rx="14" fill="#1E293B" stroke={simState.bits[secondaryIn] ? '#58CC02' : '#475569'} strokeWidth="2.5" />
              <circle cx="528" cy="84" r="16" fill={simState.bits[secondaryIn] ? '#58CC02' : '#334155'} />
              <text x="528" y="122" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="900" fontFamily="monospace">KANAN {secondaryIn}</text>

              {/* Press Frame & Hydraulic Ram */}
              <rect x="220" y="18" width="200" height="18" rx="6" fill="#475569" />
              <rect x="234" y="36" width="14" height="122" fill="#334155" />
              <rect x="392" y="36" width="14" height="122" fill="#334155" />
              <g ref={pressRamRef}>
                <rect x="304" y="36" width="32" height="36" fill="#94A3B8" />
                <rect x="262" y="70" width="116" height="24" rx="6" fill={outOn ? '#58CC02' : '#FF9600'} stroke="#FFFFFF" strokeWidth="1.5" />
                <text x="320" y="86" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="900" fontFamily="monospace">
                  {outOn ? 'PRESS!' : 'SIAGA'}
                </text>
              </g>
              {/* Anvil & Workpiece */}
              <rect x="268" y="138" width="104" height="20" rx="5" fill="#64748B" />
              <rect x="292" y="126" width="56" height="14" rx="3" fill="#38BDF8" />
              <line x1="160" y1="84" x2="234" y2="84" stroke={simState.bits[primaryIn] ? '#58CC02' : '#334155'} strokeWidth="3" strokeDasharray={simState.bits[primaryIn] ? '7 5' : 'none'} className={simState.bits[primaryIn] ? 'ladder-flow-active' : ''} />
              <line x1="406" y1="84" x2="480" y2="84" stroke={simState.bits[secondaryIn] ? '#58CC02' : '#334155'} strokeWidth="3" strokeDasharray={simState.bits[secondaryIn] ? '7 5' : 'none'} className={simState.bits[secondaryIn] ? 'ladder-flow-active' : ''} />
            </g>
          )}

          {/* 3. SET/RST ALARM LATCH SCENE */}
          {sceneKind === 'latch' && (
            <g>
              <polygon ref={beaconConeRef} points="320,74 224,14 416,14" fill="#FF9600" opacity="0" />
              <rect x="282" y="102" width="76" height="56" rx="8" fill="#334155" stroke="#64748B" strokeWidth="2" />
              <circle ref={beaconCoreRef} cx="320" cy="74" r="30" fill="#334155" stroke="#FFFFFF" strokeWidth="3" />
              <text x="320" y="134" textAnchor="middle" fill={outOn ? '#FDE68A' : '#94A3B8'} fontSize="11" fontWeight="900" fontFamily="monospace">
                {outOn ? 'TERKUNCI' : 'AMAN'}
              </text>

              {/* SET/RST mechanical latch indicator */}
              <rect x="74" y="48" width="134" height="72" rx="14" fill="#1E293B" stroke={simState.bits[primaryIn] ? '#58CC02' : '#475569'} strokeWidth="2.5" />
              <text x="141" y="76" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontWeight="900" fontFamily="monospace">TRIGGER SET</text>
              <text x="141" y="98" textAnchor="middle" fill={simState.bits[primaryIn] ? '#58CC02' : '#94A3B8'} fontSize="13" fontWeight="900" fontFamily="monospace">{primaryIn} = {simState.bits[primaryIn] ? '1' : '0'}</text>

              <rect x="432" y="48" width="134" height="72" rx="14" fill="#1E293B" stroke={simState.bits[secondaryIn] ? '#FF9600' : '#475569'} strokeWidth="2.5" />
              <text x="499" y="76" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="900" fontFamily="monospace">TOMBOL RESET</text>
              <text x="499" y="98" textAnchor="middle" fill={simState.bits[secondaryIn] ? '#FF9600' : '#94A3B8'} fontSize="13" fontWeight="900" fontFamily="monospace">{secondaryIn} = {simState.bits[secondaryIn] ? '1' : '0'}</text>
            </g>
          )}

          {/* 4. CROSS-INTERLOCK SCENE */}
          {sceneKind === 'interlock' && (
            <g>
              {/* Left Actuator */}
              <rect x="88" y="34" width="144" height="92" rx="16" fill="#1E293B" stroke={conflict ? '#FF4B4B' : outOn ? '#58CC02' : '#475569'} strokeWidth="3" />
              <text x="160" y="66" textAnchor="middle" fill="#E2E8F0" fontSize="12" fontWeight="900" fontFamily="monospace">{primaryOut}</text>
              <text x="160" y="96" textAnchor="middle" fill={conflict ? '#FF4B4B' : outOn ? '#58CC02' : '#64748B'} fontSize="14" fontWeight="900" fontFamily="monospace">
                {outOn ? 'AKTIF' : 'OFF'}
              </text>

              {/* Right Actuator */}
              <rect x="408" y="34" width="144" height="92" rx="16" fill="#1E293B" stroke={conflict ? '#FF4B4B' : out2On ? '#1CB0F6' : '#475569'} strokeWidth="3" />
              <text x="480" y="66" textAnchor="middle" fill="#E2E8F0" fontSize="12" fontWeight="900" fontFamily="monospace">{secondaryOut}</text>
              <text x="480" y="96" textAnchor="middle" fill={conflict ? '#FF4B4B' : out2On ? '#1CB0F6' : '#64748B'} fontSize="14" fontWeight="900" fontFamily="monospace">
                {out2On ? 'AKTIF' : 'OFF'}
              </text>

              {/* Mechanical Seesaw Interlock Bar */}
              <g
                transform={`rotate(${conflict ? 0 : outOn ? -11 : out2On ? 11 : 0} 320 80)`}
                style={{ transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1)' }}
              >
                <rect x="234" y="72" width="172" height="16" rx="8" fill={conflict ? '#FF4B4B' : '#F59E0B'} />
                <circle cx="320" cy="80" r="10" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2.5" />
              </g>
              <text x="320" y="144" textAnchor="middle" fill={conflict ? '#FF4B4B' : '#94A3B8'} fontSize="11" fontWeight="900" fontFamily="monospace">
                {conflict ? '⚠ BAHAYA! KONFLIK BERSAMAAN!' : 'PALANG INTERLOCK MEKANIK AMAN'}
              </text>
            </g>
          )}

          {/* 5. TIMER TON DELAY CONVEYOR SCENE */}
          {sceneKind === 'timer' && (
            <g>
              {/* Conveyor belt */}
              <rect x="64" y="102" width="380" height="28" rx="14" fill="#1E293B" stroke={outOn ? '#58CC02' : '#475569'} strokeWidth="3" />
              <line x1="88" y1="116" x2="420" y2="116" stroke={outOn ? '#58CC02' : '#64748B'} strokeWidth="3" strokeDasharray="10 8" className={outOn ? 'ladder-flow-active' : ''} />
              {[86, 174, 262, 350, 422].map((cx) => (
                <circle key={cx} cx={cx} cy="116" r="9" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
              ))}
              <rect ref={box1Ref} x="78" y="64" width="44" height="38" rx="7" fill="#FF9600" stroke="#FDE68A" strokeWidth="2" />
              <rect ref={box2Ref} x="234" y="70" width="38" height="32" rx="7" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="2" />

              {/* Timer progress bar panel */}
              <rect x="468" y="34" width="140" height="96" rx="14" fill="#1E293B" stroke={timerObj.Q ? '#58CC02' : '#FF9600'} strokeWidth="2.5" />
              <text x="538" y="58" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="900" fontFamily="monospace">{primaryTimer} TON</text>
              <rect x="486" y="72" width="104" height="16" rx="8" fill="#0F172A" />
              <rect x="486" y="72" width={Math.round((timerPct / 100) * 104)} height="16" rx="8" fill={timerObj.Q ? '#58CC02' : '#FF9600'} style={{ transition: 'width 0.12s linear' }} />
              <text x="538" y="112" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900" fontFamily="monospace">
                {(timerObj.ET / 1000).toFixed(1)} / {(timerObj.PT / 1000).toFixed(1)}s
              </text>
            </g>
          )}

          {/* 6. MOV DATA TRANSFER SCENE */}
          {sceneKind === 'mov' && (
            <g>
              <rect x="48" y="42" width="128" height="88" rx="14" fill="#1E293B" stroke="#1CB0F6" strokeWidth="2.5" />
              <text x="112" y="70" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontWeight="900" fontFamily="monospace">SUMBER CONST</text>
              <text x="112" y="106" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900" fontFamily="monospace">K{targetNum}</text>

              <line ref={flowDashRef} x1="176" y1="86" x2="432" y2="86" stroke={simState.bits[primaryIn] ? '#58CC02' : '#475569'} strokeWidth="4" strokeDasharray="10 7" />
              <g ref={packetRef} opacity="0">
                <rect x="-18" y="-12" width="36" height="24" rx="6" fill="#FF9600" stroke="#FDE68A" strokeWidth="2" />
                <text x="0" y="4" textAnchor="middle" fill="#0F172A" fontSize="9" fontWeight="900" fontFamily="monospace">MOV</text>
              </g>

              <rect x="432" y="42" width="158" height="88" rx="14" fill="#1E293B" stroke={wordVal === targetNum ? '#58CC02' : '#475569'} strokeWidth="3" />
              <text x="511" y="70" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontWeight="900" fontFamily="monospace">REGISTER {primaryWord}</text>
              <text x="511" y="108" textAnchor="middle" fill={wordVal === targetNum ? '#58CC02' : '#FFFFFF'} fontSize="24" fontWeight="900" fontFamily="monospace">{wordVal}</text>
            </g>
          )}

          {/* 7. COMPARATOR GEQ / LEQ TANK ALARM SCENE */}
          {sceneKind === 'comparator' && (
            <g>
              {/* Liquid tank */}
              <rect x="246" y="30" width="148" height="116" rx="14" fill="#0B1220" stroke={outOn ? '#FF4B4B' : '#38BDF8'} strokeWidth="3" />
              <path ref={wavePathRef} d="M 250 110 L 390 110 L 390 142 L 250 142 Z" fill={outOn ? '#FF4B4B' : '#0EA5E9'} opacity="0.72" />
              <circle ref={bubble1Ref} cx="288" cy="128" r="4" fill="#FFFFFF" opacity="0" />
              <circle ref={bubble2Ref} cx="348" cy="120" r="3" fill="#FFFFFF" opacity="0" />
              {/* Setpoint threshold line */}
              {(() => {
                const spY = 138 - Math.min(0.95, targetNum / Math.max(targetNum * 1.4, 100)) * 102;
                return (
                  <g>
                    <line x1="236" y1={spY} x2="404" y2={spY} stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="6 4" />
                    <text x="412" y={spY + 4} fill="#F59E0B" fontSize="10" fontWeight="900" fontFamily="monospace">SP {targetNum}</text>
                  </g>
                );
              })()}
              <text x="320" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="900" fontFamily="monospace">{wordVal}</text>

              {/* Alarm lamp */}
              <rect x="478" y="48" width="110" height="78" rx="14" fill="#1E293B" stroke={outOn ? '#FF4B4B' : '#475569'} strokeWidth="2.5" />
              <circle cx="533" cy="78" r="16" fill={outOn ? '#FF4B4B' : '#334155'} />
              <text x="533" y="114" textAnchor="middle" fill={outOn ? '#FF4B4B' : '#94A3B8'} fontSize="10" fontWeight="900" fontFamily="monospace">
                {outOn ? `ALARM ${primaryOut}` : `${primaryOut} AMAN`}
              </text>
              <text x="140" y="92" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontWeight="900" fontFamily="monospace">{primaryWord} = {wordVal}</text>
            </g>
          )}

          {/* 8. MATH ADD/SUB/MUL SILOS SCENE */}
          {sceneKind === 'math' && (
            <g>
              <rect x="52" y="34" width="116" height="84" rx="14" fill="#1E293B" stroke="#1CB0F6" strokeWidth="2.5" />
              <text x="110" y="62" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontWeight="900" fontFamily="monospace">{primaryWord}</text>
              <text x="110" y="98" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900" fontFamily="monospace">{wordVal}</text>

              <text x="196" y="84" textAnchor="middle" fill="#FF9600" fontSize="26" fontWeight="900">+</text>

              <rect x="224" y="34" width="116" height="84" rx="14" fill="#1E293B" stroke="#A78BFA" strokeWidth="2.5" />
              <text x="282" y="62" textAnchor="middle" fill="#C4B5FD" fontSize="10" fontWeight="900" fontFamily="monospace">{secondWord}</text>
              <text x="282" y="98" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900" fontFamily="monospace">{word2Val}</text>

              <text x="374" y="84" textAnchor="middle" fill="#58CC02" fontSize="26" fontWeight="900">=</text>

              <rect x="408" y="30" width="176" height="92" rx="16" fill="#1E293B" stroke={dstVal > 0 ? '#58CC02' : '#475569'} strokeWidth="3" />
              <text x="496" y="60" textAnchor="middle" fill="#86EFAC" fontSize="10" fontWeight="900" fontFamily="monospace">HASIL {dstWord}</text>
              <text x="496" y="100" textAnchor="middle" fill={dstVal > 0 ? '#58CC02' : '#94A3B8'} fontSize="28" fontWeight="900" fontFamily="monospace">{dstVal}</text>
            </g>
          )}

          {/* 9. MODE SELECTOR EQU SCENE */}
          {sceneKind === 'mode' && (
            <g>
              <circle cx="206" cy="84" r="54" fill="#1E293B" stroke="#38BDF8" strokeWidth="3" />
              {[0, 1, 2, 3, 4, 5].map((m) => {
                const ang = (-140 + m * 56) * (Math.PI / 180);
                const x = 206 + Math.cos(ang) * 40;
                const y = 84 + Math.sin(ang) * 40;
                const active = wordVal === m;
                return (
                  <g key={m}>
                    <circle cx={x} cy={y} r={active ? 10 : 6} fill={active ? (outOn ? '#58CC02' : '#FF9600') : '#334155'} />
                    <text x={x} y={y + 3.5} textAnchor="middle" fill={active ? '#0F172A' : '#94A3B8'} fontSize="8.5" fontWeight="900" fontFamily="monospace">{m}</text>
                  </g>
                );
              })}
              <line
                x1="206"
                y1="84"
                x2={206 + Math.cos(((-140 + Math.min(5, Math.max(0, wordVal)) * 56) * Math.PI) / 180) * 28}
                y2={84 + Math.sin(((-140 + Math.min(5, Math.max(0, wordVal)) * 56) * Math.PI) / 180) * 28}
                stroke="#FFFFFF"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <rect x="356" y="40" width="212" height="88" rx="16" fill="#1E293B" stroke={outOn ? '#58CC02' : '#475569'} strokeWidth="3" />
              <text x="462" y="70" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontWeight="900" fontFamily="monospace">
                TARGET MODE = {targetNum}
              </text>
              <text x="462" y="106" textAnchor="middle" fill={outOn ? '#58CC02' : '#64748B'} fontSize="16" fontWeight="900" fontFamily="monospace">
                {outOn ? `${primaryOut} COCOK!` : `${primaryOut} MATI (${wordVal})`}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Live Interactive Field I/O Deck + One-Click Scenario Replay */}
      <div className="px-4 py-3 border-t border-white/10 bg-[#0B1220] space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-slate-400 mr-1">
            Uji Input:
          </span>
          {addrs.inputs.map((addr) => {
            const on = Boolean(simState.bits[addr]);
            return (
              <button
                key={addr}
                type="button"
                onClick={() => toggleBit(addr)}
                className={`px-3 py-1.5 rounded-lg font-mono text-xs font-extrabold transition-all cursor-pointer active:scale-95 ${
                  on
                    ? 'bg-[#58CC02] text-[#0F172A] shadow-[0_0_12px_rgba(88,204,2,0.45)]'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {addr}: {on ? '1' : '0'}
              </button>
            );
          })}

          {sceneKind === 'interlock' && (
            <button
              type="button"
              onClick={() => toggleBit(secondaryOut)}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs font-extrabold transition-all cursor-pointer active:scale-95 ${
                out2On
                  ? 'bg-[#1CB0F6] text-[#0F172A]'
                  : 'bg-white/10 text-sky-200 hover:bg-white/20'
              }`}
            >
              Sim Lawan {secondaryOut}: {out2On ? '1' : '0'}
            </button>
          )}

          {addrs.words.slice(0, 2).map((w) => {
            const val = simState.words[w] ?? 0;
            return (
              <label key={w} className="inline-flex items-center gap-2 text-[11px] font-mono font-bold text-sky-300 bg-white/5 px-2.5 py-1 rounded-lg">
                <span>{w}:</span>
                <input
                  type="range"
                  min={0}
                  max={sliderMax}
                  step={sceneKind === 'mode' ? 1 : 5}
                  value={val}
                  onChange={(e) => setWord(w, Number(e.target.value))}
                  className="w-24 accent-[#1CB0F6]"
                />
                <span className="w-8 text-right tabular-nums text-white">{val}</span>
              </label>
            );
          })}
        </div>

        {/* One-Click Test Vector Replay Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1 mr-1">
            <Zap className="w-3 h-3 text-amber-400" />
            Coba Skenario:
          </span>
          {challenge.testVectors.map((vec, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => applyVector(idx)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                activeVectorIdx === idx
                  ? 'bg-[#1CB0F6] text-[#0F172A]'
                  : 'bg-white/5 text-slate-300 hover:bg-white/15'
              }`}
            >
              {vec.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
