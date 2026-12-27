import { useCallback, useEffect, useRef, useState } from 'react';
import { playBell, playTrumpet } from '../../engine/soundEngine';
import { usePlcStore } from '../../store/usePlcStore';
import { BitBotMascot } from './BitBotMascot';

interface SplashScreenProps {
  onFinish: () => void;
}

const GREETINGS = [
  'Halo! Aku BitBot.',
  'Siap kuasai PLC hari ini?',
  'Coba sapa aku dulu!',
];

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const loadout = usePlcStore((s) => s.mascotLoadout);
  const [greetingIdx, setGreetingIdx] = useState(0);
  const [waving, setWaving] = useState(true);
  const [exiting, setExiting] = useState(false);
  const exitingRef = useRef(false);

  const finishSmoothly = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setExiting(true);
    window.setTimeout(onFinish, 260);
  }, [onFinish]);

  useEffect(() => {
    const timer = window.setTimeout(finishSmoothly, 3200);
    return () => window.clearTimeout(timer);
  }, [finishSmoothly]);

  const handleMascotHello = () => {
    setWaving(true);
    setGreetingIdx((i) => (i + 1) % GREETINGS.length);
    playBell();
  };

  return (
    <div
      className={`fixed inset-0 z-50 bg-white flex flex-col items-center justify-center px-6 transition-opacity duration-300 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="dialog"
      aria-label="Memuat PLC QUEST"
    >
      {/* Frameless interactive mascot stage */}
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="text-sm font-extrabold text-[#58CC02] tracking-wide min-h-[20px] transition-all">
          {GREETINGS[greetingIdx]}
        </p>

        <BitBotMascot
          loadout={loadout}
          size={190}
          waving={waving}
          happy={greetingIdx > 0}
          floating
          interactive
          onTap={handleMascotHello}
        />

        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tight text-[#100F3E]">
            PLC <span className="text-[#58CC02]">QUEST</span>
          </h1>
          <p className="text-xs font-bold text-[#777777]">
            Ketuk BitBot untuk menyapa
          </p>
        </div>

        {/* Ultra-minimal GPU-composited progress hairline */}
        <div className="w-48 h-1.5 rounded-full bg-[#F1F5F9] overflow-hidden mt-2">
          <div className="h-full w-full bg-[#58CC02] rounded-full splash-progress-bar" />
        </div>

        <button
          type="button"
          onClick={() => {
            playTrumpet();
            finishSmoothly();
          }}
          className="mt-4 text-xs font-extrabold text-[#777777] hover:text-[#100F3E] transition-colors cursor-pointer"
        >
          Masuk Sekarang
        </button>
      </div>
    </div>
  );
}
