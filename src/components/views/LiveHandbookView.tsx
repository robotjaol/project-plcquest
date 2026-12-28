import { useEffect, useState } from 'react';
import { AlertTriangle, Cpu, Gauge, ShieldCheck, Timer, Zap } from 'lucide-react';
import { playRelayClick, playSuccessPop, playSwitchClick } from '../../engine/soundEngine';

type ChapterId = 'elektrik' | 'scan' | 'ladder' | 'timer' | 'analog' | 'safety';

const CHAPTERS: Array<{ id: ChapterId; title: string; short: string; Icon: typeof Zap; color: string }> = [
  { id: 'elektrik', title: '1. Dasar Elektrikal & Wiring 24VDC', short: 'Elektrikal', Icon: Zap, color: '#FF9600' },
  { id: 'scan', title: '2. Arsitektur & Scan Cycle PLC', short: 'Scan Cycle', Icon: Cpu, color: '#1CB0F6' },
  { id: 'ladder', title: '3. Logika Ladder, Latch & Interlock', short: 'Ladder', Icon: ShieldCheck, color: '#58CC02' },
  { id: 'timer', title: '4. Timer (TON/TOF) & Counter (CTU)', short: 'Timer/CTU', Icon: Timer, color: '#CE82FF' },
  { id: 'analog', title: '5. Sinyal Analog 4–20 mA & Math', short: 'Analog', Icon: Gauge, color: '#0EA5E9' },
  { id: 'safety', title: '6. Safety Hardwired & Troubleshooting', short: 'Safety', Icon: AlertTriangle, color: '#FF4B4B' },
];

export function LiveHandbookView() {
  const [chapter, setChapter] = useState<ChapterId>('elektrik');

  // Interactive states for live 2D handbook demos
  const [swClosed, setSwClosed] = useState(true);
  const [sensorType, setSensorType] = useState<'pnp' | 'npn'>('pnp');
  const [scanStage, setScanStage] = useState(0); // 0=input, 1=logic, 2=output
  const [latchStart, setLatchStart] = useState(false);
  const [latchStop, setLatchStop] = useState(false);
  const [motorLatched, setMotorLatched] = useState(false);
  const [tonIn, setTonIn] = useState(false);
  const [tonEt, setTonEt] = useState(0);
  const [ctuCount, setCtuCount] = useState(0);
  const [analogMa, setAnalogMa] = useState(12);
  const [faultInjected, setFaultInjected] = useState(false);
  const [estopPressed, setEstopPressed] = useState(false);

  // Live Scan Cycle auto sweep animation
  useEffect(() => {
    if (chapter !== 'scan') return;
    const id = window.setInterval(() => setScanStage((s) => (s + 1) % 3), 900);
    return () => window.clearInterval(id);
  }, [chapter]);

  // Live TON timer simulation
  useEffect(() => {
    if (chapter !== 'timer') return;
    if (!tonIn) {
      setTonEt(0);
      return;
    }
    const id = window.setInterval(() => {
      setTonEt((et) => {
        if (et >= 3000) return 3000;
        const next = Math.min(3000, et + 100);
        if (next === 3000 && et < 3000) playSuccessPop();
        return next;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [chapter, tonIn]);

  // Self-holding latch logic
  const triggerStart = () => {
    playSwitchClick(true);
    setLatchStart(true);
    if (!latchStop) {
      setMotorLatched(true);
      playRelayClick(true);
    }
    window.setTimeout(() => setLatchStart(false), 260);
  };
  const triggerStop = () => {
    playSwitchClick(false);
    setLatchStop(true);
    setMotorLatched(false);
    playRelayClick(false);
    window.setTimeout(() => setLatchStop(false), 260);
  };

  const scaledRaw = Math.round(((analogMa - 4) / 16) * 27648);
  const scaledTemp = Math.round(((analogMa - 4) / 16) * 150);

  return (
    <div className="space-y-6 stage-enter">
      {/* Chapter Picker Pills */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Bab Buku Panduan PLC">
        {CHAPTERS.map((c) => {
          const active = chapter === c.id;
          const Icon = c.Icon;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                playSwitchClick(true);
                setChapter(c.id);
              }}
              className={`px-3.5 py-2.5 rounded-2xl text-xs font-extrabold inline-flex items-center gap-2 transition-all cursor-pointer border-2 ${
                active
                  ? 'bg-[#100F3E] border-[#100F3E] text-white shadow-sm'
                  : 'bg-white border-[#E5E5E5] text-[#4B4B4B] hover:border-[#1CB0F6]'
              }`}
            >
              <Icon className="w-4 h-4" style={{ color: active ? '#58CC02' : c.color }} />
              {c.short}
            </button>
          );
        })}
      </div>

      {/* ================= CHAPTER 1: DASAR ELEKTRIKAL ================= */}
      {chapter === 'elektrik' && (
        <article className="card-duo p-6 md:p-7 space-y-6 card-pop-in">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF9600]">Bab 1 · Fondasi Keras</p>
            <h2 className="text-2xl md:text-3xl font-black text-[#100F3E] mt-1">
              Dasar Elektrikal Industri: Arus, Tegangan, NO/NC & PNP/NPN
            </h2>
            <p className="text-sm text-[#4B4B4B] leading-relaxed mt-2 max-w-[75ch]">
              Sebelum menulis satu baris Ladder pun, insinyur wajib memahami aliran elektron fisik di dalam panel. PLC digital bekerja pada level tegangan <strong>24 VDC</strong> (aman untuk manusia, tahan noise industri dibanding 5 VDC). Tanpa jalur tertutup dari <strong>+24V</strong> ke <strong>0V (GND)</strong>, input PLC tidak akan pernah membaca logika 1.
            </p>
          </div>

          {/* LIVE INTERACTIVE 2D CIRCUIT */}
          <div className="rounded-2xl bg-[#100F3E] p-5 text-white space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-[#7DD3FC] uppercase tracking-wider">
                Simulasi Live: Aliran Arus & Wiring Sensor
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playSwitchClick(sensorType !== 'pnp');
                    setSensorType((t) => (t === 'pnp' ? 'npn' : 'pnp'));
                  }}
                  className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-mono font-bold cursor-pointer"
                >
                  Tipe: {sensorType.toUpperCase()}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = !swClosed;
                    playSwitchClick(next);
                    playRelayClick(next);
                    setSwClosed(next);
                  }}
                  className={`px-3 py-1 rounded-lg font-extrabold cursor-pointer ${
                    swClosed ? 'bg-[#58CC02] text-[#100F3E]' : 'bg-[#FF4B4B] text-white'
                  }`}
                >
                  {swClosed ? 'Sensor: AKTIF (ON)' : 'Sensor: MATI (OFF)'}
                </button>
              </div>
            </div>

            <svg viewBox="0 0 680 185" className="w-full h-auto">
              {/* Power Supply SMPS */}
              <rect x="24" y="34" width="110" height="116" rx="14" fill="#1E293B" stroke="#FF9600" strokeWidth="2.5" />
              <text x="79" y="76" textAnchor="middle" fill="#FF9600" fontSize="12" fontWeight="900" fontFamily="monospace">SMPS</text>
              <text x="79" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" fontFamily="monospace">24 VDC</text>
              <text x="79" y="128" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">220V→24V</text>

              {/* +24V Top Rail */}
              <line x1="134" y1="60" x2="540" y2="60" stroke="#FF4B4B" strokeWidth="3.5" strokeDasharray={swClosed ? '10 6' : 'none'} className={swClosed ? 'ladder-flow-active' : ''} />
              <text x="200" y="50" fill="#FCA5A5" fontSize="10" fontWeight="800" fontFamily="monospace">+24V (Coklat / Brown)</text>

              {/* 0V Bottom Rail */}
              <line x1="134" y1="128" x2="540" y2="128" stroke="#38BDF8" strokeWidth="3.5" strokeDasharray={swClosed ? '10 6' : 'none'} className={swClosed ? 'ladder-flow-active' : ''} />
              <text x="200" y="146" fill="#7DD3FC" fontSize="10" fontWeight="800" fontFamily="monospace">0V GND (Biru / Blue)</text>

              {/* Sensor Box */}
              <rect x="236" y="74" width="136" height="40" rx="10" fill={swClosed ? '#166534' : '#334155'} stroke={swClosed ? '#58CC02' : '#94A3B8'} strokeWidth="2.5" />
              <text x="304" y="98" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900" fontFamily="monospace">
                {sensorType === 'pnp' ? 'PNP (Sourcing)' : 'NPN (Sinking)'}
              </text>

              {/* Signal wire (Black) */}
              <line
                x1="372"
                y1="94"
                x2="500"
                y2="94"
                stroke={swClosed ? '#58CC02' : '#64748B'}
                strokeWidth="4"
                strokeDasharray={swClosed ? '8 6' : 'none'}
                className={swClosed ? 'ladder-flow-active' : ''}
              />
              <text x="436" y="84" textAnchor="middle" fill={swClosed ? '#58CC02' : '#94A3B8'} fontSize="10" fontWeight="800" fontFamily="monospace">
                {sensorType === 'pnp' ? (swClosed ? 'Hitam: +24V' : 'Hitam: 0V') : (swClosed ? 'Hitam: 0V' : 'Hitam: +24V')}
              </text>

              {/* PLC DI Module */}
              <rect x="500" y="42" width="152" height="106" rx="14" fill="#1E293B" stroke={swClosed ? '#58CC02' : '#475569'} strokeWidth="3" />
              <text x="576" y="70" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900" fontFamily="monospace">PLC DI I0.0</text>
              <circle cx="576" cy="96" r="14" fill={swClosed ? '#58CC02' : '#334155'} />
              <text x="576" y="100" textAnchor="middle" fill={swClosed ? '#100F3E' : '#94A3B8'} fontSize="11" fontWeight="900" fontFamily="monospace">
                {swClosed ? '1' : '0'}
              </text>
              <text x="576" y="132" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="800" fontFamily="monospace">
                COM → {sensorType === 'pnp' ? '0V GND' : '+24 VDC'}
              </text>
            </svg>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed">
            <div className="p-4 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] space-y-1.5">
              <p className="font-black text-[#B45309] uppercase">Analogi Air</p>
              <p className="text-[#4B4B4B]">
                <strong>Tegangan (V)</strong> adalah tekanan pompa air. <strong>Arus (A)</strong> adalah volume air yang mengalir. <strong>Saklar NO/NC</strong> adalah keran yang membuka atau menutup aliran ke input PLC.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] space-y-1.5">
              <p className="font-black text-[#0369A1] uppercase">Aturan Emas PNP vs NPN</p>
              <p className="text-[#4B4B4B]">
                Sensor <strong>PNP</strong> populer di Eropa/Siemens (output +24V, COM modul ke 0V). Sensor <strong>NPN</strong> populer di Jepang/Mitsubishi (output 0V, COM modul ke +24V). Salah pasang COM membuat LED input mati total!
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] space-y-1.5">
              <p className="font-black text-[#991B1B] uppercase">Jebakan Pemula</p>
              <p className="text-[#4B4B4B]">
                Jangan pernah menyamakan tombol fisik NC dengan instruksi Ladder NC. Tombol fisik Stop NC selalu mengirim sinyal <strong>1</strong> saat aman, sehingga di Ladder sering justru memakai kontak <strong>NO (-| |-)</strong>.
              </p>
            </div>
          </div>
        </article>
      )}

      {/* ================= CHAPTER 2: SCAN CYCLE ================= */}
      {chapter === 'scan' && (
        <article className="card-duo p-6 md:p-7 space-y-6 card-pop-in">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6]">Bab 2 · Jantung PLC</p>
            <h2 className="text-2xl md:text-3xl font-black text-[#100F3E] mt-1">
              Siklus Scan CPU PLC (Input → Logika → Output)
            </h2>
            <p className="text-sm text-[#4B4B4B] leading-relaxed mt-2 max-w-[75ch]">
              PLC <strong>tidak</strong> mengeksekusi semua baris sekaligus seperti rangkaian relay paralel. CPU PLC bekerja secara berurutan super cepat (biasanya 1–10 milidetik per siklus) dalam 3 fase tak pernah berhenti: membaca semua sensor ke <em>Input Image</em>, menjalankan Ladder dari atas ke bawah & kiri ke kanan, lalu menulis hasil ke <em>Output Image</em>.
            </p>
          </div>

          <div className="rounded-2xl bg-[#100F3E] p-5 text-white space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-[#7DD3FC] uppercase tracking-wider">
                Animasi Live: Paket Data Scan Cycle
              </span>
              <span className="font-mono text-[#58CC02] font-bold">
                Fase Aktif: {['1. BACA INPUT', '2. EKSEKUSI LADDER', '3. UPDATE OUTPUT'][scanStage]}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { idx: 0, title: '1. Input Scan', desc: 'Salin status 24V fisik dari terminal I0.0..I0.7 ke tabel memori Input Image.', badge: 'IN: I0.0=1' },
                { idx: 1, title: '2. Program Scan', desc: 'Evaluasi Network 1 → Network N dari kiri ke kanan. Aturan Last-Coil-Wins berlaku!', badge: 'RUNG 1..N' },
                { idx: 2, title: '3. Output Scan', desc: 'Kirim status bit Q0.0..Q0.7 ke relay/transistor fisik untuk menyalakan motor & lampu.', badge: 'OUT: Q0.0=1' },
              ].map((st) => {
                const active = scanStage === st.idx;
                return (
                  <div
                    key={st.idx}
                    className={`p-4 rounded-2xl border-2 transition-all duration-300 ${
                      active
                        ? 'border-[#58CC02] bg-[#58CC02]/20 scale-[1.03] shadow-[0_0_24px_rgba(88,204,2,0.3)]'
                        : 'border-white/10 bg-white/5 opacity-60'
                    }`}
                  >
                    <p className="font-mono text-[10px] font-bold text-[#FFC800]">{st.badge}</p>
                    <h3 className="text-base font-black mt-1">{st.title}</h3>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{st.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs leading-relaxed text-[#0C4A6E]">
            <strong>Analogi Buku Resep:</strong> Bayangkan koki yang setiap 5 milidetik memotret isi kulkas (Input Image), membaca resep dari baris 1 sampai akhir (Program Scan), lalu baru menyajikan semua piring sekaligus ke meja (Output Scan). Karena itu, jika dua baris menulis koil <code>Q0.0</code> yang sama, baris <strong>paling bawah</strong> yang menang (<em>Double Coil Hazard</em>)!
          </div>
        </article>
      )}

      {/* ================= CHAPTER 3: LADDER & LATCHING ================= */}
      {chapter === 'ladder' && (
        <article className="card-duo p-6 md:p-7 space-y-6 card-pop-in">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#58CC02]">Bab 3 · Pola Wajib Industri</p>
            <h2 className="text-2xl md:text-3xl font-black text-[#100F3E] mt-1">
              Self-Holding (Seal-In), Interlock & Rising Edge
            </h2>
            <p className="text-sm text-[#4B4B4B] leading-relaxed mt-2 max-w-[75ch]">
              Tombol START industri bersifat <em>momentary</em> (kembali membuka saat dilepas jari). Agar motor tetap berputar setelah tombol dilepas, kita menambahkan cabang paralel kontak bantu <code>Q0.0</code> yang disebut <strong>Seal-In / Self-Holding</strong>.
            </p>
          </div>

          <div className="rounded-2xl bg-[#100F3E] p-5 text-white space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#7DD3FC] uppercase tracking-wider">
                Uji Sendiri: Tekan START lalu Lepas!
              </span>
              <div className="flex gap-2">
                <button type="button" onClick={triggerStart} className="btn-duo btn-duo-green h-9 px-4 text-xs">
                  Tekan START (I0.0)
                </button>
                <button type="button" onClick={triggerStop} className="btn-duo btn-duo-red h-9 px-4 text-xs">
                  Tekan STOP (I0.1)
                </button>
              </div>
            </div>

            <svg viewBox="0 0 640 165" className="w-full h-auto">
              <line x1="40" y1="18" x2="40" y2="148" stroke="#58CC02" strokeWidth="5" strokeLinecap="round" />
              <line x1="600" y1="18" x2="600" y2="148" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
              {/* Main top wire */}
              <line x1="40" y1="54" x2="110" y2="54" stroke="#58CC02" strokeWidth="3.5" />
              {/* Branch vertical left */}
              <line x1="110" y1="54" x2="110" y2="122" stroke="#58CC02" strokeWidth="3.5" />
              {/* Branch vertical right */}
              <line x1="250" y1="54" x2="250" y2="122" stroke={latchStart || motorLatched ? '#58CC02' : '#64748B'} strokeWidth="3.5" />
              {/* Top branch START I0.0 */}
              <line x1="110" y1="54" x2="250" y2="54" stroke={latchStart ? '#58CC02' : '#64748B'} strokeWidth="3.5" strokeDasharray={latchStart ? '8 5' : 'none'} className={latchStart ? 'ladder-flow-active' : ''} />
              <rect x="150" y="34" width="60" height="40" fill="#100F3E" />
              <line x1="168" y1="40" x2="168" y2="68" stroke={latchStart ? '#58CC02' : '#FFFFFF'} strokeWidth="3.5" />
              <line x1="192" y1="40" x2="192" y2="68" stroke={latchStart ? '#58CC02' : '#FFFFFF'} strokeWidth="3.5" />
              <text x="180" y="28" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900" fontFamily="monospace">I0.0 START</text>

              {/* Bottom branch SEAL-IN Q0.0 */}
              <line x1="110" y1="122" x2="250" y2="122" stroke={motorLatched ? '#58CC02' : '#64748B'} strokeWidth="3.5" strokeDasharray={motorLatched ? '8 5' : 'none'} className={motorLatched ? 'ladder-flow-active' : ''} />
              <rect x="150" y="102" width="60" height="40" fill="#100F3E" />
              <line x1="168" y1="108" x2="168" y2="136" stroke={motorLatched ? '#58CC02' : '#94A3B8'} strokeWidth="3.5" />
              <line x1="192" y1="108" x2="192" y2="136" stroke={motorLatched ? '#58CC02' : '#94A3B8'} strokeWidth="3.5" />
              <text x="180" y="152" textAnchor="middle" fill={motorLatched ? '#58CC02' : '#94A3B8'} fontSize="10.5" fontWeight="900" fontFamily="monospace">Q0.0 SEAL-IN</text>

              {/* Wire to STOP NC */}
              <line x1="250" y1="54" x2="600" y2="54" stroke={motorLatched ? '#58CC02' : '#64748B'} strokeWidth="3.5" strokeDasharray={motorLatched ? '8 5' : 'none'} className={motorLatched ? 'ladder-flow-active' : ''} />
              <rect x="330" y="34" width="60" height="40" fill="#100F3E" />
              <line x1="348" y1="40" x2="348" y2="68" stroke={!latchStop ? '#58CC02' : '#FF4B4B'} strokeWidth="3.5" />
              <line x1="372" y1="40" x2="372" y2="68" stroke={!latchStop ? '#58CC02' : '#FF4B4B'} strokeWidth="3.5" />
              <line x1="348" y1="68" x2="372" y2="40" stroke={!latchStop ? '#58CC02' : '#FF4B4B'} strokeWidth="3" />
              <text x="360" y="28" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900" fontFamily="monospace">I0.1 STOP</text>

              {/* Coil Q0.0 */}
              <rect x="490" y="32" width="60" height="44" fill="#100F3E" />
              <path d="M 505 38 Q 492 54 505 70" fill="none" stroke={motorLatched ? '#58CC02' : '#E2E8F0'} strokeWidth="4" />
              <path d="M 535 38 Q 548 54 535 70" fill="none" stroke={motorLatched ? '#58CC02' : '#E2E8F0'} strokeWidth="4" />
              {motorLatched && <circle cx="520" cy="54" r="14" fill="rgba(88,204,2,0.3)" />}
              <text x="520" y="26" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900" fontFamily="monospace">Q0.0 MOTOR</text>
              <text x="520" y="92" textAnchor="middle" fill={motorLatched ? '#58CC02' : '#94A3B8'} fontSize="11" fontWeight="900" fontFamily="monospace">
                {motorLatched ? 'TERKUNCI ON' : 'MATI (OFF)'}
              </text>
            </svg>
          </div>

          <p className="text-xs text-[#4B4B4B] leading-relaxed">
            <strong>Analogi Saklar Lampu + Penjaga:</strong> Menekan START membangunkan penjaga (koil Q0.0). Begitu bangun, penjaga langsung memegang kabel bypass di bawah tombol START (kontak bantu Q0.0). Meski jarimu melepas tombol, listrik tetap mengalir lewat tangan penjaga sampai tombol STOP menepuk bahunya untuk melepaskan pegangan.
          </p>
        </article>
      )}

      {/* ================= CHAPTER 4: TIMERS & COUNTERS ================= */}
      {chapter === 'timer' && (
        <article className="card-duo p-6 md:p-7 space-y-6 card-pop-in">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#CE82FF]">Bab 4 · Kendali Waktu & Jumlah</p>
            <h2 className="text-2xl md:text-3xl font-black text-[#100F3E] mt-1">
              Timer (TON, TOF, RTO) & Counter (CTU) Secara Live
            </h2>
            <p className="text-sm text-[#4B4B4B] leading-relaxed mt-2 max-w-[75ch]">
              <strong>TON</strong> menunda penyalaan output selama waktu PT (non-retentif: jika IN putus sebelum selesai, ET langsung nol). <strong>CTU</strong> hanya menghitung saat sensor berubah dari 0 ke 1 (<em>rising edge</em>), bukan selama benda diam di depan sensor.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Live TON card */}
            <div className="rounded-2xl bg-[#100F3E] p-5 text-white space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#7DD3FC]">TON Timer (PT = 3000 ms)</span>
                <button
                  type="button"
                  onClick={() => {
                    playSwitchClick(!tonIn);
                    setTonIn((v) => !v);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                    tonIn ? 'bg-[#58CC02] text-[#100F3E]' : 'bg-white/15 text-white'
                  }`}
                >
                  {tonIn ? 'IN = 1 (Matikan)' : 'IN = 0 (Nyalakan)'}
                </button>
              </div>
              <div className="h-5 rounded-full bg-slate-800 overflow-hidden border border-white/10">
                <div
                  className="h-full bg-[#FFC800] transition-all duration-100"
                  style={{ width: `${(tonEt / 3000) * 100}%` }}
                />
              </div>
              <div className="flex justify-between font-mono text-xs">
                <span>ET: <strong>{tonEt} ms</strong></span>
                <span className={tonEt >= 3000 ? 'text-[#58CC02] font-black' : 'text-slate-400'}>
                  Q = {tonEt >= 3000 ? '1 (AKTIF)' : '0'}
                </span>
              </div>
            </div>

            {/* Live CTU card */}
            <div className="rounded-2xl bg-[#100F3E] p-5 text-white space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#C084FC]">CTU Counter (PV = 5)</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playRelayClick(true);
                      setCtuCount((c) => {
                        const n = c + 1;
                        if (n === 5) playSuccessPop();
                        return n;
                      });
                    }}
                    className="btn-duo btn-duo-blue h-8 px-3 text-xs"
                  >
                    +1 Pulsa
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSwitchClick(false);
                      setCtuCount(0);
                    }}
                    className="btn-duo btn-duo-neutral h-8 px-3 text-xs"
                  >
                    Reset
                  </button>
                </div>
              </div>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div
                    key={n}
                    className={`flex-1 h-9 rounded-xl border-2 flex items-center justify-center font-mono text-xs font-black transition-all ${
                      ctuCount >= n
                        ? 'bg-[#58CC02] border-[#BBF7D0] text-[#100F3E] scale-105'
                        : 'bg-slate-800 border-slate-700 text-slate-500'
                    }`}
                  >
                    {n}
                  </div>
                ))}
              </div>
              <div className="flex justify-between font-mono text-xs">
                <span>CV: <strong>{ctuCount} / 5</strong></span>
                <span className={ctuCount >= 5 ? 'text-[#58CC02] font-black' : 'text-slate-400'}>
                  Q = {ctuCount >= 5 ? '1 (BATCH PENUH)' : '0'}
                </span>
              </div>
            </div>
          </div>
        </article>
      )}

      {/* ================= CHAPTER 5: ANALOG 4-20 mA ================= */}
      {chapter === 'analog' && (
        <article className="card-duo p-6 md:p-7 space-y-6 card-pop-in">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0EA5E9]">Bab 5 · Dunia Nyata Kontinu</p>
            <h2 className="text-2xl md:text-3xl font-black text-[#100F3E] mt-1">
              Standar Analog 4–20 mA & Scaling ADC (0–27648)
            </h2>
            <p className="text-sm text-[#4B4B4B] leading-relaxed mt-2 max-w-[75ch]">
              Mengapa industri memilih <strong>4–20 mA</strong> bukan 0–10 V? Karena arus tetap stabil melewati kabel ratusan meter, dan <strong>Live Zero (4 mA)</strong> memungkinkan PLC mendeteksi kabel putus seketika saat pembacaan jatuh ke 0 mA!
            </p>
          </div>

          <div className="rounded-2xl bg-[#100F3E] p-5 text-white space-y-4">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="hb-analog" className="font-extrabold text-[#7DD3FC]">
                Geser Sinyal Transmitter: {analogMa.toFixed(1)} mA
              </label>
              <span className="font-mono text-[#FFC800] font-bold">
                Raw IW64 = {scaledRaw} → {scaledTemp} °C
              </span>
            </div>
            <input
              id="hb-analog"
              type="range"
              min={4}
              max={20}
              step={0.5}
              value={analogMa}
              onChange={(e) => setAnalogMa(Number(e.target.value))}
              className="w-full accent-[#1CB0F6]"
            />
            <div className="grid grid-cols-3 gap-3 text-center font-mono text-xs">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <p className="text-slate-400">Arus Loop</p>
                <p className="text-xl font-black text-[#1CB0F6]">{analogMa.toFixed(1)} mA</p>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <p className="text-slate-400">ADC Siemens</p>
                <p className="text-xl font-black text-[#FFC800]">{scaledRaw}</p>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <p className="text-slate-400">Suhu Proses</p>
                <p className="text-xl font-black text-[#58CC02]">{scaledTemp} °C</p>
              </div>
            </div>
          </div>
        </article>
      )}

      {/* ================= CHAPTER 6: SAFETY & TROUBLESHOOTING ================= */}
      {chapter === 'safety' && (
        <article className="card-duo p-6 md:p-7 space-y-6 card-pop-in">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF4B4B]">Bab 6 · Prioritas Keselamatan</p>
            <h2 className="text-2xl md:text-3xl font-black text-[#100F3E] mt-1">
              Hardwired E-Stop, Overload & Injeksi Gangguan Live
            </h2>
            <p className="text-sm text-[#4B4B4B] leading-relaxed mt-2 max-w-[75ch]">
              Pada instalasi nyata, tombol Emergency Stop <strong>WAJIB</strong> memutus catu daya koil kontaktor secara fisik melalui <em>safety relay</em> terdedikasi. Mengandalkan software PLC saja tidak memenuhi standar keselamatan mesin.
            </p>
          </div>

          <div className="rounded-2xl bg-[#100F3E] p-5 text-white space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const n = !estopPressed;
                  playRelayClick(!n);
                  setEstopPressed(n);
                }}
                className={`btn-duo h-9 px-4 text-xs ${estopPressed ? 'btn-duo-red' : 'btn-duo-neutral'}`}
              >
                {estopPressed ? 'Lepas E-Stop' : 'Tekan E-Stop'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const n = !faultInjected;
                  playSwitchClick(n);
                  setFaultInjected(n);
                }}
                className={`btn-duo h-9 px-4 text-xs ${faultInjected ? 'btn-duo-red' : 'btn-duo-neutral'}`}
              >
                {faultInjected ? 'Perbaiki Kabel Putus' : 'Simulasi Kabel Sensor Putus'}
              </button>
            </div>
            <div className="p-4 rounded-xl bg-[#0F172A] border border-white/10 font-mono text-xs flex flex-wrap items-center justify-between gap-2">
              <span>Status Rangkaian Daya Kontaktor:</span>
              <span className={estopPressed || faultInjected ? 'text-[#FF4B4B] font-black' : 'text-[#58CC02] font-black'}>
                {estopPressed
                  ? '● TERPUTUS HARDWIRED (E-STOP DITEKAN)'
                  : faultInjected
                    ? '● FAULT: SINYAL 0 mA (KABEL TERPUTUS)'
                    : '● AMAN & SIAP BEROPERASI'}
              </span>
            </div>
          </div>
        </article>
      )}
    </div>
  );
}
