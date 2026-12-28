import { useEffect, useRef } from 'react';
import type { PlcMemoryState, SimulationScenario } from '../../types/plc';

interface ProcessStageProps {
  scenario: SimulationScenario;
  state: PlcMemoryState;
}

/**
 * 10 genuinely DISTINCT, live 2D industrial environments driven by a smooth
 * requestAnimationFrame physics loop (zero React re-render overhead!).
 * Every machine directly reflects real PLC memory state: inertia RPM, moving crates,
 * pneumatic piston rods, sweeping siren beacons, rising waves, bubbles, and live coils.
 */
export function ProcessStage({ scenario, state }: ProcessStageProps) {
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Direct DOM refs updated smoothly inside requestAnimationFrame
  const rotorRef = useRef<SVGGElement | null>(null);
  const rpmTextRef = useRef<SVGTextElement | null>(null);
  const beltBox1Ref = useRef<SVGGElement | null>(null);
  const beltBox2Ref = useRef<SVGGElement | null>(null);
  const sirenBeamRef = useRef<SVGPolygonElement | null>(null);
  const pistonRef = useRef<SVGGElement | null>(null);
  const wavePathRef = useRef<SVGPathElement | null>(null);
  const liquidRectRef = useRef<SVGRectElement | null>(null);
  const bubble1Ref = useRef<SVGCircleElement | null>(null);
  const bubble2Ref = useRef<SVGCircleElement | null>(null);
  const bubble3Ref = useRef<SVGCircleElement | null>(null);
  const recipePacketRef = useRef<SVGCircleElement | null>(null);
  const needleRef = useRef<SVGLineElement | null>(null);
  const fanBladeRef = useRef<SVGGElement | null>(null);
  const airflowRef = useRef<SVGPathElement | null>(null);
  const sdCoilRef = useRef<SVGGElement | null>(null);
  const sdNeedleRef = useRef<SVGLineElement | null>(null);
  const interlockBarRef = useRef<SVGRectElement | null>(null);

  const physicsRef = useRef({
    angle: 0,
    rpm: 0,
    boxX1: 60,
    boxX2: 220,
    pistonExt: 0,
    liquidPct: 0,
    sirenAng: 0,
    packetT: 0,
    phase: 0,
    fanRpm: 0,
    lastTs: 0,
  });

  useEffect(() => {
    let rafId = 0;

    const tick = (ts: number) => {
      const p = physicsRef.current;
      if (!p.lastTs) p.lastTs = ts;
      const dt = Math.min(0.05, (ts - p.lastTs) / 1000);
      p.lastTs = ts;
      p.phase += dt;

      const s = stateRef.current;
      const q0 = Boolean(s.bits['Q0.0']);
      const q1 = Boolean(s.bits['Q0.1']);
      const q2 = Boolean(s.bits['Q0.2']);
      const x0 = Boolean(s.bits['X0']);
      const x1 = Boolean(s.bits['X1']);
      const x2 = Boolean(s.bits['X2']);
      const mw10 = s.words['MW10'] ?? 0;
      const d100 = s.words['D100'] ?? 0;
      const md10 = s.words['MD10'] ?? 0;

      // 1. Motor inertia physics (DOL, FWD/REV, Star-Delta)
      let targetRpm = 0;
      let dir = 1;
      if (scenario.processType === 'motor_dol') {
        targetRpm = q0 ? 1480 : 0;
      } else if (scenario.processType === 'motor_fwd_rev') {
        targetRpm = q0 || q1 ? 1450 : 0;
        dir = q1 ? -1 : 1;
      } else if (scenario.processType === 'star_delta') {
        targetRpm = q0 ? (q2 ? 2950 : q1 ? 1650 : 1200) : 0;
      }
      p.rpm += (targetRpm - p.rpm) * Math.min(1, dt * (targetRpm > p.rpm ? 2.4 : 1.6));
      p.angle = (p.angle + dir * (p.rpm / 60) * dt * 110) % 360;

      if (rotorRef.current) {
        rotorRef.current.setAttribute('transform', `rotate(${p.angle.toFixed(1)})`);
      }
      if (rpmTextRef.current) {
        rpmTextRef.current.textContent = `${Math.round(p.rpm)} RPM`;
      }

      // Interlock seesaw bar for Forward/Reverse
      if (interlockBarRef.current) {
        const tilt = q0 ? -9 : q1 ? 9 : 0;
        interlockBarRef.current.setAttribute('transform', `rotate(${tilt} 215 62)`);
      }

      // Star-Delta ammeter needle
      if (sdNeedleRef.current) {
        const targetDeg = q0 ? (q2 ? 25 : q1 ? -15 : 5) : -68;
        const currDeg = targetDeg + (q0 ? Math.sin(p.phase * 14) * 2.2 : 0);
        const rad = ((currDeg - 90) * Math.PI) / 180;
        sdNeedleRef.current.setAttribute('x2', (468 + Math.cos(rad) * 24).toFixed(1));
        sdNeedleRef.current.setAttribute('y2', (92 + Math.sin(rad) * 24).toFixed(1));
      }

      // 2. Cooling fan turbine (TOF)
      const targetFan = q0 ? 1800 : 0;
      p.fanRpm += (targetFan - p.fanRpm) * Math.min(1, dt * (q0 ? 3.2 : 1.1));
      if (fanBladeRef.current) {
        const fAng = (p.phase * (p.fanRpm / 12)) % 360;
        fanBladeRef.current.setAttribute('transform', `rotate(${fAng.toFixed(1)})`);
      }
      if (airflowRef.current) {
        airflowRef.current.setAttribute('opacity', p.fanRpm > 80 ? Math.min(0.95, p.fanRpm / 1000).toFixed(2) : '0.08');
      }

      // 3. Moving Conveyor Boxes / Bottles
      const beltMoving =
        scenario.processType === 'conveyor_delay'
          ? q1
          : scenario.processType === 'counter_box' || scenario.processType === 'conveyor_seq'
            ? q0 && !(scenario.processType === 'conveyor_seq' && q1)
            : false;
      const beltSpeed = beltMoving ? 88 : 0;
      p.boxX1 = (p.boxX1 + beltSpeed * dt);
      p.boxX2 = (p.boxX2 + beltSpeed * dt);
      if (p.boxX1 > 395) p.boxX1 = 44;
      if (p.boxX2 > 395) p.boxX2 = 44;
      if (beltBox1Ref.current) {
        beltBox1Ref.current.setAttribute('transform', `translate(${p.boxX1.toFixed(1)}, 0)`);
      }
      if (beltBox2Ref.current) {
        beltBox2Ref.current.setAttribute('transform', `translate(${p.boxX2.toFixed(1)}, 0)`);
      }

      // 4. Sweeping Siren Beacon (TON Conveyor)
      if (sirenBeamRef.current) {
        p.sirenAng = (p.sirenAng + dt * 280) % 360;
        const spread = Math.sin((p.sirenAng * Math.PI) / 180) * 58;
        sirenBeamRef.current.setAttribute('points', `455,66 ${455 + spread - 24},14 ${455 + spread + 24},14`);
        sirenBeamRef.current.setAttribute('opacity', q0 ? '0.45' : '0');
      }

      // 5. Pneumatic Pusher Piston Rod (Conveyor Seq)
      const targetExt = scenario.processType === 'conveyor_seq' && q1 ? 1 : 0;
      p.pistonExt += (targetExt - p.pistonExt) * Math.min(1, dt * 8);
      if (pistonRef.current) {
        pistonRef.current.setAttribute('transform', `translate(0, ${(p.pistonExt * 44).toFixed(1)})`);
      }

      // 6. Smooth Interpolated Liquid Wave (Batch Math & Analog Boiler)
      const targetPct =
        scenario.processType === 'batch_math'
          ? Math.max(0, Math.min(100, (mw10 / 50) * 100))
          : scenario.processType === 'analog_temp'
            ? Math.max(0, Math.min(100, (md10 / 150) * 100))
            : Math.max(0, Math.min(100, (d100 / 400) * 100));
      p.liquidPct += (targetPct - p.liquidPct) * Math.min(1, dt * 4);
      const liqH = (p.liquidPct / 100) * 98;
      const liqY = 152 - liqH;
      if (liquidRectRef.current) {
        liquidRectRef.current.setAttribute('y', liqY.toFixed(1));
        liquidRectRef.current.setAttribute('height', Math.max(2, liqH).toFixed(1));
      }
      if (wavePathRef.current) {
        const wAmp = 3.2;
        const y0 = liqY + Math.sin(p.phase * 4.5) * wAmp;
        const y1 = liqY + Math.cos(p.phase * 4.5) * wAmp;
        wavePathRef.current.setAttribute('d', `M 160 ${y0.toFixed(1)} Q 220 ${y1.toFixed(1)} 280 ${y0.toFixed(1)} L 280 152 L 160 152 Z`);
      }

      // 7. Rising Boiling Bubbles (Analog Temp)
      const bubbleSpeed = md10 > 40 ? 22 + (md10 / 150) * 65 : 0;
      const refs = [bubble1Ref, bubble2Ref, bubble3Ref];
      refs.forEach((bRef, idx) => {
        if (!bRef.current) return;
        if (bubbleSpeed <= 0) {
          bRef.current.setAttribute('opacity', '0');
          return;
        }
        const cycle = ((p.phase * bubbleSpeed + idx * 34) % 86);
        bRef.current.setAttribute('cy', (148 - cycle).toFixed(1));
        bRef.current.setAttribute('opacity', cycle > 72 ? '0.1' : '0.68');
      });

      // 8. Recipe MOV Data Packet travel
      if (recipePacketRef.current) {
        if (x0 || x1 || x2) {
          p.packetT = (p.packetT + dt * 2.4) % 1;
          const py = x0 ? 52 : x1 ? 94 : 136;
          const px = 112 + p.packetT * 136;
          recipePacketRef.current.setAttribute('cx', px.toFixed(1));
          recipePacketRef.current.setAttribute('cy', String(py));
          recipePacketRef.current.setAttribute('opacity', '1');
        } else {
          recipePacketRef.current.setAttribute('opacity', '0');
        }
      }

      // 9. Analog Dial Needle (Recipe MOV)
      if (needleRef.current) {
        const deg = -135 + (Math.min(400, d100) / 400) * 270;
        const rad = ((deg - 90) * Math.PI) / 180;
        needleRef.current.setAttribute('x2', (448 + Math.cos(rad) * 32).toFixed(1));
        needleRef.current.setAttribute('y2', (92 + Math.sin(rad) * 32).toFixed(1));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [scenario.processType]);

  const q0 = Boolean(state.bits['Q0.0']);
  const q1 = Boolean(state.bits['Q0.1']);
  const q2 = Boolean(state.bits['Q0.2']);
  const i0 = Boolean(state.bits['I0.0']);
  const i1 = Boolean(state.bits['I0.1']);
  const i2 = Boolean(state.bits['I0.2']);
  const i3 = Boolean(state.bits['I0.3']);
  const x0 = Boolean(state.bits['X0']);
  const x1 = Boolean(state.bits['X1']);
  const x2 = Boolean(state.bits['X2']);
  const y0 = Boolean(state.bits['Y0']);
  const d100 = state.words['D100'] ?? 0;
  const mw10 = state.words['MW10'] ?? 0;
  const mw12 = state.words['MW12'] ?? 50;
  const md10 = state.words['MD10'] ?? 0;
  const iw64 = state.words['IW64'] ?? 0;
  const c1 = state.counters['C1'];
  const timer = Object.values(state.timers)[0];
  const timerPct = timer ? Math.min(100, Math.round((timer.ET / Math.max(1, timer.PT)) * 100)) : 0;

  return (
    <div className="rounded-2xl border-2 border-white/15 bg-[#100F3E] p-4 text-white overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${q0 || q1 || y0 ? 'bg-[#58CC02] animate-pulse' : 'bg-slate-500'}`} />
          <span className="font-extrabold tracking-wide text-white">
            Simulasi Live 2D · {scenario.title}
          </span>
        </div>
        <span className="font-mono text-[#FFC800] font-bold tabular-nums">
          Scan #{state.scanCount} · {(state.simTimeMs / 1000).toFixed(1)}s
        </span>
      </div>

      <svg viewBox="0 0 580 185" className="w-full h-auto" role="img" aria-label={`Visualisasi live ${scenario.title}`}>
        <defs>
          <pattern id="stage-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="580" height="185" fill="url(#stage-grid)" rx="12" />
        {/* Factory floor */}
        <rect x="0" y="156" width="580" height="29" fill="rgba(255,255,255,0.04)" />
        <line x1="0" y1="156" x2="580" y2="156" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />

        {/* ============ 1. MOTOR DOL START-STOP SEAL-IN ============ */}
        {scenario.processType === 'motor_dol' && (
          <g>
            {/* 24V Control & Contactor KM1 */}
            <rect x="24" y="34" width="136" height="106" rx="14" fill="#1E293B" stroke={q0 ? '#58CC02' : i2 || i3 ? '#FF4B4B' : '#475569'} strokeWidth="2.5" />
            <text x="92" y="54" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontWeight="900" fontFamily="monospace">KONTAKTOR KM1</text>
            {/* Moving armature plunger */}
            <rect x="52" y={q0 ? 70 : 62} width="80" height="28" rx="6" fill={q0 ? '#58CC02' : '#334155'} style={{ transition: 'y 0.14s cubic-bezier(0.34,1.56,0.64,1), fill 0.14s' }} />
            <text x="92" y={q0 ? 88 : 80} textAnchor="middle" fill={q0 ? '#100F3E' : '#E2E8F0'} fontSize="10" fontWeight="900" fontFamily="monospace">
              {q0 ? 'TERTARIK' : 'LEPAS'}
            </text>
            {/* Overload 95-96 indicator */}
            <rect x="44" y="108" width="96" height="22" rx="6" fill={i2 || i3 ? '#7F1D1D' : '#0F172A'} />
            <text x="92" y="123" textAnchor="middle" fill={i2 || i3 ? '#FCA5A5' : '#58CC02'} fontSize="9.5" fontWeight="800" fontFamily="monospace">
              {i3 ? 'ESTOP AKTIF' : i2 ? 'OL TRIP!' : 'TOR 95-96 OK'}
            </text>

            {/* 3-phase power cables */}
            {[64, 86, 108].map((y, idx) => (
              <line
                key={idx}
                x1="160"
                y1={y}
                x2="262"
                y2={y}
                stroke={q0 ? ['#EF4444', '#F59E0B', '#38BDF8'][idx] : '#475569'}
                strokeWidth={q0 ? '4' : '2.5'}
                strokeDasharray={q0 ? '10 6' : 'none'}
                className={q0 ? 'ladder-flow-active' : ''}
              />
            ))}

            {/* 3-phase Motor Housing with Real Inertia Rotor */}
            <g transform="translate(322, 88)">
              <circle cx="0" cy="0" r="56" fill="#1E293B" stroke={q0 ? '#58CC02' : '#475569'} strokeWidth="4" />
              <g ref={rotorRef}>
                {[-60, 0, 60].map((a) => (
                  <rect key={a} x="-6" y="-42" width="12" height="84" rx="5" fill={q0 ? '#58CC02' : '#64748B'} transform={`rotate(${a})`} opacity="0.88" />
                ))}
                <circle cx="0" cy="0" r="14" fill="#100F3E" stroke="#FFFFFF" strokeWidth="3" />
              </g>
              <text ref={rpmTextRef} x="0" y="72" textAnchor="middle" fill={q0 ? '#58CC02' : '#94A3B8'} fontSize="12" fontWeight="900" fontFamily="monospace">
                0 RPM
              </text>
            </g>

            {/* Lamp Tower */}
            <rect x="434" y="34" width="118" height="106" rx="14" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
            <circle cx="468" cy="68" r="16" fill={q0 ? '#58CC02' : '#334155'} />
            <text x="494" y="72" fill={q0 ? '#58CC02' : '#94A3B8'} fontSize="11" fontWeight="900" fontFamily="monospace">RUN</text>
            <circle cx="468" cy="110" r="16" fill={q1 ? '#FF4B4B' : '#334155'} />
            <text x="494" y="114" fill={q1 ? '#FF4B4B' : '#94A3B8'} fontSize="11" fontWeight="900" fontFamily="monospace">FLT</text>
          </g>
        )}

        {/* ============ 2. FORWARD-REVERSE MECHANICAL INTERLOCK ============ */}
        {scenario.processType === 'motor_fwd_rev' && (
          <g>
            {/* Dual Contactors with Seesaw Interlock Bar */}
            <rect x="130" y="34" width="76" height="58" rx="10" fill={q0 ? '#166534' : '#1E293B'} stroke={q0 ? '#58CC02' : '#475569'} strokeWidth="2.5" />
            <text x="168" y="60" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="900" fontFamily="monospace">KM-FWD</text>
            <text x="168" y="76" textAnchor="middle" fill={q0 ? '#58CC02' : '#94A3B8'} fontSize="9.5" fontFamily="monospace">{q0 ? 'ON' : 'OFF'}</text>

            <rect x="224" y="34" width="76" height="58" rx="10" fill={q1 ? '#9A3412' : '#1E293B'} stroke={q1 ? '#FF9600' : '#475569'} strokeWidth="2.5" />
            <text x="262" y="60" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="900" fontFamily="monospace">KM-REV</text>
            <text x="262" y="76" textAnchor="middle" fill={q1 ? '#FF9600' : '#94A3B8'} fontSize="9.5" fontFamily="monospace">{q1 ? 'ON' : 'OFF'}</text>

            {/* Physical mechanical interlock seesaw bar */}
            <rect ref={interlockBarRef} x="160" y="57" width="110" height="8" rx="4" fill="#FFC800" style={{ transition: 'transform 0.2s cubic-bezier(0.34,1.56,0.64,1)' }} />
            <text x="215" y="24" textAnchor="middle" fill="#FFC800" fontSize="10" fontWeight="900" fontFamily="monospace">
              INTERLOCK MEKANIK & NC SILANG
            </text>

            {/* Reversible Cable Winch Drum */}
            <line x1="215" y1="92" x2="215" y2="112" stroke={q0 || q1 ? '#58CC02' : '#475569'} strokeWidth="4" />
            <g transform="translate(422, 88)">
              <circle cx="0" cy="0" r="54" fill="#1E293B" stroke={q0 ? '#58CC02' : q1 ? '#FF9600' : '#475569'} strokeWidth="4" />
              <g ref={rotorRef}>
                <line x1="-38" y1="0" x2="38" y2="0" stroke={q1 ? '#FF9600' : '#58CC02'} strokeWidth="7" strokeLinecap="round" />
                <line x1="0" y1="-38" x2="0" y2="38" stroke="#1CB0F6" strokeWidth="7" strokeLinecap="round" />
                <circle cx="0" cy="0" r="10" fill="#FFFFFF" />
              </g>
              <text ref={rpmTextRef} x="0" y="70" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900" fontFamily="monospace">0 RPM</text>
            </g>

            {/* Direction Banner */}
            <rect x="34" y="108" width="286" height="34" rx="10" fill="rgba(255,255,255,0.06)" />
            <text x="177" y="129" textAnchor="middle" fill={q0 ? '#58CC02' : q1 ? '#FF9600' : '#94A3B8'} fontSize="12" fontWeight="900" fontFamily="monospace">
              {q0 ? '↻ PUTAR MAJU (FORWARD)' : q1 ? '↺ PUTAR MUNDUR (REVERSE)' : '■ BERHENTI (SIAGA)'}
            </text>
          </g>
        )}

        {/* ============ 3. TON DELAYED CONVEYOR + SWEEPING SIREN ============ */}
        {scenario.processType === 'conveyor_delay' && (
          <g>
            {/* Sweeping Warning Siren Mast */}
            <polygon ref={sirenBeamRef} points="455,66 435,14 475,14" fill="#FF9600" opacity="0" />
            <rect x="444" y="72" width="22" height="84" rx="4" fill="#475569" />
            <circle cx="455" cy="66" r="18" fill={q0 ? '#FF9600' : '#334155'} stroke="#FDE68A" strokeWidth="2.5" />
            <text x="455" y="104" textAnchor="middle" fill={q0 ? '#FFC800' : '#94A3B8'} fontSize="10" fontWeight="900" fontFamily="monospace">
              {q0 ? 'SIRINE' : q1 ? 'JALAN' : 'IDLE'}
            </text>

            {/* Multi-roller conveyor belt */}
            <rect x="36" y="114" width="376" height="30" rx="15" fill="#1E293B" stroke={q1 ? '#58CC02' : '#475569'} strokeWidth="3" />
            <line x1="56" y1="129" x2="394" y2="129" stroke={q1 ? '#58CC02' : '#64748B'} strokeWidth="3" strokeDasharray="10 8" className={q1 ? 'ladder-flow-active' : ''} />
            {[62, 134, 206, 278, 350].map((cx) => (
              <circle key={cx} cx={cx} cy="129" r="9" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
            ))}

            {/* Two moving crates */}
            <g ref={beltBox1Ref}>
              <rect x="0" y="76" width="44" height="36" rx="7" fill="#FF9600" stroke="#FDE68A" strokeWidth="2" />
              <text x="22" y="98" textAnchor="middle" fill="#100F3E" fontSize="9" fontWeight="900" fontFamily="monospace">KRT</text>
            </g>
            <g ref={beltBox2Ref}>
              <rect x="0" y="82" width="36" height="30" rx="6" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="2" />
            </g>

            {/* Circular TON Progress Bar */}
            <text x="524" y="64" textAnchor="middle" fill="#FFC800" fontSize="11" fontWeight="900" fontFamily="monospace">T1 TON</text>
            <rect x="492" y="76" width="64" height="14" rx="7" fill="#1E293B" />
            <rect x="493" y="77" width={Math.round((timerPct / 100) * 62)} height="12" rx="6" fill={q1 ? '#58CC02' : '#FFC800'} />
            <text x="524" y="108" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="800" fontFamily="monospace">
              {timer ? `${(timer.ET / 1000).toFixed(1)}s` : '0.0s'}
            </text>
          </g>
        )}

        {/* ============ 4. TOF COOLING FAN + FURNACE DUCT ============ */}
        {scenario.processType === 'motor_tof' && (
          <g>
            {/* Furnace duct */}
            <rect x="34" y="42" width="490" height="94" rx="18" fill="#1E293B" stroke={q1 ? '#FF9600' : q0 ? '#38BDF8' : '#475569'} strokeWidth="3" />
            {/* Heating coils */}
            {[82, 118, 154, 190].map((hx) => (
              <rect key={hx} x={hx} y="60" width="16" height="58" rx="6" fill={q1 ? '#FF4B4B' : '#475569'} stroke={q1 ? '#FDE68A' : 'none'} strokeWidth="1.5" />
            ))}
            <text x="144" y="152" textAnchor="middle" fill={q1 ? '#FF9600' : '#94A3B8'} fontSize="10.5" fontWeight="900" fontFamily="monospace">
              {q1 ? 'PEMANAS AKTIF (Q0.1)' : 'HEATER OFF'}
            </text>

            {/* Cooling Airflow Ribbons */}
            <path
              ref={airflowRef}
              d="M 235 66 Q 275 56 315 66 M 235 90 Q 275 80 315 90 M 235 114 Q 275 104 315 114"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="3.5"
              strokeDasharray="10 6"
              strokeLinecap="round"
              className="ladder-flow-active"
              opacity="0.1"
            />

            {/* Turbine Exhaust Fan */}
            <g transform="translate(415, 89)">
              <circle cx="0" cy="0" r="38" fill="#0F172A" stroke={q0 ? '#38BDF8' : '#475569'} strokeWidth="3" />
              <g ref={fanBladeRef}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <path key={a} d="M 0 -6 L 10 -32 L -4 -30 Z" fill={q0 ? '#38BDF8' : '#64748B'} transform={`rotate(${a})`} />
                ))}
                <circle cx="0" cy="0" r="7" fill="#FFFFFF" />
              </g>
            </g>
            <text x="415" y="152" textAnchor="middle" fill={q0 ? '#38BDF8' : '#94A3B8'} fontSize="10.5" fontWeight="900" fontFamily="monospace">
              {q0 ? `KIPAS Q0.0 (${timer ? `${(timer.ET / 1000).toFixed(1)}s` : 'RUN'})` : 'KIPAS MATI'}
            </text>
          </g>
        )}

        {/* ============ 5. CTU BOX COUNTER + STACKED PALLET ============ */}
        {scenario.processType === 'counter_box' && (
          <g>
            {/* Belt */}
            <rect x="28" y="114" width="376" height="28" rx="14" fill="#1E293B" stroke="#475569" strokeWidth="2.5" />
            {/* Photoelectric Gate */}
            <rect x="210" y="34" width="22" height="80" rx="5" fill="#334155" stroke="#1CB0F6" strokeWidth="2" />
            <line x1="221" y1="34" x2="221" y2="114" stroke={i0 ? '#FF4B4B' : '#58CC02'} strokeWidth="3" strokeDasharray="6 4" />
            <text x="221" y="26" textAnchor="middle" fill={i0 ? '#FF4B4B' : '#58CC02'} fontSize="9.5" fontWeight="900" fontFamily="monospace">
              {i0 ? 'DETEKSI!' : 'SENSOR I0.0'}
            </text>
            {/* Animated Box crossing laser */}
            <g transform={`translate(${i0 ? 198 : 112}, 74)`} style={{ transition: 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1)' }}>
              <rect x="0" y="0" width="46" height="38" rx="6" fill="#FF9600" stroke="#FDE68A" strokeWidth="2" />
              <text x="23" y="23" textAnchor="middle" fill="#100F3E" fontSize="9.5" fontWeight="900" fontFamily="monospace">BOX</text>
            </g>
            {/* Visually Stacking Pallet (0..5 crates) */}
            <rect x="424" y="34" width="128" height="122" rx="12" fill="rgba(255,255,255,0.05)" stroke={q0 ? '#58CC02' : 'rgba(255,255,255,0.16)'} strokeWidth="2.5" />
            <text x="488" y="54" textAnchor="middle" fill="#FFC800" fontSize="11" fontWeight="900" fontFamily="monospace">
              BATCH {c1?.CV ?? 0}/{c1?.PV ?? 5}
            </text>
            {[0, 1, 2, 3, 4].map((idx) => (
              <rect
                key={idx}
                x={448}
                y={130 - idx * 16}
                width={80}
                height={13}
                rx="3"
                fill={(c1?.CV ?? 0) > idx ? (q0 ? '#58CC02' : '#FF9600') : '#1E293B'}
                stroke={(c1?.CV ?? 0) > idx ? '#FFFFFF' : '#334155'}
                strokeWidth="1"
              />
            ))}
          </g>
        )}

        {/* ============ 6. RECIPE MOV SILOS & ANALOG DIAL ============ */}
        {scenario.processType === 'recipe_mov' && (
          <g>
            {/* 3 Recipe Silo Pipes */}
            {[
              { y: 52, lbl: 'X0: K100', active: x0, col: '#38BDF8' },
              { y: 94, lbl: 'X1: K250', active: x1, col: '#FF9600' },
              { y: 136, lbl: 'X2: K400', active: x2, col: '#FF4B4B' },
            ].map((r) => (
              <g key={r.lbl}>
                <rect x="28" y={r.y - 16} width="84" height="32" rx="8" fill={r.active ? r.col : '#1E293B'} stroke={r.col} strokeWidth="2" />
                <text x="70" y={r.y + 4} textAnchor="middle" fill={r.active ? '#100F3E' : '#FFFFFF'} fontSize="10" fontWeight="900" fontFamily="monospace">
                  {r.lbl}
                </text>
                <line x1="112" y1={r.y} x2="248" y2={r.y} stroke={r.active ? r.col : '#475569'} strokeWidth="4" strokeDasharray={r.active ? '8 5' : 'none'} className={r.active ? 'ladder-flow-active' : ''} />
              </g>
            ))}
            {/* Traveling MOV data packet */}
            <circle ref={recipePacketRef} cx="112" cy="52" r="8" fill="#FFC800" opacity="0" />

            {/* Register D100 Vessel */}
            <rect x="248" y="34" width="124" height="122" rx="16" fill="#0F172A" stroke={y0 ? '#FF4B4B' : '#1CB0F6'} strokeWidth="3" />
            <text x="310" y="60" textAnchor="middle" fill="#94A3B8" fontSize="10" fontWeight="900" fontFamily="monospace">REG D100</text>
            <text x="310" y="106" textAnchor="middle" fill={d100 >= 250 ? '#FF9600' : '#38BDF8'} fontSize="30" fontWeight="900" fontFamily="monospace">
              {d100}
            </text>
            <text x="310" y="128" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="700" fontFamily="monospace">°C SETPOINT</text>

            {/* Analog Dial Gauge */}
            <circle cx="448" cy="92" r="46" fill="#1E293B" stroke={y0 ? '#FF4B4B' : '#475569'} strokeWidth="3" />
            <line ref={needleRef} x1="448" y1="92" x2="448" y2="60" stroke="#FFC800" strokeWidth="4" strokeLinecap="round" />
            <circle cx="448" cy="92" r="6" fill="#FFFFFF" />
            <text x="448" y="152" textAnchor="middle" fill={y0 ? '#FF4B4B' : '#94A3B8'} fontSize="10" fontWeight="900" fontFamily="monospace">
              {y0 ? 'MODE TINGGI (Y0)' : 'MODE NORMAL'}
            </text>
          </g>
        )}

        {/* ============ 7. BATCH MATH DOSING TANK WITH LIVE WAVE ============ */}
        {scenario.processType === 'batch_math' && (
          <g>
            {/* Dosing Pipe */}
            <rect x="206" y="14" width="28" height="36" rx="4" fill="#475569" />
            {/* Glass Cylinder Tank */}
            <rect x="160" y="54" width="120" height="98" rx="14" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
            <clipPath id="batch-clip">
              <rect x="162" y="56" width="116" height="94" rx="12" />
            </clipPath>
            <g clipPath="url(#batch-clip)">
              <rect ref={liquidRectRef} x="160" y="152" width="120" height="2" fill={q0 ? '#58CC02' : '#0EA5E9'} />
              <path ref={wavePathRef} d="M 160 152 Q 220 150 280 152 L 280 152 L 160 152 Z" fill={q0 ? '#4ADE80' : '#38BDF8'} opacity="0.85" />
            </g>
            <text x="220" y="108" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="900" fontFamily="monospace">{mw10} L</text>

            {/* Balance Readout */}
            <rect x="318" y="42" width="224" height="106" rx="16" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
            <text x="338" y="72" fill="#94A3B8" fontSize="10.5" fontWeight="800" fontFamily="monospace">MW10 (TOTAL)</text>
            <text x="522" y="72" textAnchor="end" fill="#1CB0F6" fontSize="14" fontWeight="900" fontFamily="monospace">{mw10} L</text>
            <text x="338" y="100" fill="#94A3B8" fontSize="10.5" fontWeight="800" fontFamily="monospace">MW12 (SISA)</text>
            <text x="522" y="100" textAnchor="end" fill="#FFC800" fontSize="14" fontWeight="900" fontFamily="monospace">{mw12} L</text>
            <text x="430" y="132" textAnchor="middle" fill={q0 ? '#58CC02' : '#94A3B8'} fontSize="11.5" fontWeight="900" fontFamily="monospace">
              {q0 ? '● BATCH TERCAPAI (Q0.0)' : '○ MENUNGGU TARGET 50L'}
            </text>
          </g>
        )}

        {/* ============ 8. AUTOMATED CONVEYOR + PNEUMATIC PUSHER ============ */}
        {scenario.processType === 'conveyor_seq' && (
          <g>
            {/* Main conveyor */}
            <rect x="28" y="116" width="388" height="28" rx="14" fill="#1E293B" stroke={q0 ? '#58CC02' : '#475569'} strokeWidth="3" />
            <line x1="48" y1="130" x2="396" y2="130" stroke={q0 ? '#58CC02' : '#64748B'} strokeWidth="3" strokeDasharray="10 8" className={q0 && !q1 ? 'ladder-flow-active' : ''} />
            {/* Moving Bottles */}
            <g ref={beltBox1Ref}>
              <rect x="6" y="78" width="22" height="36" rx="5" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1.5" />
            </g>
            <g ref={beltBox2Ref}>
              <rect x="6" y="78" width="22" height="36" rx="5" fill="#A78BFA" stroke="#DDD6FE" strokeWidth="1.5" />
            </g>
            {/* Overhead Pneumatic Piston Cylinder */}
            <rect x="242" y="14" width="44" height="32" rx="6" fill="#475569" stroke="#94A3B8" strokeWidth="2" />
            <g ref={pistonRef}>
              <rect x="259" y="42" width="10" height="30" fill="#CBD5E1" />
              <rect x="240" y="70" width="48" height="10" rx="3" fill={q1 ? '#FF4B4B' : '#FF9600'} />
            </g>
            <text x="492" y="64" textAnchor="middle" fill="#FFC800" fontSize="11" fontWeight="900" fontFamily="monospace">
              BOTOL: {c1?.CV ?? 0}/3
            </text>
            <text x="492" y="88" textAnchor="middle" fill={q1 ? '#FF4B4B' : q0 ? '#58CC02' : '#94A3B8'} fontSize="11" fontWeight="900" fontFamily="monospace">
              {q1 ? 'PUSHER DORONG!' : q0 ? 'KONVEYOR JALAN' : 'SIAGA'}
            </text>
            <text x="492" y="114" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontWeight="800" fontFamily="monospace">
              T1: {timer ? `${(timer.ET / 1000).toFixed(1)}s` : '0.0s'}
            </text>
          </g>
        )}

        {/* ============ 9. STAR-DELTA MOTOR STARTER ============ */}
        {scenario.processType === 'star_delta' && (
          <g>
            {/* 3 Contactors */}
            {[
              { x: 26, lbl: 'KM MAIN', on: q0, col: '#58CC02' },
              { x: 112, lbl: 'KM STAR', on: q1, col: '#FFC800' },
              { x: 198, lbl: 'KM DELTA', on: q2, col: '#1CB0F6' },
            ].map((k) => (
              <g key={k.lbl}>
                <rect x={k.x} y="32" width="74" height="58" rx="10" fill={k.on ? 'rgba(255,255,255,0.12)' : '#1E293B'} stroke={k.on ? k.col : '#475569'} strokeWidth="2.5" />
                <text x={k.x + 37} y="58" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900" fontFamily="monospace">{k.lbl}</text>
                <text x={k.x + 37} y="75" textAnchor="middle" fill={k.on ? k.col : '#64748B'} fontSize="10" fontWeight="900" fontFamily="monospace">{k.on ? 'ON' : 'OFF'}</text>
              </g>
            ))}
            {/* Winding Symbol changing Y <-> Delta */}
            <g ref={sdCoilRef} transform="translate(150, 128)">
              <rect x="-124" y="-22" width="248" height="44" rx="12" fill="#0F172A" stroke={q2 ? '#58CC02' : q1 ? '#FFC800' : '#475569'} strokeWidth="2" />
              <text x="0" y="5" textAnchor="middle" fill={q2 ? '#58CC02' : q1 ? '#FFC800' : '#94A3B8'} fontSize="13" fontWeight="900" fontFamily="monospace">
                {q2 ? 'Δ DELTA (TEGANGAN PENUH)' : q1 ? 'Y STAR (ARUS START RENDAH)' : 'BELITAN NON-AKTIF'}
              </text>
            </g>
            {/* Large Induction Rotor */}
            <g transform="translate(348, 88)">
              <circle cx="0" cy="0" r="48" fill="#1E293B" stroke={q0 ? '#58CC02' : '#475569'} strokeWidth="3.5" />
              <g ref={rotorRef}>
                {[-45, 0, 45, 90].map((a) => (
                  <rect key={a} x="-4.5" y="-34" width="9" height="68" rx="4" fill={q2 ? '#58CC02' : q1 ? '#FFC800' : '#64748B'} transform={`rotate(${a})`} />
                ))}
                <circle cx="0" cy="0" r="10" fill="#FFFFFF" />
              </g>
              <text ref={rpmTextRef} x="0" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="900" fontFamily="monospace">0 RPM</text>
            </g>
            {/* Live Ammeter */}
            <circle cx="468" cy="92" r="38" fill="#1E293B" stroke="#94A3B8" strokeWidth="2.5" />
            <line ref={sdNeedleRef} x1="468" y1="92" x2="448" y2="78" stroke="#FF4B4B" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="468" cy="92" r="5" fill="#FFFFFF" />
            <text x="468" y="148" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontWeight="900" fontFamily="monospace">AMPERE (I)</text>
          </g>
        )}

        {/* ============ 10. ANALOG 4-20 mA BOILER + BOILING BUBBLES ============ */}
        {scenario.processType === 'analog_temp' && (
          <g>
            {/* Transmitter & 4-20 mA Wire */}
            <rect x="26" y="54" width="96" height="68" rx="12" fill="#1E293B" stroke="#1CB0F6" strokeWidth="2.5" />
            <text x="74" y="80" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontWeight="900" fontFamily="monospace">IW64 RAW</text>
            <text x="74" y="102" textAnchor="middle" fill="#FFC800" fontSize="12" fontWeight="900" fontFamily="monospace">{iw64}</text>
            <line x1="122" y1="88" x2="160" y2="88" stroke="#1CB0F6" strokeWidth="4" strokeDasharray="8 5" className="ladder-flow-active" />

            {/* Boiling Process Vessel */}
            <rect x="160" y="42" width="120" height="110" rx="14" fill="#0F172A" stroke={q1 ? '#FF4B4B' : '#94A3B8'} strokeWidth="3" />
            <clipPath id="boiler-clip">
              <rect x="162" y="44" width="116" height="106" rx="12" />
            </clipPath>
            <g clipPath="url(#boiler-clip)">
              <rect ref={liquidRectRef} x="160" y="152" width="120" height="2" fill={q1 ? '#FF4B4B' : q0 ? '#FF9600' : '#0EA5E9'} />
              <path ref={wavePathRef} d="M 160 152 Q 220 150 280 152 L 280 152 L 160 152 Z" fill={q1 ? '#FCA5A5' : '#FDE68A'} opacity="0.65" />
              <circle ref={bubble1Ref} cx="192" cy="140" r="5" fill="#FFFFFF" opacity="0" />
              <circle ref={bubble2Ref} cx="226" cy="130" r="6.5" fill="#FFFFFF" opacity="0" />
              <circle ref={bubble3Ref} cx="256" cy="142" r="4" fill="#FFFFFF" opacity="0" />
            </g>
            <text x="220" y="102" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900" fontFamily="monospace">{md10}°C</text>

            {/* Heater & Over-temp Strobe */}
            <rect x="318" y="42" width="224" height="108" rx="16" fill="rgba(255,255,255,0.06)" stroke={q1 ? '#FF4B4B' : 'rgba(255,255,255,0.14)'} strokeWidth="2.5" />
            <circle cx="362" cy="78" r="15" fill={q0 ? '#FF9600' : '#334155'} />
            <text x="390" y="82" fill={q0 ? '#FF9600' : '#94A3B8'} fontSize="11.5" fontWeight="900" fontFamily="monospace">
              HEATER (Q0.0) {q0 ? 'ON' : 'OFF'}
            </text>
            <circle cx="362" cy="118" r="15" fill={q1 ? '#FF4B4B' : '#334155'} />
            <text x="390" y="122" fill={q1 ? '#FF4B4B' : '#94A3B8'} fontSize="11.5" fontWeight="900" fontFamily="monospace">
              ALARM HI (Q0.1) {q1 ? 'TRIP!' : 'OK'}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
