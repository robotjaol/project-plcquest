import { BitBotMascot } from './BitBotMascot';
import type { MascotLoadout } from '../../types/mascot';
import { playSuccessPop, playTap } from '../../engine/soundEngine';

interface MascotFeedbackOverlayProps {
  visible: boolean;
  isCorrect: boolean;
  headline: string;
  body: string;
  xpBonus?: number;
  loadout: MascotLoadout;
}

/**
 * Frameless floating BitBot mascot with an attached speech bubble.
 * Replaces boxy colored footer notifications with joyful character feedback.
 */
export function MascotFeedbackOverlay({
  visible,
  isCorrect,
  headline,
  body,
  xpBonus = 0,
  loadout,
}: MascotFeedbackOverlayProps) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-[780px] pointer-events-none flex items-end gap-3 px-1 drawer-spring-up"
    >
      {/* Frameless animated mascot */}
      <div className="shrink-0 pointer-events-auto drop-shadow-[0_10px_20px_rgba(16,15,62,0.22)]">
        <BitBotMascot
          loadout={loadout}
          size={104}
          waving={isCorrect}
          happy={isCorrect}
          floating
          interactive
          onTap={() => (isCorrect ? playSuccessPop() : playTap())}
        />
      </div>

      {/* Crisp floating speech bubble */}
      <div
        className={`relative pointer-events-auto flex-1 rounded-3xl px-5 py-3.5 shadow-[0_12px_32px_rgba(16,15,62,0.16)] border-2 ${
          isCorrect
            ? 'bg-white border-[#58CC02] text-[#14532D]'
            : 'bg-white border-[#FF4B4B] text-[#7F1D1D]'
        }`}
      >
        {/* Speech tail pointing left to BitBot */}
        <span
          aria-hidden="true"
          className={`absolute -left-2.5 bottom-7 w-4 h-4 rotate-45 border-l-2 border-b-2 bg-white ${
            isCorrect ? 'border-[#58CC02]' : 'border-[#FF4B4B]'
          }`}
        />

        <div className="flex flex-wrap items-center gap-2">
          <p className={`text-sm md:text-base font-black ${isCorrect ? 'text-[#166534]' : 'text-[#991B1B]'}`}>
            {headline}
          </p>
          {isCorrect && xpBonus > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] font-mono text-[11px] font-black number-pop">
              +{xpBonus} XP
            </span>
          )}
        </div>
        <p className="text-xs md:text-[13px] font-semibold text-[#4B4B4B] leading-relaxed mt-1">
          {body.replace(/\s*—\s*/g, ', ')}
        </p>
      </div>
    </div>
  );
}
