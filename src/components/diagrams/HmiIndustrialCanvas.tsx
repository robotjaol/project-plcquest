import type { HmiIndustrialCase } from '../../data/hmiCasesFactory';
import type { PlcMemoryState } from '../../types/plc';

interface HmiIndustrialCanvasProps {
  hmiCase: HmiIndustrialCase;
  state?: PlcMemoryState;
  mini?: boolean;
}

/**
 * Crisp animated 2D Industrial HMI / SCADA mimic canvas responding live to PLC memory.
 */
export function HmiIndustrialCanvas({ hmiCase, state, mini = false }: HmiIndustrialCanvasProps) {
  const q0 = Boolean(state?.bits['Q0.0']);
  const q1 = Boolean(state?.bits['Q0.1']);
  const pv = state?.words['D100'] ?? hmiCase.initialWords.D100 ?? 0;
  const maxVal = hmiCase.analogControl?.max ?? 100;
  const pct = Math.max(0, Math.min(100, Math.round((pv / Math.max(1, maxVal)) * 100)));

  return (
    <div
      className={`rounded-2xl bg-[#0F172A] border border-white/10 overflow-hidden ${
        mini ? 'p-2' : 'p-4'
      }`}
    >
      {!mini && (
        <div className="flex items-center justify-between text-[11px] font-mono mb-2 px-1">
          <span className="text-slate-300 font-bold">
            {hmiCase.code} · {hmiCase.title}
          </span>
          <span className="flex items-center gap-3">
            <span className={q0 ? 'text-[#58CC02] font-bold' : 'text-slate-500'}>
              ● Q0.0 {q0 ? 'ON' : 'OFF'}
            </span>
            <span className={q1 ? 'text-[#FF4B4B] font-bold' : 'text-slate-500'}>
              ● Q0.1 {q1 ? 'ON' : 'OFF'}
            </span>
          </span>
        </div>
      )}

      <svg
        viewBox="0 0 420 190"
        className="w-full h-auto block rounded-xl bg-[#100F3E]"
        role="img"
        aria-label={`Simulasi HMI 2D ${hmiCase.title}`}
      >
        {/* Subtle SCADA engineering grid */}
        <defs>
          <pattern id={`hmi-grid-${hmiCase.id}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1E293B" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="420" height="190" fill={`url(#hmi-grid-${hmiCase.id})`} />

        {/* Status Beacon top-right */}
        <circle cx="386" cy="26" r="10" fill={q1 ? '#FF4B4B' : '#334155'} />
        <circle cx="358" cy="26" r="10" fill={q0 ? '#58CC02' : '#334155'} />
        <text x="358" y="47" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="monospace">
          RUN
        </text>
        <text x="386" y="47" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="monospace">
          ALM
        </text>

        {/* PV Digital Readout top-left */}
        <rect x="18" y="14" width="128" height="36" rx="8" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
        <text x="28" y="28" fill="#94A3B8" fontSize="9" fontFamily="monospace">
          PV (D100) / SP {hmiCase.setpoint}
        </text>
        <text x="28" y="43" fill="#7DD3FC" fontSize="14" fontWeight="bold" fontFamily="monospace">
          {pv} {hmiCase.unit}
        </text>

        {/* TANK & PUMP */}
        {hmiCase.sector === 'tank' && (
          <g>
            {/* Inlet pipe */}
            <path
              d="M 48 92 H 150"
              stroke={q0 ? '#38BDF8' : '#475569'}
              strokeWidth="12"
              strokeLinecap="round"
            />
            {q0 && (
              <path
                d="M 48 92 H 150"
                stroke="#E0F2FE"
                strokeWidth="3"
                className="ladder-flow-active"
              />
            )}
            {/* Pump housing */}
            <circle cx="96" cy="92" r="20" fill={q0 ? '#0284C7' : '#334155'} stroke="#94A3B8" strokeWidth="2.5" />
            <text x="96" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold" fontFamily="monospace">
              P1
            </text>
            {/* Tank vessel */}
            <rect x="150" y="54" width="120" height="114" rx="14" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
            {/* Fluid fill */}
            <rect
              x="154"
              y={164 - Math.round((pct / 100) * 104)}
              width="112"
              height={Math.round((pct / 100) * 104)}
              rx="10"
              fill={q1 ? '#F97316' : '#0EA5E9'}
              style={{ transition: 'all 0.35s ease' }}
            />
            {/* Setpoint line */}
            <line
              x1="146"
              y1={164 - Math.round((hmiCase.setpoint / 100) * 104)}
              x2="274"
              y2={164 - Math.round((hmiCase.setpoint / 100) * 104)}
              stroke="#FFC800"
              strokeWidth="2"
              strokeDasharray="5 3"
            />
            <text x="210" y="118" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="bold" fontFamily="monospace">
              {pct}%
            </text>
          </g>
        )}

        {/* THERMAL / OVEN */}
        {hmiCase.sector === 'thermal' && (
          <g>
            <rect x="112" y="64" width="196" height="100" rx="14" fill="#1E293B" stroke={q1 ? '#FF4B4B' : '#94A3B8'} strokeWidth="3" />
            {/* Heater glow coils */}
            {[140, 176, 212, 248].map((x) => (
              <rect
                key={x}
                x={x}
                y="132"
                width="20"
                height="16"
                rx="4"
                fill={q0 ? '#FF9600' : '#475569'}
              />
            ))}
            {/* Temperature bar inside oven */}
            <rect x="134" y="84" width="152" height="26" rx="8" fill="#0F172A" />
            <rect
              x="136"
              y="86"
              width={Math.round((pct / 100) * 148)}
              height="22"
              rx="6"
              fill={q1 ? '#FF4B4B' : q0 ? '#FF9600' : '#38BDF8'}
              style={{ transition: 'all 0.35s ease' }}
            />
            <text x="210" y="101" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
              {pv}°C / SP {hmiCase.setpoint}°C
            </text>
          </g>
        )}

        {/* CONVEYOR */}
        {hmiCase.sector === 'conveyor' && (
          <g>
            {/* Belt bed */}
            <rect x="44" y="128" width="332" height="24" rx="12" fill="#334155" stroke="#94A3B8" strokeWidth="2" />
            <line
              x1="56"
              y1="140"
              x2="364"
              y2="140"
              stroke={q0 ? '#58CC02' : '#64748B'}
              strokeWidth="4"
              className={q0 ? 'ladder-flow-active' : undefined}
            />
            {/* Rollers */}
            <circle cx="58" cy="140" r="7" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2" />
            <circle cx="362" cy="140" r="7" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2" />
            {/* Product boxes */}
            <rect
              x={q0 ? 150 : 112}
              y="92"
              width="44"
              height="36"
              rx="6"
              fill="#F59E0B"
              stroke="#FEF3C7"
              strokeWidth="2"
              style={{ transition: 'all 0.4s ease' }}
            />
            <rect
              x={q0 ? 255 : 225}
              y={q1 ? 66 : 92}
              width="44"
              height="36"
              rx="6"
              fill={q1 ? '#38BDF8' : '#F59E0B'}
              stroke="#E0F2FE"
              strokeWidth="2"
              style={{ transition: 'all 0.35s ease' }}
            />
            {/* Diverter arm */}
            <rect
              x="250"
              y={q1 ? 104 : 118}
              width="54"
              height="10"
              rx="5"
              fill={q1 ? '#1CB0F6' : '#64748B'}
              style={{ transition: 'all 0.25s ease' }}
            />
          </g>
        )}

        {/* MOTOR DRIVE */}
        {hmiCase.sector === 'motor' && (
          <g>
            {/* VFD Cabinet */}
            <rect x="64" y="68" width="90" height="96" rx="10" fill="#1E293B" stroke="#94A3B8" strokeWidth="2.5" />
            <rect x="78" y="82" width="62" height="24" rx="5" fill="#0F172A" />
            <text x="109" y="98" textAnchor="middle" fill={q0 ? '#58CC02' : '#94A3B8'} fontSize="11" fontWeight="bold" fontFamily="monospace">
              {q0 ? `${pv}Hz` : 'STOP'}
            </text>
            {/* Cable */}
            <path
              d="M 154 116 H 222"
              stroke={q0 ? '#58CC02' : '#475569'}
              strokeWidth="6"
              className={q0 ? 'ladder-flow-active' : undefined}
            />
            {/* Motor Stator */}
            <circle cx="272" cy="116" r="46" fill="#1E293B" stroke={q1 ? '#FF4B4B' : q0 ? '#58CC02' : '#94A3B8'} strokeWidth="4" />
            <circle cx="272" cy="116" r="14" fill={q0 ? '#58CC02' : '#475569'} />
            <text x="272" y="120" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold" fontFamily="monospace">
              M3
            </text>
          </g>
        )}

        {/* PRESS & ROBOTIC */}
        {hmiCase.sector === 'press' && (
          <g>
            {/* Frame */}
            <rect x="118" y="56" width="184" height="18" rx="6" fill="#475569" />
            <rect x="118" y="150" width="184" height="18" rx="6" fill="#475569" />
            <rect x="128" y="74" width="12" height="76" fill="#64748B" />
            <rect x="280" y="74" width="12" height="76" fill="#64748B" />
            {/* Moving Hydraulic Ram */}
            <rect
              x="166"
              y={q0 ? 110 : 74}
              width="88"
              height="24"
              rx="6"
              fill={q0 ? '#CE82FF' : '#94A3B8'}
              style={{ transition: 'all 0.25s cubic-bezier(0.34,1.56,0.64,1)' }}
            />
            {/* Light Curtain beams */}
            <line
              x1="104"
              y1="72"
              x2="104"
              y2="162"
              stroke={q1 ? '#FF4B4B' : '#58CC02'}
              strokeWidth="3"
              strokeDasharray={q1 ? '4 4' : 'none'}
            />
            {/* Workpiece */}
            <rect x="182" y="138" width="56" height="12" rx="3" fill="#F59E0B" />
          </g>
        )}
      </svg>
    </div>
  );
}
