import type { TimingSpec } from '../../types/plc';

interface TimingDiagramProps {
  spec: TimingSpec;
}

export function TimingDiagram({ spec }: TimingDiagramProps) {
  const cols = spec.timeLabels.length;
  const labelW = 92;
  const plotW = 480;
  const rowH = 54;
  const svgW = labelW + plotW + 24;
  const svgH = 38 + spec.signals.length * rowH;
  const stepX = plotW / Math.max(1, cols - 1);

  return (
    <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E5E5E5] bg-[#F8FAFC] text-xs">
        <span className="font-extrabold text-[#4B4B4B]">{spec.title}</span>
        <span className="font-mono text-[#FF9600] font-bold">Timing Chart</span>
      </div>
      <div className="p-3 overflow-x-auto">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full min-w-[440px] h-auto" role="img" aria-label={spec.title}>
          {/* Vertical time grid */}
          {spec.timeLabels.map((lbl, i) => {
            const x = labelW + i * stepX;
            return (
              <g key={lbl + i}>
                <line x1={x} y1={22} x2={x} y2={svgH - 12} stroke="#E2E8F0" strokeWidth={1} strokeDasharray="3 3" />
                <text x={x} y={14} textAnchor="middle" fontSize={10} fontWeight={700} fill="#64748B" fontFamily="JetBrains Mono, monospace">
                  {lbl}
                </text>
              </g>
            );
          })}

          {spec.signals.map((sig, sIdx) => {
            const topY = 28 + sIdx * rowH;
            const highY = topY + 8;
            const lowY = topY + 38;

            let pathD = '';
            if (sig.kind === 'digital') {
              sig.values.forEach((v, i) => {
                const x = labelW + i * stepX;
                const y = v ? highY : lowY;
                if (i === 0) {
                  pathD = `M ${x} ${y}`;
                } else {
                  const prevY = sig.values[i - 1] ? highY : lowY;
                  if (prevY !== y) pathD += ` L ${x} ${prevY} L ${x} ${y}`;
                  else pathD += ` L ${x} ${y}`;
                }
              });
            } else {
              const maxV = sig.maxVal ?? Math.max(1, ...sig.values);
              sig.values.forEach((v, i) => {
                const x = labelW + i * stepX;
                const y = lowY - (v / maxV) * (lowY - highY);
                pathD += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
              });
            }

            return (
              <g key={sig.name}>
                <text x={12} y={topY + 26} fontSize={11} fontWeight={800} fill={sig.color} fontFamily="JetBrains Mono, monospace">
                  {sig.label}
                </text>
                <line x1={labelW} y1={lowY} x2={labelW + plotW} y2={lowY} stroke="#CBD5E1" strokeWidth={1} />
                <path d={pathD} fill="none" stroke={sig.color} strokeWidth={2.8} strokeLinejoin="round" strokeLinecap="round" />
                {sig.values.map((v, i) => {
                  const x = labelW + i * stepX;
                  const maxV = sig.maxVal ?? Math.max(1, ...sig.values);
                  const y = sig.kind === 'digital' ? (v ? highY : lowY) : lowY - (v / maxV) * (lowY - highY);
                  return (
                    <g key={i}>
                      <circle cx={x} cy={y} r={3} fill={sig.color} />
                      {sig.kind === 'analog' && (
                        <text x={x} y={y - 6} textAnchor="middle" fontSize={8.5} fontWeight={700} fill={sig.color} fontFamily="JetBrains Mono, monospace">
                          {v}{sig.unit ?? ''}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>
      {spec.caption && (
        <div className="px-4 py-2 text-xs text-[#777777] border-t border-[#E5E5E5] bg-[#F8FAFC]">
          {spec.caption}
        </div>
      )}
    </div>
  );
}
