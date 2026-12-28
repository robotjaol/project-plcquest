interface ConfettiBurstProps {
  active: boolean;
}

const SPARKS = [
  { dx: '-90px', dy: '-70px', rot: '-210deg', color: '#58CC02' },
  { dx: '-58px', dy: '-96px', rot: '180deg', color: '#FFC800' },
  { dx: '-24px', dy: '-108px', rot: '-140deg', color: '#1CB0F6' },
  { dx: '18px', dy: '-104px', rot: '220deg', color: '#FF9600' },
  { dx: '56px', dy: '-92px', rot: '-190deg', color: '#CE82FF' },
  { dx: '88px', dy: '-64px', rot: '260deg', color: '#FF4B4B' },
  { dx: '-76px', dy: '-28px', rot: '150deg', color: '#1CB0F6' },
  { dx: '76px', dy: '-26px', rot: '-240deg', color: '#58CC02' },
  { dx: '-38px', dy: '-54px', rot: '280deg', color: '#FF9600' },
  { dx: '38px', dy: '-58px', rot: '-160deg', color: '#FFC800' },
];

export function ConfettiBurst({ active }: ConfettiBurstProps) {
  if (!active) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
    >
      {SPARKS.map((s, idx) => (
        <span
          key={idx}
          className="confetti-spark"
          style={
            {
              backgroundColor: s.color,
              '--dx': s.dx,
              '--dy': s.dy,
              '--rot': s.rot,
              animationDelay: `${idx * 18}ms`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
