import type {
  ElementEvalResult,
  LadderElement,
  LadderProgram,
  PlcMemoryState,
  ScanResult,
} from '../../types/plc';
import { VENDOR_PROFILES } from '../../data/vendors';

interface LadderDiagramProps {
  program: LadderProgram;
  state?: PlcMemoryState;
  scanResult?: ScanResult;
  compact?: boolean;
  showFaults?: boolean;
  highlightNetworkIndex?: number;
  dark?: boolean;
}

const ENERGIZED = '#58CC02';
const IDLE_DARK = '#64748B';
const IDLE_LIGHT = '#94A3B8';
const FAULT_RED = '#FF4B4B';

function isCoilKind(kind: LadderElement['kind']) {
  return kind === 'OUT' || kind === 'SET' || kind === 'RST';
}

function isContactKind(kind: LadderElement['kind']) {
  return kind === 'NO' || kind === 'NC' || kind === 'P_EDGE' || kind === 'N_EDGE';
}

function getElementEval(
  el: LadderElement,
  scanResult?: ScanResult
): ElementEvalResult | undefined {
  return scanResult?.elementResults[el.id];
}

function renderContactSvg(
  el: LadderElement,
  x: number,
  y: number,
  w: number,
  evalRes: ElementEvalResult | undefined,
  state: PlcMemoryState | undefined,
  dark: boolean,
  showFaults: boolean
) {
  const idle = dark ? IDLE_DARK : IDLE_LIGHT;
  const active = Boolean(evalRes?.powerOut);
  const inActive = Boolean(evalRes?.powerIn);
  const strokeLeft = evalRes ? (inActive ? ENERGIZED : idle) : idle;
  const strokeRight = evalRes ? (active ? ENERGIZED : idle) : idle;
  const strokeBody = showFaults && el.faulty ? FAULT_RED : active ? ENERGIZED : dark ? '#E2E8F0' : '#334155';
  const textColor = dark ? '#F1F5F9' : '#1E293B';
  const subColor = dark ? '#94A3B8' : '#64748B';

  const mid = x + w / 2;
  const gap = 11;
  const bitVal =
    state && el.address
      ? el.address in state.bits
        ? state.bits[el.address]
          ? '1'
          : '0'
        : undefined
      : undefined;

  return (
    <g key={el.id}>
      {/* Fault highlight box */}
      {showFaults && el.faulty && (
        <rect
          x={x + 4}
          y={y - 34}
          width={w - 8}
          height={bitVal !== undefined ? 79 : el.tag ? 69 : 56}
          rx={8}
          fill="rgba(255,75,75,0.12)"
          stroke={FAULT_RED}
          strokeWidth={1.5}
          strokeDasharray="4 2"
        />
      )}
      {/* Left & Right connecting wires with live animated current pulses */}
      <line
        x1={x}
        y1={y}
        x2={mid - gap}
        y2={y}
        stroke={strokeLeft}
        strokeWidth={inActive ? 3.5 : 2}
        strokeDasharray={inActive ? '7 5' : 'none'}
        className={inActive ? 'ladder-flow-active' : ''}
      />
      <line
        x1={mid + gap}
        y1={y}
        x2={x + w}
        y2={y}
        stroke={strokeRight}
        strokeWidth={active ? 3.5 : 2}
        strokeDasharray={active ? '7 5' : 'none'}
        className={active ? 'ladder-flow-active' : ''}
      />
      {/* Contact plates */}
      <line x1={mid - gap} y1={y - 14} x2={mid - gap} y2={y + 14} stroke={strokeBody} strokeWidth={2.8} strokeLinecap="round" />
      <line x1={mid + gap} y1={y - 14} x2={mid + gap} y2={y + 14} stroke={strokeBody} strokeWidth={2.8} strokeLinecap="round" />
      {/* Slash for NC */}
      {el.kind === 'NC' && (
        <line x1={mid - gap + 3} y1={y + 13} x2={mid + gap - 3} y2={y - 13} stroke={strokeBody} strokeWidth={2.4} strokeLinecap="round" />
      )}
      {/* Edge marker P / N */}
      {(el.kind === 'P_EDGE' || el.kind === 'N_EDGE') && (
        <text x={mid} y={y + 5} textAnchor="middle" fill={strokeBody} fontSize={13} fontWeight={800} fontFamily="JetBrains Mono, monospace">
          {el.kind === 'P_EDGE' ? 'P' : 'N'}
        </text>
      )}
      {/* Address label */}
      <text x={mid} y={y - 21} textAnchor="middle" fill={textColor} fontSize={11.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">
        {el.address}
      </text>
      {/* Tag / symbolic name */}
      {el.tag && (
        <text x={mid} y={y + 27} textAnchor="middle" fill={subColor} fontSize={9.5} fontWeight={600} fontFamily="Nunito, sans-serif">
          {el.tag.slice(0, 14)}
        </text>
      )}
      {/* State pill text (no hue-only signaling) */}
      {bitVal !== undefined && (
        <text
          x={mid}
          y={y + 39}
          textAnchor="middle"
          fill={bitVal === '1' ? ENERGIZED : subColor}
          fontSize={9}
          fontWeight={800}
          fontFamily="JetBrains Mono, monospace"
        >
          [{bitVal === '1' ? '1' : '0'}]
        </text>
      )}
    </g>
  );
}

function renderCoilSvg(
  el: LadderElement,
  x: number,
  y: number,
  w: number,
  evalRes: ElementEvalResult | undefined,
  state: PlcMemoryState | undefined,
  dark: boolean,
  showFaults: boolean
) {
  const idle = dark ? IDLE_DARK : IDLE_LIGHT;
  const inActive = Boolean(evalRes?.powerIn);
  const strokeWire = evalRes ? (inActive ? ENERGIZED : idle) : idle;
  const bitVal = state && el.address ? Boolean(state.bits[el.address]) : false;
  const strokeBody = showFaults && el.faulty ? FAULT_RED : bitVal || inActive ? ENERGIZED : dark ? '#E2E8F0' : '#334155';
  const textColor = dark ? '#F1F5F9' : '#1E293B';
  const subColor = dark ? '#94A3B8' : '#64748B';
  const mid = x + w / 2;

  return (
    <g key={el.id}>
      {showFaults && el.faulty && (
        <rect
          x={x + 4}
          y={y - 34}
          width={w - 8}
          height={state && el.address ? 79 : el.tag ? 69 : 58}
          rx={8}
          fill="rgba(255,75,75,0.12)"
          stroke={FAULT_RED}
          strokeWidth={1.5}
          strokeDasharray="4 2"
        />
      )}
      <line
        x1={x}
        y1={y}
        x2={mid - 16}
        y2={y}
        stroke={strokeWire}
        strokeWidth={inActive ? 3.5 : 2}
        strokeDasharray={inActive ? '7 5' : 'none'}
        className={inActive ? 'ladder-flow-active' : ''}
      />
      <line
        x1={mid + 16}
        y1={y}
        x2={x + w}
        y2={y}
        stroke={strokeWire}
        strokeWidth={inActive ? 3.5 : 2}
        strokeDasharray={inActive ? '7 5' : 'none'}
        className={inActive ? 'ladder-flow-active' : ''}
      />
      {/* Parentheses arc coil */}
      <path
        d={`M ${mid - 11} ${y - 14} Q ${mid - 21} ${y} ${mid - 11} ${y + 14}`}
        fill="none"
        stroke={strokeBody}
        strokeWidth={2.8}
        strokeLinecap="round"
      />
      <path
        d={`M ${mid + 11} ${y - 14} Q ${mid + 21} ${y} ${mid + 11} ${y + 14}`}
        fill="none"
        stroke={strokeBody}
        strokeWidth={2.8}
        strokeLinecap="round"
      />
      {bitVal && (
        <circle cx={mid} cy={y} r={10} fill="rgba(88,204,2,0.18)" />
      )}
      {(el.kind === 'SET' || el.kind === 'RST') && (
        <text x={mid} y={y + 4.5} textAnchor="middle" fill={strokeBody} fontSize={12} fontWeight={800} fontFamily="JetBrains Mono, monospace">
          {el.kind === 'SET' ? 'S' : 'R'}
        </text>
      )}
      <text x={mid} y={y - 21} textAnchor="middle" fill={textColor} fontSize={11.5} fontWeight={700} fontFamily="JetBrains Mono, monospace">
        {el.address}
      </text>
      {el.tag && (
        <text x={mid} y={y + 27} textAnchor="middle" fill={subColor} fontSize={9.5} fontWeight={600} fontFamily="Nunito, sans-serif">
          {el.tag.slice(0, 14)}
        </text>
      )}
      {state && el.address && (
        <text
          x={mid}
          y={y + 39}
          textAnchor="middle"
          fill={bitVal ? ENERGIZED : subColor}
          fontSize={9}
          fontWeight={800}
          fontFamily="JetBrains Mono, monospace"
        >
          {bitVal ? '[ON]' : '[OFF]'}
        </text>
      )}
    </g>
  );
}

function renderBlockSvg(
  el: LadderElement,
  x: number,
  y: number,
  w: number,
  evalRes: ElementEvalResult | undefined,
  state: PlcMemoryState | undefined,
  dark: boolean,
  showFaults: boolean
) {
  const idle = dark ? IDLE_DARK : IDLE_LIGHT;
  const inActive = Boolean(evalRes?.powerIn);
  const outActive = Boolean(evalRes?.powerOut);
  const boxW = w - 20;
  const boxX = x + 10;
  const ops = el.operands ?? {};
  const entries = Object.entries(ops);
  const boxH = Math.max(66, 36 + entries.length * 16 + (el.instanceName ? 14 : 0));
  const boxY = y - 28;

  const borderColor =
    showFaults && el.faulty
      ? FAULT_RED
      : outActive
        ? ENERGIZED
        : inActive
          ? '#1CB0F6'
          : dark
            ? '#334155'
            : '#CBD5E1';
  const headerBg =
    showFaults && el.faulty
      ? 'rgba(255,75,75,0.22)'
      : outActive
        ? 'rgba(88,204,2,0.22)'
        : inActive
          ? 'rgba(28,176,246,0.22)'
          : dark
            ? '#1E293B'
            : '#F1F5F9';
  const bodyBg = dark ? '#0F172A' : '#FFFFFF';
  const titleText = el.displaySymbol || el.kind;

  // Live timer/counter readout
  let liveLine: string | undefined;
  if (state && el.instanceName) {
    if (el.instanceName in state.timers) {
      const t = state.timers[el.instanceName];
      liveLine = `ET: ${t.ET}ms  Q: ${t.Q ? 1 : 0}`;
    } else if (el.instanceName in state.counters) {
      const c = state.counters[el.instanceName];
      liveLine = `CV: ${c.CV}/${c.PV}  Q: ${c.Q ? 1 : 0}`;
    }
  } else if (evalRes?.summary) {
    liveLine = evalRes.summary;
  }

  return (
    <g key={el.id}>
      {/* Left/Right wires with live current pulse */}
      <line
        x1={x}
        y1={y}
        x2={boxX}
        y2={y}
        stroke={inActive ? ENERGIZED : idle}
        strokeWidth={inActive ? 3.5 : 2}
        strokeDasharray={inActive ? '7 5' : 'none'}
        className={inActive ? 'ladder-flow-active' : ''}
      />
      <line
        x1={boxX + boxW}
        y1={y}
        x2={x + w}
        y2={y}
        stroke={outActive ? ENERGIZED : idle}
        strokeWidth={outActive ? 3.5 : 2}
        strokeDasharray={outActive ? '7 5' : 'none'}
        className={outActive ? 'ladder-flow-active' : ''}
      />
      {/* Box container */}
      <rect x={boxX} y={boxY} width={boxW} height={boxH + (liveLine ? 14 : 0)} rx={8} fill={bodyBg} stroke={borderColor} strokeWidth={2} />
      <path d={`M ${boxX} ${boxY + 24} L ${boxX + boxW} ${boxY + 24}`} stroke={borderColor} strokeWidth={1.2} />
      <rect x={boxX + 1} y={boxY + 1} width={boxW - 2} height={22} rx={7} fill={headerBg} />
      <text
        x={boxX + boxW / 2}
        y={boxY + 16}
        textAnchor="middle"
        fill={dark ? '#FFFFFF' : '#0F172A'}
        fontSize={11.5}
        fontWeight={800}
        fontFamily="JetBrains Mono, monospace"
      >
        {titleText}
      </text>
      {el.instanceName && (
        <text
          x={boxX + boxW / 2}
          y={boxY - 6}
          textAnchor="middle"
          fill={dark ? '#93C5FD' : '#0284C7'}
          fontSize={10.5}
          fontWeight={700}
          fontFamily="JetBrains Mono, monospace"
        >
          {el.instanceName}
        </text>
      )}
      {entries.map(([k, v], idx) => (
        <g key={k}>
          <text
            x={boxX + 8}
            y={boxY + 40 + idx * 16}
            fill={dark ? '#94A3B8' : '#64748B'}
            fontSize={9.5}
            fontWeight={700}
            fontFamily="JetBrains Mono, monospace"
          >
            {k}:
          </text>
          <text
            x={boxX + boxW - 8}
            y={boxY + 40 + idx * 16}
            textAnchor="end"
            fill={dark ? '#F8FAFC' : '#1E293B'}
            fontSize={10}
            fontWeight={700}
            fontFamily="JetBrains Mono, monospace"
          >
            {v}
          </text>
        </g>
      ))}
      {liveLine && (
        <>
          {state && el.instanceName && (el.instanceName in state.timers || el.instanceName in state.counters) && (
            <>
              <rect x={boxX + 8} y={boxY + boxH - 9} width={boxW - 16} height={5} rx={2.5} fill={dark ? '#1E293B' : '#E2E8F0'} />
              <rect
                x={boxX + 8}
                y={boxY + boxH - 9}
                width={Math.max(
                  0,
                  Math.min(
                    boxW - 16,
                    ((el.instanceName in state.timers
                      ? state.timers[el.instanceName].ET / Math.max(1, state.timers[el.instanceName].PT)
                      : state.counters[el.instanceName].CV / Math.max(1, state.counters[el.instanceName].PV)) *
                      (boxW - 16))
                  )
                )}
                height={5}
                rx={2.5}
                fill={outActive ? ENERGIZED : '#FFC800'}
              />
            </>
          )}
          <text
            x={boxX + boxW / 2}
            y={boxY + boxH + 8}
            textAnchor="middle"
            fill={outActive ? ENERGIZED : dark ? '#38BDF8' : '#0284C7'}
            fontSize={9}
            fontWeight={800}
            fontFamily="JetBrains Mono, monospace"
          >
            {liveLine}
          </text>
        </>
      )}
    </g>
  );
}

export function LadderDiagram({
  program,
  state,
  scanResult,
  compact = false,
  showFaults = false,
  highlightNetworkIndex,
  dark = false,
}: LadderDiagramProps) {
  const vendorProfile = VENDOR_PROFILES[program.vendor];

  return (
    <div
      className={`rounded-2xl border-2 overflow-hidden ${
        dark
          ? 'bg-[#100F3E] border-white/15 text-white'
          : 'bg-[#F8FAFC] border-[#E5E5E5] text-[#4B4B4B]'
      }`}
    >
      {/* Header metadata bar (clean unboxed text with separators) */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b text-xs ${
          dark ? 'border-white/10 bg-white/5 text-slate-300' : 'border-[#E5E5E5] bg-white text-[#777777]'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className={`font-extrabold ${dark ? 'text-white' : 'text-[#4B4B4B]'}`}>
            {program.title}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono font-semibold" style={{ color: vendorProfile.accentColor }}>
            {vendorProfile.shortName}
          </span>
          <span aria-hidden="true">·</span>
          <span>{program.plcFamily}</span>
        </div>
        {scanResult && (
          <span className="font-mono text-[11px] font-bold text-[#58CC02]">
            Scan #{state?.scanCount ?? 0}
          </span>
        )}
      </div>

      {/* Networks */}
      <div className="divide-y divide-slate-200/70 dark:divide-white/10">
        {program.networks.map((net, nIdx) => {
          const isHighlighted = highlightNetworkIndex === nIdx;
          const netRes = scanResult?.networkResults.find((nr) => nr.networkId === net.id);

          // Compute dynamic layout geometry
          const railLeft = 28;
          const minStepContact = compact ? 92 : 108;
          const minStepBlock = compact ? 148 : 172;

          let totalContentWidth = 0;
          let maxBranchCount = 1;
          let maxBlockHeight = 96;

          for (const el of net.elements) {
            if (el.branches && el.branches.length > 0) {
              maxBranchCount = Math.max(maxBranchCount, el.branches.length);
              const maxCols = Math.max(...el.branches.map((b) => b.length));
              totalContentWidth += Math.max(1, maxCols) * minStepContact + 26;
            } else if (isContactKind(el.kind) || isCoilKind(el.kind)) {
              totalContentWidth += minStepContact;
            } else {
              totalContentWidth += minStepBlock;
              const opsCount = Object.keys(el.operands ?? {}).length;
              maxBlockHeight = Math.max(maxBlockHeight, 76 + opsCount * 18);
            }
          }

          const railRight = Math.max(railLeft + totalContentWidth + 32, compact ? 520 : 660);
          const svgWidth = railRight + 28;
          const rowHeight = Math.max(maxBlockHeight + 32, maxBranchCount * 76 + 38);
          const baseY = 50;
          const svgHeight = Math.max(122, rowHeight + 22);

          let cursorX = railLeft + 10;

          return (
            <div
              key={net.id}
              className={`px-3 py-3 transition-colors ${
                isHighlighted || netRes?.outputEnergized
                  ? dark
                    ? 'bg-[#58CC02]/8'
                    : 'bg-[#58CC02]/6'
                  : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 mb-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-[#1CB0F6]">
                    Network {net.number}
                  </span>
                  <span className={`font-bold ${dark ? 'text-white' : 'text-[#4B4B4B]'}`}>
                    {net.title}
                  </span>
                </div>
                {netRes && (
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      netRes.outputEnergized ? 'text-[#58CC02]' : dark ? 'text-slate-400' : 'text-[#777777]'
                    }`}
                  >
                    {netRes.outputEnergized ? '● RUN = TRUE' : '○ RUN = FALSE'}
                  </span>
                )}
              </div>
              {net.comment && (
                <p className={`px-1 mb-2 text-[11.5px] ${dark ? 'text-slate-400' : 'text-[#777777]'}`}>
                  {net.comment}
                </p>
              )}

              <div className="overflow-x-auto">
                <svg
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  className="w-full h-auto min-w-[460px] max-w-full"
                  role="img"
                  aria-label={`Ladder Diagram Network ${net.number}: ${net.title}`}
                >
                  {/* Left & Right Power Rails */}
                  <line x1={railLeft} y1={10} x2={railLeft} y2={svgHeight - 10} stroke={ENERGIZED} strokeWidth={4} strokeLinecap="round" />
                  <line x1={railRight} y1={10} x2={railRight} y2={svgHeight - 10} stroke={dark ? '#475569' : '#94A3B8'} strokeWidth={4} strokeLinecap="round" />
                  {/* Initial stub from left rail */}
                  <line x1={railLeft} y1={baseY} x2={cursorX} y2={baseY} stroke={ENERGIZED} strokeWidth={3} />

                  {/* Elements */}
                  {net.elements.map((el) => {
                    if (el.branches && el.branches.length > 0) {
                      const maxCols = Math.max(...el.branches.map((b) => b.length));
                      const branchW = Math.max(1, maxCols) * minStepContact;
                      const startX = cursorX;
                      const endX = startX + branchW + 24;
                      const branchSpacing = 74;
                      const bottomY = baseY + (el.branches.length - 1) * branchSpacing;
                      const brEval = getElementEval(el, scanResult);
                      const idle = dark ? IDLE_DARK : IDLE_LIGHT;
                      const inLineColor = brEval ? (brEval.powerIn ? ENERGIZED : idle) : ENERGIZED;
                      const outLineColor = brEval ? (brEval.powerOut ? ENERGIZED : idle) : idle;

                      cursorX = endX;
                      return (
                        <g key={el.id}>
                          {/* Left split vertical bar */}
                          <line x1={startX + 8} y1={baseY} x2={startX + 8} y2={bottomY} stroke={inLineColor} strokeWidth={2.5} />
                          <line x1={startX} y1={baseY} x2={startX + 8} y2={baseY} stroke={inLineColor} strokeWidth={2.5} />
                          {/* Right join vertical bar */}
                          <line x1={endX - 8} y1={baseY} x2={endX - 8} y2={bottomY} stroke={outLineColor} strokeWidth={2.5} />
                          <line x1={endX - 8} y1={baseY} x2={endX} y2={baseY} stroke={outLineColor} strokeWidth={2.5} />

                          {el.branches.map((branch, bIdx) => {
                            const by = baseY + bIdx * branchSpacing;
                            const step = branchW / Math.max(1, branch.length);
                            return (
                              <g key={`${el.id}-b${bIdx}`}>
                                {branch.map((child, cIdx) => {
                                  const cx = startX + 8 + cIdx * step;
                                  const childEval = getElementEval(child, scanResult);
                                  if (isContactKind(child.kind)) {
                                    return renderContactSvg(child, cx, by, step, childEval, state, dark, showFaults);
                                  }
                                  return renderBlockSvg(child, cx, by, step, childEval, state, dark, showFaults);
                                })}
                              </g>
                            );
                          })}
                        </g>
                      );
                    }

                    const ev = getElementEval(el, scanResult);
                    const startX = cursorX;
                    if (isContactKind(el.kind)) {
                      cursorX += minStepContact;
                      return renderContactSvg(el, startX, baseY, minStepContact, ev, state, dark, showFaults);
                    }
                    if (isCoilKind(el.kind)) {
                      cursorX += minStepContact;
                      return renderCoilSvg(el, startX, baseY, minStepContact, ev, state, dark, showFaults);
                    }
                    cursorX += minStepBlock;
                    return renderBlockSvg(el, startX, baseY, minStepBlock, ev, state, dark, showFaults);
                  })}

                  {/* Final connecting wire to right power rail */}
                  <line
                    x1={cursorX}
                    y1={baseY}
                    x2={railRight}
                    y2={baseY}
                    stroke={netRes ? (netRes.outputEnergized ? ENERGIZED : dark ? IDLE_DARK : IDLE_LIGHT) : dark ? IDLE_DARK : IDLE_LIGHT}
                    strokeWidth={netRes?.outputEnergized ? 3.5 : 2}
                    strokeDasharray={netRes?.outputEnergized ? '7 5' : 'none'}
                    className={netRes?.outputEnergized ? 'ladder-flow-active' : ''}
                  />
                </svg>
              </div>
            </div>
          );
        })}
      </div>

      {/* Model disclaimer footer */}
      <div
        className={`px-4 py-1.5 text-[11px] border-t ${
          dark ? 'border-white/10 text-slate-400 bg-white/[0.03]' : 'border-[#E5E5E5] text-[#777777] bg-white'
        }`}
      >
        {program.modelNote}
      </div>
    </div>
  );
}
