import type { PlcMemoryState, SimulationScenario } from '../../types/plc';

interface ProcessStageProps {
  scenario: SimulationScenario;
  state: PlcMemoryState;
}

export function ProcessStage({ scenario, state }: ProcessStageProps) {
  const q0 = Boolean(state.bits['Q0.0']);
  const q1 = Boolean(state.bits['Q0.1']);
  const q2 = Boolean(state.bits['Q0.2']);
  const y0 = Boolean(state.bits['Y0']);
  const primaryTemp = state.words['MD10'] ?? state.words['D100'] ?? 0;
  const counterVal = state.counters['C1']?.CV ?? 0;
  const counterPreset = state.counters['C1']?.PV ?? 5;
  const timer = Object.values(state.timers)[0];

  const isMotorScenario =
    scenario.processType === 'motor_dol' ||
    scenario.processType === 'motor_fwd_rev' ||
    scenario.processType === 'motor_tof' ||
    scenario.processType === 'star_delta';
  const isAnalogScenario = scenario.processType === 'analog_temp' || scenario.processType === 'recipe_mov';
  const isConveyorScenario =
    scenario.processType === 'conveyor_delay' ||
    scenario.processType === 'conveyor_seq' ||
    scenario.processType === 'counter_box';

  const motorOn =
    scenario.processType === 'motor_fwd_rev' ? q0 || q1 : q0;
  const motorDir = scenario.processType === 'motor_fwd_rev' && q1 ? 'REV' : 'FWD';

  return (
    <div className="rounded-2xl border-2 border-white/15 bg-[#100F3E] p-4 text-white">
      <div className="flex items-center justify-between gap-2 mb-3 text-xs">
        <span className="font-extrabold tracking-wide text-white">Visualisasi Mesin</span>
        <span className="font-mono text-[#58CC02] font-bold">
          SimTime: {(state.simTimeMs / 1000).toFixed(1)}s
        </span>
      </div>

      <svg viewBox="0 0 540 165" className="w-full h-auto" role="img" aria-label={`Simulasi ${scenario.title}`}>
        {/* Subtle industrial floor */}
        <rect x="0" y="138" width="540" height="27" fill="rgba(255,255,255,0.04)" />
        <line x1="0" y1="138" x2="540" y2="138" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />

        {isMotorScenario && (
          <g>
            {/* Motor Housing */}
            <rect x="65" y="48" width="160" height="82" rx="14" fill={motorOn ? '#1B3A2F' : '#1E293B'} stroke={motorOn ? '#58CC02' : '#475569'} strokeWidth="3" />
            <text x="145" y="84" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="800" fontFamily="JetBrains Mono, monospace">
              {scenario.processType === 'star_delta' ? 'MOTOR 3~' : 'MOTOR M1'}
            </text>
            <text x="145" y="106" textAnchor="middle" fill={motorOn ? '#58CC02' : '#94A3B8'} fontSize="11" fontWeight="800" fontFamily="JetBrains Mono, monospace">
              {motorOn ? `BERPUTAR (${motorDir})` : 'BERHENTI'}
            </text>

            {/* Rotating Fan/Rotor Indicator */}
            <g transform="translate(295, 89)">
              <circle cx="0" cy="0" r="38" fill="#1E293B" stroke={motorOn ? '#58CC02' : '#475569'} strokeWidth="3" />
              <g>
                {motorOn && (
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    from={motorDir === 'REV' ? '360 0 0' : '0 0 0'}
                    to={motorDir === 'REV' ? '0 0 0' : '360 0 0'}
                    dur="1.4s"
                    repeatCount="indefinite"
                  />
                )}
                <line x1="-26" y1="0" x2="26" y2="0" stroke={motorOn ? '#58CC02' : '#64748B'} strokeWidth="6" strokeLinecap="round" />
                <line x1="0" y1="-26" x2="0" y2="26" stroke={motorOn ? '#1CB0F6' : '#64748B'} strokeWidth="6" strokeLinecap="round" />
                <circle cx="0" cy="0" r="7" fill="#FFFFFF" />
              </g>
            </g>

            {/* Star-Delta / Alarm Lamp Indicator */}
            <g transform="translate(390, 46)">
              <rect x="0" y="0" width="120" height="84" rx="12" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
              {scenario.processType === 'star_delta' ? (
                <>
                  <circle cx="32" cy="30" r="10" fill={q1 ? '#FFC800' : '#334155'} />
                  <text x="52" y="34" fontSize="11" fontWeight="800" fill={q1 ? '#FFC800' : '#94A3B8'}>STAR (Y)</text>
                  <circle cx="32" cy="58" r="10" fill={q2 ? '#58CC02' : '#334155'} />
                  <text x="52" y="62" fontSize="11" fontWeight="800" fill={q2 ? '#58CC02' : '#94A3B8'}>DELTA (Δ)</text>
                </>
              ) : scenario.processType === 'motor_tof' ? (
                <>
                  <circle cx="32" cy="30" r="10" fill={q1 ? '#FF9600' : '#334155'} />
                  <text x="52" y="34" fontSize="11" fontWeight="800" fill={q1 ? '#FF9600' : '#94A3B8'}>HEATER</text>
                  <circle cx="32" cy="58" r="10" fill={q0 ? '#1CB0F6' : '#334155'} />
                  <text x="52" y="62" fontSize="11" fontWeight="800" fill={q0 ? '#1CB0F6' : '#94A3B8'}>KIPAS</text>
                </>
              ) : (
                <>
                  <circle cx="32" cy="30" r="10" fill={q0 ? '#58CC02' : '#334155'} />
                  <text x="52" y="34" fontSize="11" fontWeight="800" fill={q0 ? '#58CC02' : '#94A3B8'}>
                    {scenario.processType === 'motor_fwd_rev' ? 'FWD' : 'RUN'}
                  </text>
                  <circle cx="32" cy="58" r="10" fill={q1 ? '#FF4B4B' : '#334155'} />
                  <text x="52" y="62" fontSize="11" fontWeight="800" fill={q1 ? '#FF4B4B' : '#94A3B8'}>
                    {scenario.processType === 'motor_fwd_rev' ? 'REV' : 'FAULT'}
                  </text>
                </>
              )}
            </g>
          </g>
        )}

        {isConveyorScenario && (
          <g>
            {/* Conveyor Belt */}
            <rect x="45" y="88" width="350" height="32" rx="16" fill="#1E293B" stroke={q0 || q1 ? '#58CC02' : '#475569'} strokeWidth="3" />
            <line
              x1="65"
              y1="104"
              x2="375"
              y2="104"
              stroke={q0 || (scenario.processType === 'conveyor_delay' && q1) ? '#58CC02' : '#64748B'}
              strokeWidth="3"
              strokeDasharray="10 8"
              className={q0 || (scenario.processType === 'conveyor_delay' && q1) ? 'ladder-flow-active' : ''}
            />
            {[75, 165, 255, 345].map((cx) => (
              <circle key={cx} cx={cx} cy="104" r="9" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
            ))}
            {/* Box graphic */}
            <rect x="145" y="48" width="52" height="38" rx="6" fill="#FF9600" stroke="#FDE68A" strokeWidth="2" />
            <text x="171" y="72" textAnchor="middle" fontSize="11" fontWeight="800" fill="#100F3E" fontFamily="JetBrains Mono, monospace">
              BOX
            </text>
            {/* Pusher / Sensor */}
            <rect x="415" y="40" width="100" height="80" rx="12" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
            <text x="465" y="64" textAnchor="middle" fontSize="10" fontWeight="800" fill="#94A3B8">
              {scenario.processType === 'conveyor_delay' ? 'STATUS' : 'COUNTER'}
            </text>
            <text x="465" y="92" textAnchor="middle" fontSize="18" fontWeight="900" fill="#FFC800" fontFamily="JetBrains Mono, monospace">
              {scenario.processType === 'conveyor_delay' ? (q1 ? 'RUN' : 'WAIT') : `${counterVal}/${counterPreset}`}
            </text>
            <text x="465" y="110" textAnchor="middle" fontSize="10" fontWeight="700" fill={q0 ? '#58CC02' : '#94A3B8'}>
              {scenario.processType === 'conveyor_seq' && q1 ? 'PUSHER ON' : q0 ? 'AKTIF' : 'SIAGA'}
            </text>
          </g>
        )}

        {(isAnalogScenario || scenario.processType === 'batch_math') && (
          <g>
            {/* Gauge / Bar */}
            <rect x="50" y="34" width="280" height="86" rx="12" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
            <text x="72" y="58" fontSize="11" fontWeight="800" fill="#94A3B8">
              {scenario.processType === 'analog_temp'
                ? 'SUHU TERUKUR (MD10)'
                : scenario.processType === 'recipe_mov'
                  ? 'REGISTER RESEP (D100)'
                  : 'TOTAL BATCH (MW10)'}
            </text>
            <text x="72" y="98" fontSize="34" fontWeight="900" fill="#1CB0F6" fontFamily="JetBrains Mono, monospace">
              {scenario.processType === 'batch_math' ? state.words['MW10'] ?? 0 : primaryTemp}
              <tspan fontSize="16" fill="#94A3B8">
                {scenario.processType === 'batch_math' ? ' L' : ' °C'}
              </tspan>
            </text>
            {/* Level bar */}
            <rect x="360" y="32" width="44" height="90" rx="8" fill="#1E293B" stroke="#475569" strokeWidth="2" />
            <rect
              x="364"
              y={Math.max(
                36,
                118 -
                  Math.min(
                    1,
                    (scenario.processType === 'batch_math'
                      ? (state.words['MW10'] ?? 0) / 50
                      : primaryTemp / (scenario.processType === 'recipe_mov' ? 400 : 150))
                  ) *
                    82
              )}
              width="36"
              height={Math.min(
                82,
                Math.max(
                  4,
                  (scenario.processType === 'batch_math'
                    ? (state.words['MW10'] ?? 0) / 50
                    : primaryTemp / (scenario.processType === 'recipe_mov' ? 400 : 150)) * 82
                )
              )}
              rx="5"
              fill={q1 ? '#FF4B4B' : y0 || q0 ? '#58CC02' : '#1CB0F6'}
            />
            <text x="458" y="64" textAnchor="middle" fontSize="11" fontWeight="800" fill="#94A3B8">OUTPUT</text>
            <circle cx="458" cy="88" r="16" fill={q1 ? '#FF4B4B' : y0 || q0 ? '#58CC02' : '#334155'} />
            <text x="458" y="118" textAnchor="middle" fontSize="10" fontWeight="800" fill={q1 ? '#FF4B4B' : y0 || q0 ? '#58CC02' : '#94A3B8'}>
              {q1 ? 'ALARM HI' : y0 || q0 ? 'AKTIF' : 'OFF'}
            </text>
          </g>
        )}

        {/* Timer status bar overlay when a timer exists */}
        {timer && (
          <g transform="translate(20, 12)">
            <text x="0" y="10" fontSize="10" fontWeight="800" fill="#FFC800" fontFamily="JetBrains Mono, monospace">
              TIMER ET: {timer.ET} / {timer.PT} ms {timer.Q ? '● DONE' : timer.running ? '◐ COUNTING' : '○ IDLE'}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
