import { BarChart3, BookOpen, Compass, Cpu, Wrench } from 'lucide-react';
import type { AppTab } from '../../store/usePlcStore';
import { usePlcStore } from '../../store/usePlcStore';

const ITEMS: Array<{ id: AppTab; label: string; Icon: typeof Compass }> = [
  { id: 'belajar', label: 'Belajar', Icon: Compass },
  { id: 'simulator', label: 'Simulator', Icon: Cpu },
  { id: 'instruksi', label: 'Instruksi', Icon: BookOpen },
  { id: 'kasus', label: 'Kasus', Icon: Wrench },
  { id: 'analitik', label: 'Analitik', Icon: BarChart3 },
];

export function MobileNav() {
  const activeTab = usePlcStore((s) => s.activeTab);
  const setActiveTab = usePlcStore((s) => s.setActiveTab);

  return (
    <nav
      aria-label="Navigasi seluler"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white border-t-2 border-[#E5E5E5] grid grid-cols-5"
    >
      {ITEMS.map(({ id, label, Icon }) => {
        const active = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold cursor-pointer ${
              active ? 'text-[#58CC02]' : 'text-[#777777]'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="truncate">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
