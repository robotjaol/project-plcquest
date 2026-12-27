import { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { usePlcStore } from '../../store/usePlcStore';
import { VENDOR_LIST } from '../../data/vendors';
import { ALL_QUESTIONS } from '../../data/questions';
import { BitBotMascot } from '../mascot/BitBotMascot';
import { playBell, playTrumpet } from '../../engine/soundEngine';
import type { VendorId } from '../../types/plc';

const LEVELS: Array<{
  id: 'zero' | 'basic' | 'intermediate';
  title: string;
  desc: string;
  unlockNote: string;
}> = [
  {
    id: 'zero',
    title: 'Mulai dari Nol',
    desc: 'Belum pernah belajar listrik kontrol maupun PLC. Mulai dari World 0.',
    unlockNote: 'World 0',
  },
  {
    id: 'basic',
    title: 'Dasar Listrik Paham',
    desc: 'Sudah mengenal relay, kontaktor, dan NO/NC.',
    unlockNote: 'World 0–2',
  },
  {
    id: 'intermediate',
    title: 'Menengah',
    desc: 'Terbiasa dengan seal-in dan siap ke MOV, Math & Scaling.',
    unlockNote: 'World 0–4',
  },
];

export function OnboardingView() {
  const completeOnboarding = usePlcStore((s) => s.completeOnboarding);
  const mascotLoadout = usePlcStore((s) => s.mascotLoadout);
  const [selectedLevel, setSelectedLevel] = useState<'zero' | 'basic' | 'intermediate'>('zero');
  const [selectedVendor, setSelectedVendor] = useState<VendorId>('IEC');

  return (
    <div className="min-h-screen bg-[#F7F9FB] flex items-center justify-center p-5 md:p-8">
      <div className="w-full max-w-[820px] card-duo overflow-hidden">
        {/* Hero strip with interactive BitBot */}
        <div className="bg-[#100F3E] text-white p-7 md:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-extrabold tracking-widest uppercase text-[#58CC02] mb-2">
              Akademi Pemrograman PLC · Bahasa Indonesia
            </p>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight mb-3">
              PLC QUEST
            </h1>
            <p className="text-slate-300 text-sm md:text-base max-w-[52ch] leading-relaxed">
              Belajar membaca, melacak, dan mendiagnosis Ladder Diagram dari nol hingga mahir — {ALL_QUESTIONS.length} soal visual, simulator aktif, dan nyawa tak terbatas.
            </p>
          </div>
          <div className="shrink-0 self-center">
            <BitBotMascot
              loadout={mascotLoadout}
              size={128}
              waving
              floating
              interactive
              onTap={playBell}
            />
          </div>
        </div>

        <div className="p-6 md:p-8 space-y-6 bg-white">
          {/* Step 1: Placement level */}
          <div>
            <h2 className="text-base font-extrabold text-[#4B4B4B] mb-3">
              1. Pilih titik awal belajarmu
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {LEVELS.map((lvl) => {
                const active = selectedLevel === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setSelectedLevel(lvl.id)}
                    className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                      active
                        ? 'border-[#58CC02] bg-[#58CC02]/8'
                        : 'border-[#E5E5E5] hover:border-[#CFCFCF]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="text-sm font-extrabold text-[#4B4B4B]">{lvl.title}</span>
                      {active && <CheckCircle2 className="w-5 h-5 text-[#58CC02] shrink-0" />}
                    </div>
                    <p className="text-xs text-[#777777] leading-relaxed mb-1.5">{lvl.desc}</p>
                    <span className="text-[11px] font-bold text-[#1CB0F6]">{lvl.unlockNote}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Notation preference */}
          <div>
            <h2 className="text-base font-extrabold text-[#4B4B4B] mb-3">
              2. Notasi PLC pilihan
            </h2>
            <div className="flex flex-wrap gap-2">
              {VENDOR_LIST.map((v) => {
                const active = selectedVendor === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVendor(v.id)}
                    className={`px-3.5 py-2 rounded-xl border-2 text-xs font-extrabold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1CB0F6] bg-[#1CB0F6]/10 text-[#0284C7]'
                        : 'border-[#E5E5E5] text-[#777777] hover:border-[#CFCFCF]'
                    }`}
                  >
                    {v.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quiet collapsible safety disclaimer */}
          <details className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
            <summary className="px-4 py-3 flex items-center gap-2.5 font-bold cursor-pointer select-none">
              <ShieldAlert className="w-4 h-4 text-[#D97706] shrink-0" />
              <span>Catatan Keselamatan Industri</span>
            </summary>
            <p className="px-4 pb-3 leading-relaxed">
              Simulasi dan latihan di PLC QUEST dirancang untuk edukasi. Sistem ini bukan pengganti komisioning PLC fisik, penilaian risiko, rekayasa functional safety, maupun uji keselamatan langsung pada mesin produksi.
            </p>
          </details>

          {/* Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#E5E5E5]">
            <p className="text-xs text-[#777777]">
              Tersimpan otomatis di peramban tanpa akun.
            </p>
            <button
              type="button"
              onClick={() => {
                playTrumpet();
                completeOnboarding(selectedLevel, selectedVendor);
              }}
              className="btn-duo btn-duo-green h-12 px-8 text-sm"
            >
              Mulai Belajar Sekarang
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
