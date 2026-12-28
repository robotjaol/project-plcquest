import { useMemo, useState } from 'react';
import { Bell, Check, PartyPopper, Shuffle, Volume2, VolumeX, X } from 'lucide-react';
import { MASCOT_CATEGORIES, MASCOT_WARDROBE, getRandomLoadout } from '../../data/mascotWardrobe';
import type { MascotCategory } from '../../types/mascot';
import { usePlcStore } from '../../store/usePlcStore';
import { playBell, playTap, playTrumpet } from '../../engine/soundEngine';
import { BitBotMascot } from './BitBotMascot';

interface MascotWardrobeModalProps {
  open: boolean;
  onClose: () => void;
}

export function MascotWardrobeModal({ open, onClose }: MascotWardrobeModalProps) {
  const loadout = usePlcStore((s) => s.mascotLoadout);
  const soundEnabled = usePlcStore((s) => s.progress.preferredSound);
  const setMascotItem = usePlcStore((s) => s.setMascotItem);
  const setMascotLoadout = usePlcStore((s) => s.setMascotLoadout);
  const toggleSound = usePlcStore((s) => s.toggleSound);

  const [category, setCategory] = useState<MascotCategory>('topi');
  const [excited, setExcited] = useState(false);

  const items = useMemo(
    () => MASCOT_WARDROBE.filter((item) => item.category === category),
    [category]
  );

  if (!open) return null;

  const triggerCelebrate = () => {
    setExcited(true);
    window.setTimeout(() => setExcited(false), 900);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Lemari BitBot"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[820px] max-h-[90vh] bg-white rounded-3xl border-2 border-[#E5E5E5] shadow-2xl overflow-hidden flex flex-col modal-spring-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Minimal Apple-clean header */}
        <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-[#4B4B4B]">Lemari BitBot</h2>
            <p className="text-xs text-[#777777]">108 gaya & aksesori siap pakai gratis</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
              className="w-10 h-10 rounded-xl border-2 border-[#E5E5E5] flex items-center justify-center text-[#4B4B4B] hover:bg-[#F7F9FB] cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-[#58CC02]" /> : <VolumeX className="w-4 h-4 text-[#AFAFAF]" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Lemari BitBot"
              className="w-10 h-10 rounded-xl border-2 border-[#E5E5E5] flex items-center justify-center text-[#777777] hover:bg-[#F7F9FB] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content: Live preview left + Clean category grid right */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-[260px_1fr]">
          {/* Stage */}
          <div className="p-6 bg-[#F7F9FB] border-b md:border-b-0 md:border-r border-[#E5E5E5] flex flex-col items-center justify-center gap-4">
            <BitBotMascot
              loadout={loadout}
              size={188}
              waving={excited}
              happy={excited}
              floating
              interactive
              onTap={() => {
                playBell();
                triggerCelebrate();
              }}
            />
            <div className="flex items-center gap-2 w-full">
              <button
                type="button"
                onClick={() => {
                  setMascotLoadout(getRandomLoadout());
                  playBell();
                  triggerCelebrate();
                }}
                className="btn-duo btn-duo-neutral h-9 flex-1 text-xs"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Acak
              </button>
              <button
                type="button"
                onClick={() => {
                  playBell();
                  triggerCelebrate();
                }}
                aria-label="Bunyikan lonceng"
                className="btn-duo btn-duo-blue h-9 px-3 text-xs"
                title="Lonceng"
              >
                <Bell className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  playTrumpet();
                  triggerCelebrate();
                }}
                aria-label="Tiup terompet"
                className="btn-duo btn-duo-green h-9 px-3 text-xs"
                title="Terompet"
              >
                <PartyPopper className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Wardrobe picker */}
          <div className="p-5 flex flex-col gap-4">
            {/* Clean 6-category segmented selector */}
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Kategori lemari">
              {MASCOT_CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setCategory(cat.id);
                      playTap();
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#100F3E] text-white'
                        : 'bg-[#F1F5F9] text-[#777777] hover:text-[#4B4B4B]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* 18 items grid for active category */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {items.map((item) => {
                const equipped = loadout[item.category] === item.id;
                const previewLoadout = { ...loadout, [item.category]: item.id };
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setMascotItem(item.category, item.id);
                      playBell();
                    }}
                    className={`relative p-2.5 rounded-2xl border-2 text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                      equipped
                        ? 'border-[#58CC02] bg-[#F0FDF4]'
                        : 'border-[#E5E5E5] bg-white hover:border-[#1CB0F6]'
                    }`}
                  >
                    {equipped && (
                      <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#58CC02] text-white flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                    <BitBotMascot loadout={previewLoadout} size={64} />
                    <span className="text-[11px] font-extrabold text-[#4B4B4B] leading-tight line-clamp-2">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
