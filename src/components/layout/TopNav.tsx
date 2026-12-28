import type { AppTab } from '../../store/usePlcStore';
import { usePlcStore } from '../../store/usePlcStore';
import { BitBotMascot } from '../mascot/BitBotMascot';
import { playSwitchClick, playTap } from '../../engine/soundEngine';

const NAV_ITEMS: Array<{ id: AppTab; label: string }> = [
  { id: 'belajar', label: 'Belajar' },
  { id: 'latihan', label: 'Latihan' },
  { id: 'simulator', label: 'Simulator' },
  { id: 'instruksi', label: 'Instruksi' },
  { id: 'analitik', label: 'Analitik' },
];

export function TopNav() {
  const activeTab = usePlcStore((s) => s.activeTab);
  const setActiveTab = usePlcStore((s) => s.setActiveTab);
  const startReviewSession = usePlcStore((s) => s.startReviewSession);
  const mascotLoadout = usePlcStore((s) => s.mascotLoadout);
  const setWardrobeOpen = usePlcStore((s) => s.setWardrobeOpen);

  return (
    <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur-sm border-b-2 border-[#E5E5E5]">
      <div className="max-w-[1280px] mx-auto h-full px-5 md:px-8 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            playSwitchClick(true);
            setActiveTab('belajar');
          }}
          className="text-xl font-black tracking-tight text-[#58CC02] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#58CC02] rounded-lg px-1"
          aria-label="Kembali ke beranda PLC QUEST"
        >
          PLC QUEST
        </button>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playSwitchClick(true);
                  setActiveTab(item.id);
                }}
                className={`relative py-2 text-sm font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1CB0F6] rounded-md ${
                  active ? 'text-[#58CC02]' : 'text-[#777777] hover:text-[#4B4B4B]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[17px] h-[3px] rounded-t bg-[#58CC02]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Compact Mascot Wardrobe trigger + Primary action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              playTap();
              setWardrobeOpen(true);
            }}
            aria-label="Buka Lemari BitBot"
            title="Lemari BitBot (108 gaya)"
            className="w-10 h-10 rounded-full border-2 border-[#E5E5E5] hover:border-[#58CC02] bg-[#F7F9FB] flex items-center justify-center transition-colors cursor-pointer shrink-0 overflow-hidden"
          >
            <BitBotMascot loadout={mascotLoadout} size={36} />
          </button>
          <button
            type="button"
            onClick={startReviewSession}
            className="btn-duo btn-duo-green h-10 px-4 md:px-5 text-xs md:text-sm whitespace-nowrap shrink-0"
          >
            Latihan Cepat
          </button>
        </div>
      </div>
    </header>
  );
}
