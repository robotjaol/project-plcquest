import { useState } from 'react';
import type { PracticeTrackId } from '../../types/practice';
import { playRelayClick, playSwitchClick } from '../../engine/soundEngine';

interface PracticeQuestionVisualProps {
  trackId: PracticeTrackId;
  questionId: string;
  prompt: string;
  stageNumber: number;
  questionNumber: number;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const PALETTES = [
  { bg: '#0F172A', accent: '#1CB0F6', warm: '#FF9600', ok: '#58CC02', panel: '#1E293B' },
  { bg: '#100F3E', accent: '#38BDF8', warm: '#F59E0B', ok: '#4ADE80', panel: '#1E1B4B' },
  { bg: '#111827', accent: '#A78BFA', warm: '#FB923C', ok: '#34D399', panel: '#1F2937' },
  { bg: '#0C1E2B', accent: '#22D3EE', warm: '#FACC15', ok: '#84CC16', panel: '#153243' },
  { bg: '#1E1A2E', accent: '#F472B6', warm: '#FBBF24', ok: '#58CC02', panel: '#2D2647' },
  { bg: '#0F1F1C', accent: '#2DD4BF', warm: '#FB7185', ok: '#4ADE80', panel: '#18332E' },
];

/**
 * Generates a visually UNIQUE, interactive 2D engineering schematic/scene for every
 * single question inside Latihan so no two questions ever look identical.
 * Users can click the interactive test switch right inside the illustration!
 */
export function PracticeQuestionVisual({
  trackId,
  questionId,
  prompt,
  stageNumber,
  questionNumber,
}: PracticeQuestionVisualProps) {
  const [pulseOn, setPulseOn] = useState(false);
  const seed = hashSeed(`${trackId}-${questionId}-${stageNumber}-${questionNumber}`);
  const pal = PALETTES[seed % PALETTES.length];
  const variant = seed % 6;
  const low = prompt.toLowerCase();

  // Unique derived parameters per question
  const voltage = ['24VDC', '24VDC', '12VDC', '220VAC', '380VAC'][seed % 5];
  const addrIn = `I${stageNumber % 4}.${(seed >> 3) % 8}`;
  const addrOut = `Q${stageNumber % 3}.${(seed >> 5) % 6}`;
  const maVal = (4 + ((seed % 160) / 10)).toFixed(1);
  const tempVal = 35 + (seed % 140);
  const barVal = (1.2 + ((seed % 80) / 10)).toFixed(1);
  const distMm = 20 + (seed % 180);
  const rpm = 720 + ((seed % 12) * 120);
  const angleOffset = (seed % 360);

  const toggleInteractive = () => {
    setPulseOn((prev) => {
      const next = !prev;
      playSwitchClick(next);
      window.setTimeout(() => playRelayClick(next), 55);
      return next;
    });
  };

  return (
    <div
      className="rounded-2xl border-2 overflow-hidden card-pop-in transition-colors"
      style={{ backgroundColor: pal.bg, borderColor: pulseOn ? pal.ok : 'rgba(255,255,255,0.14)' }}
    >
      {/* Top interactive strip */}
      <div className="px-4 py-2 flex items-center justify-between gap-2 text-[11px] font-mono border-b border-white/10">
        <span className="font-bold tracking-wider uppercase" style={{ color: pal.accent }}>
          {trackId === 'sensor'
            ? `Sensor Lab · S${stageNumber}-Q${questionNumber}`
            : trackId === 'maintenance'
              ? `Diagnostik · S${stageNumber}-Q${questionNumber}`
              : trackId === 'ladder'
                ? `Logika Ladder · S${stageNumber}-Q${questionNumber}`
                : `Skenario Pabrik · S${stageNumber}-Q${questionNumber}`}
        </span>
        <button
          type="button"
          onClick={toggleInteractive}
          className="px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold cursor-pointer transition-all active:scale-95"
          style={{
            backgroundColor: pulseOn ? pal.ok : 'rgba(255,255,255,0.12)',
            color: pulseOn ? '#0F172A' : '#E2E8F0',
          }}
        >
          {pulseOn ? `● UJI AKTIF (${addrIn}=1)` : `○ Uji Sinyal ${addrIn}`}
        </button>
      </div>

      {/* Bespoke visual canvas per track & seed variant */}
      <div className="p-2 flex justify-center">
        <svg viewBox="0 0 640 165" className="w-full h-auto max-h-[190px]" role="img" aria-label={`Ilustrasi soal ${questionNumber}`}>
          <defs>
            <pattern id={`grid-${questionId}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="640" height="165" fill={`url(#grid-${questionId})`} />

          {/* ================= SENSOR TRACK (6 DISTINCT DESIGNS) ================= */}
          {trackId === 'sensor' && (
            <g>
              {variant % 3 === 0 && (
                <>
                  {/* Inductive / Capacitive / Photoelectric probe + moving metallic target */}
                  <rect x="28" y="34" width="122" height="96" rx="14" fill={pal.panel} stroke={pulseOn ? pal.ok : pal.accent} strokeWidth="2.5" />
                  <rect x="150" y="64" width="46" height="36" rx="6" fill={pulseOn ? pal.ok : '#64748B'} />
                  <text x="89" y="70" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900" fontFamily="monospace">
                    {low.includes('pnp') ? 'PNP SRC' : low.includes('npn') ? 'NPN SNK' : 'PROXIMITY'}
                  </text>
                  <text x="89" y="88" textAnchor="middle" fill={pal.warm} fontSize="10" fontWeight="800" fontFamily="monospace">
                    Sn={distMm}mm
                  </text>
                  <text x="89" y="106" textAnchor="middle" fill={pulseOn ? pal.ok : '#94A3B8'} fontSize="9.5" fontWeight="800" fontFamily="monospace">
                    {voltage}
                  </text>

                  {/* Animated Sensing Cone / Beam */}
                  <polygon
                    points={`196,72 ${pulseOn ? 278 : 300},46 ${pulseOn ? 278 : 300},118 196,92`}
                    fill={pulseOn ? pal.ok : pal.accent}
                    opacity={pulseOn ? '0.32' : '0.14'}
                  />
                  <line
                    x1="196"
                    y1="82"
                    x2={pulseOn ? 278 : 326}
                    y2="82"
                    stroke={pulseOn ? pal.ok : pal.accent}
                    strokeWidth="2.5"
                    strokeDasharray="6 5"
                    className="ladder-flow-active"
                  />

                  {/* Moving Target Block */}
                  <g transform={`translate(${pulseOn ? 278 : 326}, 48)`} style={{ transition: 'transform 0.35s cubic-bezier(0.34,1.56,0.64,1)' }}>
                    <rect x="0" y="0" width="58" height="68" rx="10" fill={pulseOn ? pal.warm : '#475569'} stroke="#FFFFFF" strokeWidth="2" />
                    <text x="29" y="38" textAnchor="middle" fill="#100F3E" fontSize="10" fontWeight="900" fontFamily="monospace">
                      {low.includes('logam') ? 'METAL' : 'OBJEK'}
                    </text>
                  </g>

                  {/* Wiring to PLC Input Card */}
                  <path
                    d="M 89 130 V 148 H 522 V 128"
                    fill="none"
                    stroke={pulseOn ? pal.ok : '#64748B'}
                    strokeWidth="3.5"
                    strokeDasharray={pulseOn ? '10 6' : 'none'}
                    className={pulseOn ? 'ladder-flow-active' : ''}
                  />
                  <rect x="448" y="34" width="160" height="94" rx="14" fill={pal.panel} stroke={pulseOn ? pal.ok : '#475569'} strokeWidth="2.5" />
                  <circle cx="478" cy="60" r="8" fill={pulseOn ? pal.ok : '#334155'} />
                  <text x="496" y="64" fill="#FFFFFF" fontSize="11" fontWeight="900" fontFamily="monospace">
                    DI {addrIn}
                  </text>
                  <text x="528" y="89" textAnchor="middle" fill={pulseOn ? pal.ok : '#94A3B8'} fontSize="12" fontWeight="900" fontFamily="monospace">
                    {pulseOn ? 'LOGIC = 1' : 'LOGIC = 0'}
                  </text>
                  <text x="528" y="108" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
                    COM → {low.includes('npn') ? '+24V' : '0V GND'}
                  </text>
                </>
              )}

              {variant % 3 === 1 && (() => {
                const iwMatch = prompt.match(/\b(IW\d+|AIW\d+|D\d+)\b/i);
                const aiLabel = iwMatch ? iwMatch[1].toUpperCase() : 'IW64';
                const unitLabel = low.includes('tekanan') || low.includes('bar')
                  ? 'BAR LOOP'
                  : low.includes('suhu') || low.includes('°c') || low.includes('pt100')
                    ? 'TEMP LOOP'
                    : low.includes('cm') || low.includes('level') || low.includes('tangki')
                      ? 'LEVEL LOOP'
                      : 'ANALOG LOOP';
                const maDisplay = pulseOn ? 18.4 : Number(maVal);
                const rawCount = Math.round(((maDisplay - 4) / 16) * 27648);
                return (
                <>
                  {/* Analog 4-20 mA Transmitter & Live Gauge */}
                  <rect x="34" y="28" width="150" height="108" rx="16" fill={pal.panel} stroke={pal.accent} strokeWidth="2.5" />
                  <circle cx="109" cy="74" r="30" fill="#0F172A" stroke={pulseOn ? pal.ok : pal.warm} strokeWidth="3" />
                  <line
                    x1="109"
                    y1="74"
                    x2={109 + Math.cos(((pulseOn ? -25 : -130 + (seed % 80)) * Math.PI) / 180) * 22}
                    y2={74 + Math.sin(((pulseOn ? -25 : -130 + (seed % 80)) * Math.PI) / 180) * 22}
                    stroke={pulseOn ? pal.ok : pal.warm}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="109" cy="74" r="4" fill="#FFFFFF" />
                  <text x="109" y="122" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900" fontFamily="monospace">
                    {pulseOn ? `UJI ${maDisplay.toFixed(1)} mA` : `SIM ${maDisplay.toFixed(1)} mA`}
                  </text>

                  {/* Animated Signal Loop Wire */}
                  <line
                    x1="184"
                    y1="66"
                    x2="424"
                    y2="66"
                    stroke={pulseOn ? pal.ok : pal.accent}
                    strokeWidth="4"
                    strokeDasharray="10 6"
                    className="ladder-flow-active"
                  />
                  <line
                    x1="424"
                    y1="98"
                    x2="184"
                    y2="98"
                    stroke="#475569"
                    strokeWidth="3"
                  />
                  <rect x="242" y="42" width="128" height="28" rx="8" fill={pal.panel} stroke={pal.accent} strokeWidth="1.5" />
                  <text x="306" y="60" textAnchor="middle" fill={pal.warm} fontSize="10.5" fontWeight="900" fontFamily="monospace">
                    {unitLabel}
                  </text>
                  <text x="306" y="116" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
                    Skema 4–20 mA (0–27648)
                  </text>

                  {/* ADC Conversion Card */}
                  <rect x="424" y="28" width="182" height="108" rx="16" fill={pal.panel} stroke={pulseOn ? pal.ok : pal.accent} strokeWidth="2.5" />
                  <text x="515" y="54" textAnchor="middle" fill={pal.accent} fontSize="11" fontWeight="900" fontFamily="monospace">
                    AI MODUL {aiLabel}
                  </text>
                  <rect x="444" y="68" width="142" height="20" rx="6" fill="#0F172A" />
                  <rect
                    x="446"
                    y="70"
                    width={pulseOn ? 128 : Math.max(18, Math.round((rawCount / 27648) * 138))}
                    height="16"
                    rx="4"
                    fill={pulseOn ? pal.ok : pal.accent}
                    style={{ transition: 'width 0.35s ease' }}
                  />
                  <text x="515" y="112" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900" fontFamily="monospace">
                    {rawCount} cnt
                  </text>
                </>
                );
              })()}

              {variant % 3 === 2 && (
                <>
                  {/* Photoelectric Conveyor Gate with Reflector */}
                  <rect x="52" y="112" width="536" height="24" rx="12" fill="#334155" stroke="#64748B" strokeWidth="2" />
                  <line x1="74" y1="124" x2="566" y2="124" stroke={pal.accent} strokeWidth="2.5" strokeDasharray="12 10" className="ladder-flow-active" />
                  {/* Emitter & Reflector Towers */}
                  <rect x="230" y="26" width="28" height="86" rx="6" fill={pal.panel} stroke={pal.accent} strokeWidth="2" />
                  <rect x="382" y="26" width="28" height="86" rx="6" fill={pal.panel} stroke={pal.warm} strokeWidth="2" />
                  <line
                    x1="258"
                    y1="56"
                    x2={pulseOn ? 302 : 382}
                    y2="56"
                    stroke={pulseOn ? '#FF4B4B' : pal.ok}
                    strokeWidth="3.5"
                  />
                  {/* Moving Carton */}
                  <g transform={`translate(${pulseOn ? 298 : 118}, 64)`} style={{ transition: 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1)' }}>
                    <rect x="0" y="0" width="48" height="48" rx="8" fill={pal.warm} stroke="#FDE68A" strokeWidth="2" />
                    <text x="24" y="28" textAnchor="middle" fill="#100F3E" fontSize="10" fontWeight="900" fontFamily="monospace">PKG</text>
                  </g>
                  <text x="320" y="20" textAnchor="middle" fill={pulseOn ? '#FF4B4B' : pal.ok} fontSize="10.5" fontWeight="900" fontFamily="monospace">
                    {pulseOn ? `BERKAS TERPOTONG → ${addrIn}=1` : 'BERKAS SINAR UTUH'}
                  </text>
                </>
              )}
            </g>
          )}

          {/* ================= MAINTENANCE TRACK ================= */}
          {trackId === 'maintenance' && (
            <g>
              {/* MCB -> Contactor -> TOR -> Motor diagnostic path */}
              <text x="32" y="24" fill="#94A3B8" fontSize="10" fontWeight="800" fontFamily="monospace">
                PANEL DAYA {voltage} · TITIK UJI #{stageNumber}.{questionNumber}
              </text>
              {[
                { x: 40, title: 'MCB', sub: 'Proteksi', ok: true },
                { x: 178, title: `KM${(seed % 4) + 1}`, sub: 'Kontaktor', ok: !pulseOn || variant % 2 === 0 },
                { x: 316, title: 'TOR 95-96', sub: 'Overload', ok: pulseOn ? variant % 2 === 1 : true },
              ].map((blk, i) => (
                <g key={blk.title}>
                  <rect
                    x={blk.x}
                    y="42"
                    width="102"
                    height="78"
                    rx="12"
                    fill={pal.panel}
                    stroke={blk.ok ? pal.ok : '#FF4B4B'}
                    strokeWidth="2.5"
                  />
                  <text x={blk.x + 51} y="74" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900" fontFamily="monospace">
                    {blk.title}
                  </text>
                  <text x={blk.x + 51} y="92" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
                    {blk.sub}
                  </text>
                  <circle cx={blk.x + 51} cy="108" r="4.5" fill={blk.ok ? pal.ok : '#FF4B4B'} />
                  {i < 2 && (
                    <line
                      x1={blk.x + 102}
                      y1="81"
                      x2={blk.x + 138}
                      y2="81"
                      stroke={blk.ok ? pal.ok : '#FF4B4B'}
                      strokeWidth="4"
                      strokeDasharray="8 6"
                      className="ladder-flow-active"
                    />
                  )}
                </g>
              ))}
              <line x1="418" y1="81" x2="466" y2="81" stroke={pulseOn ? pal.warm : pal.ok} strokeWidth="4" strokeDasharray="8 6" className="ladder-flow-active" />
              {/* Rotating Motor */}
              <g transform="translate(524, 82)">
                <circle cx="0" cy="0" r="44" fill={pal.panel} stroke={pulseOn ? pal.ok : pal.accent} strokeWidth="3" />
                <g transform={`rotate(${angleOffset})`}>
                  {pulseOn && (
                    <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="1.1s" repeatCount="indefinite" />
                  )}
                  <line x1="-26" y1="0" x2="26" y2="0" stroke={pulseOn ? pal.ok : '#64748B'} strokeWidth="6" strokeLinecap="round" />
                  <line x1="0" y1="-26" x2="0" y2="26" stroke={pulseOn ? pal.accent : '#64748B'} strokeWidth="6" strokeLinecap="round" />
                </g>
                <circle cx="0" cy="0" r="8" fill="#FFFFFF" />
                <text x="0" y="59" textAnchor="middle" fill={pal.warm} fontSize="10" fontWeight="900" fontFamily="monospace">
                  {pulseOn ? `${rpm} RPM` : 'STANDBY'}
                </text>
              </g>
              {/* Digital Multimeter readout badge */}
              <rect x="40" y="132" width="378" height="22" rx="6" fill="rgba(255,255,255,0.06)" />
              <text x="229" y="147" textAnchor="middle" fill={pulseOn ? pal.ok : pal.warm} fontSize="10" fontWeight="800" fontFamily="monospace">
                DMM UJI: {pulseOn ? 'Kontinuitas 0.2 Ω · Arus Normal' : 'Klik "Uji Sinyal" untuk simulasi pembacaan multimeter'}
              </text>
            </g>
          )}

          {/* ================= LADDER LOGIC TRACK ================= */}
          {trackId === 'ladder' && (
            <g>
              {/* Live Interactive Ladder Rung Preview with Moving Current Dots */}
              <line x1="48" y1="22" x2="48" y2="142" stroke={pal.ok} strokeWidth="5" strokeLinecap="round" />
              <line x1="592" y1="22" x2="592" y2="142" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
              <line
                x1="48"
                y1="78"
                x2="592"
                y2="78"
                stroke={pulseOn ? pal.ok : '#475569'}
                strokeWidth={pulseOn ? '4' : '2.5'}
                strokeDasharray={pulseOn ? '10 6' : 'none'}
                className={pulseOn ? 'ladder-flow-active' : ''}
              />
              {/* Element 1: Contact */}
              <rect x="132" y="42" width="66" height="72" rx="10" fill={pal.bg} />
              <line x1="150" y1="58" x2="150" y2="98" stroke={pulseOn ? pal.ok : '#E2E8F0'} strokeWidth="4" strokeLinecap="round" />
              <line x1="180" y1="58" x2="180" y2="98" stroke={pulseOn ? pal.ok : '#E2E8F0'} strokeWidth="4" strokeLinecap="round" />
              {variant % 2 === 1 && (
                <line x1="152" y1="96" x2="178" y2="60" stroke={pulseOn ? pal.ok : '#E2E8F0'} strokeWidth="3.2" />
              )}
              <text x="165" y="44" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900" fontFamily="monospace">{addrIn}</text>
              <text x="165" y="122" textAnchor="middle" fill={pal.accent} fontSize="9.5" fontWeight="800" fontFamily="monospace">
                {variant % 2 === 1 ? 'NC' : 'NO'}
              </text>

              {/* Element 2: Function Block (TON/TOF/CTU/MOV) */}
              <rect x="274" y="38" width="128" height="80" rx="10" fill={pal.panel} stroke={pulseOn ? pal.ok : pal.accent} strokeWidth="2.5" />
              <rect x="276" y="40" width="124" height="22" rx="8" fill={pulseOn ? 'rgba(88,204,2,0.28)' : 'rgba(255,255,255,0.08)'} />
              <text x="338" y="55" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900" fontFamily="monospace">
                {['TON', 'TOF', 'CTU', 'MOV', 'ADD', 'GEQ'][variant]}
              </text>
              <text x="338" y="82" textAnchor="middle" fill={pal.warm} fontSize="10.5" fontWeight="800" fontFamily="monospace">
                {variant < 2 ? `PT: ${1 + (seed % 5)}s` : variant === 2 ? `PV: ${3 + (seed % 7)}` : `D100=${10 + (seed % 90)}`}
              </text>
              <rect x="292" y="96" width="92" height="10" rx="5" fill="#0F172A" />
              <rect
                x="293"
                y="97"
                width={pulseOn ? 90 : 20}
                height="8"
                rx="4"
                fill={pulseOn ? pal.ok : pal.accent}
                style={{ transition: 'width 0.5s ease' }}
              />

              {/* Element 3: Output Coil */}
              <rect x="478" y="44" width="60" height="68" rx="10" fill={pal.bg} />
              <path d="M 494 58 Q 480 78 494 98" fill="none" stroke={pulseOn ? pal.ok : '#E2E8F0'} strokeWidth="4" strokeLinecap="round" />
              <path d="M 522 58 Q 536 78 522 98" fill="none" stroke={pulseOn ? pal.ok : '#E2E8F0'} strokeWidth="4" strokeLinecap="round" />
              {pulseOn && <circle cx="508" cy="78" r="14" fill="rgba(88,204,2,0.28)" />}
              <text x="508" y="44" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900" fontFamily="monospace">{addrOut}</text>
              <text x="508" y="122" textAnchor="middle" fill={pulseOn ? pal.ok : '#94A3B8'} fontSize="9.5" fontWeight="900" fontFamily="monospace">
                {pulseOn ? '[ON]' : '[OFF]'}
              </text>
            </g>
          )}

          {/* ================= SITUATIONAL JUDGEMENT TRACK ================= */}
          {trackId === 'sjt' && (
            <g>
              {/* Distinctive Industrial Control Room / Plant Bay Scene */}
              <rect x="34" y="28" width="232" height="110" rx="14" fill={pal.panel} stroke={pulseOn ? pal.ok : pal.accent} strokeWidth="2.5" />
              <text x="150" y="54" textAnchor="middle" fill={pal.accent} fontSize="11" fontWeight="900" fontFamily="monospace">
                {['AREA LINE A', 'RUANG PANEL', 'ZONA KEMAS', 'STASIUN POMPA', 'LINE SORTIR', 'AREA BOILER'][variant]}
              </text>
              {/* Live beacon lamps */}
              <circle cx="96" cy="92" r="16" fill={pulseOn ? pal.ok : '#334155'} />
              <text x="96" y="122" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">AUTO</text>
              <circle cx="150" cy="92" r="16" fill={pulseOn ? '#334155' : pal.warm} />
              <text x="150" y="122" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">SIAGA</text>
              <circle cx="204" cy="92" r="16" fill="#334155" stroke="#FF4B4B" strokeWidth="2" />
              <text x="204" y="122" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">E-STOP</text>

              {/* Safety Protocol Timeline */}
              <line x1="296" y1="84" x2="594" y2="84" stroke="rgba(255,255,255,0.2)" strokeWidth="4" strokeLinecap="round" />
              {[
                { x: 318, lbl: '1. AMAN', c: pal.ok },
                { x: 408, lbl: '2. LOTO', c: pal.warm },
                { x: 498, lbl: '3. CEK I/O', c: pal.accent },
                { x: 582, lbl: '4. UJI', c: '#C084FC' },
              ].map((st, i) => (
                <g key={st.lbl}>
                  <circle
                    cx={st.x}
                    cy="84"
                    r={pulseOn && i === seed % 4 ? 17 : 13}
                    fill={st.c}
                    opacity={pulseOn ? 1 : 0.78}
                    style={{ transition: 'r 0.25s ease' }}
                  />
                  <text x={st.x} y="116" textAnchor="middle" fill="#E2E8F0" fontSize="9.5" fontWeight="800" fontFamily="monospace">
                    {st.lbl}
                  </text>
                </g>
              ))}
              <text x="448" y="48" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900">
                Keputusan Insinyur · Prioritas Keselamatan & Diagnostik
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
