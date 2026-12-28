import { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { INSTRUCTION_CATEGORIES, INSTRUCTIONS } from '../../data/instructions';
import { VENDOR_LIST, VENDOR_PROFILES } from '../../data/vendors';
import { GLOSSARY_TERMS, SYMBOL_REFERENCE } from '../../data/glossary';
import { LadderDiagram } from '../diagrams/LadderDiagram';
import { LiveHandbookView } from './LiveHandbookView';
import { playSwitchClick } from '../../engine/soundEngine';

type SubTab = 'buku' | 'instruksi' | 'glosarium' | 'simbol' | 'vendor';

export function InstructionExplorerView() {
  const [subTab, setSubTab] = useState<SubTab>('buku');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('Semua');
  const [selectedId, setSelectedId] = useState<string>(INSTRUCTIONS[0].id);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INSTRUCTIONS.filter((inst) => {
      if (category !== 'Semua' && inst.category !== category) return false;
      if (!q) return true;
      return (
        inst.name.toLowerCase().includes(q) ||
        inst.purpose.toLowerCase().includes(q) ||
        inst.syntax.toLowerCase().includes(q) ||
        inst.category.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  const activeInst =
    filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? INSTRUCTIONS[0];

  const filteredGlossary = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY_TERMS;
    return GLOSSARY_TERMS.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q) ||
        g.englishRef.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <main className="max-w-[1280px] mx-auto px-4 md:px-8 py-6 space-y-6 stage-enter">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#58CC02] mb-1">
            Referensi Teknis Multi-Vendor
          </p>
          <h1 className="text-2xl md:text-3xl font-black text-[#4B4B4B]">
            Pustaka Instruksi, Simbol & Glosarium
          </h1>
          <p className="text-sm text-[#777777] mt-1">
            Bandingkan sintaks, perilaku scan cycle, tipe data, dan padanan pabrikan (Siemens, Allen-Bradley, Mitsubishi, Omron, Schneider).
          </p>
        </div>
        {/* Segmented Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F1F5F9] self-start shrink-0 overflow-x-auto max-w-full">
          {(
            [
              ['buku', 'Buku Live'],
              ['instruksi', 'Instruksi'],
              ['vendor', 'Vendor'],
              ['simbol', 'Simbol'],
              ['glosarium', 'Glosarium'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                playSwitchClick(true);
                setSubTab(id);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                subTab === id
                  ? 'bg-white text-[#4B4B4B] shadow-sm'
                  : 'text-[#777777] hover:text-[#4B4B4B]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {subTab === 'buku' && <LiveHandbookView />}

      {subTab === 'instruksi' && (
        <div className="space-y-4">
          {/* Calm 2-control Search & Category Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#AFAFAF] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari instruksi (MOV, TON, CTU, ADD, CMP, SCALE, PID)..."
                aria-label="Cari instruksi PLC"
                className="w-full h-11 pl-10 pr-4 rounded-xl border-2 border-[#E5E5E5] text-sm font-semibold focus:outline-none focus:border-[#1CB0F6]"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter kategori instruksi"
              className="h-11 px-3 rounded-xl border-2 border-[#E5E5E5] bg-white text-sm font-bold text-[#4B4B4B]"
            >
              {INSTRUCTION_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Two-column Explorer */}
          <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 items-start">
            <div className="card-duo p-2 max-h-[680px] overflow-y-auto space-y-1">
              {filtered.length === 0 && (
                <p className="p-4 text-xs text-[#777777] text-center">
                  Tidak ada instruksi yang cocok dengan pencarian Anda.
                </p>
              )}
              {filtered.map((inst) => {
                const active = activeInst?.id === inst.id;
                return (
                  <button
                    key={inst.id}
                    type="button"
                    onClick={() => setSelectedId(inst.id)}
                    className={`w-full text-left px-3.5 py-3 rounded-xl transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#58CC02]/12 text-[#166534]'
                        : 'hover:bg-[#F7F9FB] text-[#4B4B4B]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-extrabold">{inst.id}</span>
                      <span className="text-[11px] font-bold text-[#777777]">{inst.difficulty}</span>
                    </div>
                    <p className="text-xs text-[#777777] truncate mt-0.5">{inst.category}</p>
                  </button>
                );
              })}
            </div>

            {activeInst && (
              <article key={activeInst.id} className="card-duo card-pop-in p-6 space-y-5 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <p className="text-xs font-bold text-[#1CB0F6] mb-1">
                      {activeInst.category} · {activeInst.difficulty}
                    </p>
                    <h2 className="text-2xl font-black text-[#4B4B4B]">{activeInst.name}</h2>
                    <p className="font-mono text-xs text-[#777777] mt-1">{activeInst.syntax}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#4B4B4B]">
                    <BookOpen className="w-4 h-4 text-[#58CC02]" />
                    {activeInst.supportedFamilies}
                  </span>
                </div>

                <p className="text-sm text-[#4B4B4B] leading-relaxed">{activeInst.purpose}</p>

                <LadderDiagram program={activeInst.exampleProgram} compact />

                {/* Before/After */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5E5E5]">
                    <p className="font-extrabold text-[#777777] uppercase mb-1">Sebelum</p>
                    <p className="font-mono font-bold text-[#4B4B4B]">{activeInst.workedBeforeAfter.before}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0]">
                    <p className="font-extrabold text-[#15803D] uppercase mb-1">Sesudah</p>
                    <p className="font-mono font-bold text-[#166534]">{activeInst.workedBeforeAfter.after}</p>
                  </div>
                </div>

                {/* Multi-vendor equivalence table */}
                <div>
                  <h3 className="text-sm font-extrabold text-[#4B4B4B] mb-2">
                    Perbandingan Sintaks Antar Pabrikan
                  </h3>
                  <div className="overflow-x-auto border border-[#E5E5E5] rounded-xl">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F8FAFC] text-[#777777]">
                        <tr>
                          <th className="px-3 py-2 font-extrabold">Pabrikan</th>
                          <th className="px-3 py-2 font-extrabold">Sintaks</th>
                          <th className="px-3 py-2 font-extrabold">Catatan Teknis</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E5E5]">
                        {activeInst.vendorVariants.map((vv) => (
                          <tr key={vv.vendor}>
                            <td className="px-3 py-2 font-extrabold whitespace-nowrap" style={{ color: VENDOR_PROFILES[vv.vendor].accentColor }}>
                              {VENDOR_PROFILES[vv.vendor].shortName}
                            </td>
                            <td className="px-3 py-2 font-mono font-semibold text-[#100F3E] whitespace-nowrap">
                              {vv.syntax}
                            </td>
                            <td className="px-3 py-2 text-[#4B4B4B]">{vv.note}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mistakes & Applications */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA]">
                    <h3 className="font-extrabold text-[#991B1B] mb-2">Kesalahan Umum</h3>
                    <ul className="list-disc list-inside space-y-1 text-[#7F1D1D]">
                      {activeInst.commonMistakes.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-4 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD]">
                    <h3 className="font-extrabold text-[#0369A1] mb-2">Aplikasi Industri</h3>
                    <ul className="list-disc list-inside space-y-1 text-[#0C4A6E]">
                      {activeInst.applications.map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            )}
          </div>
        </div>
      )}

      {subTab === 'vendor' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {VENDOR_LIST.map((v, idx) => (
            <div key={v.id} style={{ animationDelay: `${idx * 45}ms` }} className="card-duo card-pop-in card-interactive p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-black text-[#4B4B4B]">{v.name}</h2>
                <span className="font-mono text-xs font-extrabold" style={{ color: v.accentColor }}>
                  {v.software}
                </span>
              </div>
              <p className="text-xs text-[#777777] leading-relaxed">{v.notes}</p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-2 border-t border-[#E5E5E5]">
                <div><dt className="text-[#777777] font-bold">Alamat</dt><dd className="font-mono font-bold text-[#100F3E]">{v.addressStyle}</dd></div>
                <div><dt className="text-[#777777] font-bold">MOV</dt><dd className="font-mono font-bold text-[#100F3E]">{v.moveSyntax}</dd></div>
                <div><dt className="text-[#777777] font-bold">Timer</dt><dd className="font-mono font-bold text-[#100F3E]">{v.timerNotation}</dd></div>
                <div><dt className="text-[#777777] font-bold">Counter</dt><dd className="font-mono font-bold text-[#100F3E]">{v.counterNotation}</dd></div>
              </dl>
            </div>
          ))}
        </div>
      )}

      {subTab === 'simbol' && (
        <div className="card-duo overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] border-b border-[#E5E5E5] text-xs text-[#777777]">
                <tr>
                  <th className="px-4 py-3 font-extrabold">Simbol</th>
                  <th className="px-4 py-3 font-extrabold">Nama</th>
                  <th className="px-4 py-3 font-extrabold">Notasi IEC / Vendor</th>
                  <th className="px-4 py-3 font-extrabold">Arti Teknis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {SYMBOL_REFERENCE.map((s) => (
                  <tr key={s.name}>
                    <td className="px-4 py-3 font-mono font-black text-[#100F3E] whitespace-nowrap">{s.symbol}</td>
                    <td className="px-4 py-3 font-bold text-[#4B4B4B] whitespace-nowrap">{s.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#1CB0F6] whitespace-nowrap">{s.iec}</td>
                    <td className="px-4 py-3 text-xs text-[#777777]">{s.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'glosarium' && (
        <div className="space-y-4">
          <div className="relative max-w-[460px]">
            <Search className="w-4 h-4 text-[#AFAFAF] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari istilah otomasi..."
              aria-label="Cari istilah glosarium"
              className="w-full h-11 pl-10 pr-4 rounded-xl border-2 border-[#E5E5E5] text-sm font-semibold focus:outline-none focus:border-[#1CB0F6]"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGlossary.map((g, idx) => (
              <div key={g.term} style={{ animationDelay: `${Math.min(idx, 10) * 30}ms` }} className="card-duo card-pop-in card-interactive p-5 space-y-2">
                <p className="text-[11px] font-bold text-[#1CB0F6]">{g.category} · {g.englishRef}</p>
                <h2 className="text-base font-black text-[#4B4B4B]">{g.term}</h2>
                <p className="text-xs text-[#4B4B4B] leading-relaxed">{g.definition}</p>
                {g.example && (
                  <p className="text-xs text-[#777777] pt-1 border-t border-[#E5E5E5]">
                    Contoh: {g.example}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
