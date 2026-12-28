import { useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, CheckCircle2, Download, RotateCcw, ShieldAlert, Upload, XCircle } from 'lucide-react';
import { usePlcStore } from '../../store/usePlcStore';
import { computeMasteryScore, getDueReviewKeys } from '../../engine/progression';
import { ACHIEVEMENTS } from '../../data/vendors';
import { ALL_QUESTIONS } from '../../data/questions';
import { CASE_STUDIES } from '../../data/caseStudies';
import { SIMULATION_SCENARIOS } from '../../data/simulations';
import { PRACTICE_STAGES_PER_TRACK, PRACTICE_TRACKS } from '../../data/practiceTracks';
import { TOTAL_BLANK_CHALLENGES } from '../../data/blankChallengeFactory';
import { TOTAL_HMI_CASES } from '../../data/hmiCasesFactory';
import { playBell, playSoftOops, playTap } from '../../engine/soundEngine';

const TRACKED_INSTRUCTIONS = ['NO', 'NC', 'OUT', 'SET', 'RST', 'TON', 'TOF', 'CTU', 'MOV', 'ADD', 'SUB', 'MUL', 'DIV', 'CMP', 'GEQ', 'SCALE', 'PID'];

export function AnalyticsView() {
  const progress = usePlcStore((s) => s.progress);
  const practiceTrackProgress = usePlcStore((s) => s.practiceTrackProgress);
  const solvedBlankIds = usePlcStore((s) => s.solvedBlankIds);
  const triedHmiIds = usePlcStore((s) => s.triedHmiIds);
  const startReviewSession = usePlcStore((s) => s.startReviewSession);
  const resetAllProgress = usePlcStore((s) => s.resetAllProgress);
  const setDailyGoal = usePlcStore((s) => s.setDailyGoal);
  const exportBackupJson = usePlcStore((s) => s.exportBackupJson);
  const importBackupJson = usePlcStore((s) => s.importBackupJson);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupMsg, setBackupMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const histValues = Object.values(progress.questionHistory);
  const totalAttempted = histValues.length;
  const firstAttemptCorrect = histValues.filter((h) => h.firstAttemptCorrect).length;
  const solvedCount = histValues.filter((h) => h.solved).length;
  const firstAccPct = totalAttempted > 0 ? Math.round((firstAttemptCorrect / totalAttempted) * 100) : 0;
  const eventualAccPct = totalAttempted > 0 ? Math.round((solvedCount / totalAttempted) * 100) : 0;

  const dueKeys = getDueReviewKeys(progress.mastery);

  const chartData = TRACKED_INSTRUCTIONS.map((key) => ({
    name: key,
    penguasaan: computeMasteryScore(progress.mastery[key]),
  }));

  const weakTopics = chartData.filter((d) => d.penguasaan > 0 && d.penguasaan < 70);

  const handleExportJson = () => {
    playBell();
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const stamp = new Date().toISOString().slice(0, 10);
    a.download = `plc-quest-backup-${stamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg({ ok: true, text: 'Cadangan progres JSON berhasil diunduh.' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const res = importBackupJson(text);
      if (res.ok) playBell();
      else playSoftOops();
      setBackupMsg({ ok: res.ok, text: res.message });
    } catch {
      playSoftOops();
      setBackupMsg({ ok: false, text: 'Gagal membaca berkas JSON yang dipilih.' });
    }
  };

  return (
    <main className="max-w-[1200px] mx-auto px-4 md:px-8 py-6 space-y-6 stage-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6] mb-1">
            Evaluasi Kompetensi Rekayasa
          </p>
          <h1 className="text-2xl md:text-3xl font-black text-[#4B4B4B]">
            Analitik Belajar & Peta Penguasaan Instruksi
          </h1>
          <p className="text-sm text-[#777777] mt-1">
            Seluruh progres kurikulum, 4 track latihan, tantangan rumpang, dan 1.020 kasus HMI 2D tersinkronisasi di satu tempat.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            playTap();
            startReviewSession();
          }}
          className="btn-duo btn-duo-blue h-10 px-5 text-xs shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          Latih Topik Lemah
        </button>
      </div>

      {/* Primary KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
        {[
          {
            label: 'Akurasi Percobaan 1',
            value: `${firstAccPct}%`,
            sub: `${firstAttemptCorrect}/${totalAttempted} soal`,
            color: '#58CC02',
          },
          {
            label: 'Kurikulum Utama',
            value: `${eventualAccPct}%`,
            sub: `${solvedCount}/${ALL_QUESTIONS.length.toLocaleString('id-ID')} soal`,
            color: '#1CB0F6',
          },
          {
            label: 'Lengkapi Rumpang',
            value: `${solvedBlankIds.length}`,
            sub: `dari ${TOTAL_BLANK_CHALLENGES.toLocaleString('id-ID')} tantangan`,
            color: '#100F3E',
          },
          {
            label: 'Kasus HMI 2D',
            value: `${triedHmiIds.length}`,
            sub: `dari ${TOTAL_HMI_CASES.toLocaleString('id-ID')} desain`,
            color: '#0EA5E9',
          },
          {
            label: 'Kasus Industri',
            value: `${progress.completedCaseIds.length}/${CASE_STUDIES.length}`,
            sub: 'Troubleshooting',
            color: '#FF9600',
          },
          {
            label: 'Lab Skenario',
            value: `${progress.triedSimulationIds.length}/${SIMULATION_SCENARIOS.length}`,
            sub: 'Praktik Langsung',
            color: '#CE82FF',
          },
        ].map((kpi, idx) => (
          <div
            key={kpi.label}
            style={{ animationDelay: `${idx * 40}ms` }}
            className="card-duo card-pop-in card-interactive p-4"
          >
            <p className="text-[11px] font-bold text-[#777777]">{kpi.label}</p>
            <p className="text-2xl font-black tabular-nums mt-1 number-pop" style={{ color: kpi.color }}>
              {kpi.value}
            </p>
            <p className="text-[11px] text-[#777777] mt-0.5 tabular-nums">{kpi.sub}</p>
          </div>
        ))}
      </section>

      {/* Synced 4 Practice Tracks Progress */}
      <section className="card-duo p-5 space-y-4 card-pop-in">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-black text-[#4B4B4B]">Progres 4 Kategori Latihan Spesialis</h2>
          <span className="text-xs font-mono font-bold text-[#777777]">
            {PRACTICE_STAGES_PER_TRACK} stage per kategori
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PRACTICE_TRACKS.map((track) => {
            const map = practiceTrackProgress[track.id] ?? {};
            const done = Object.values(map).filter((r) => r.completed).length;
            const pct = Math.round((done / track.totalStages) * 100);
            return (
              <div key={track.id} className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E5E5E5] space-y-2">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="text-[#4B4B4B]">{track.shortTitle}</span>
                  <span className="tabular-nums font-mono" style={{ color: track.accentColor }}>
                    {pct}%
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#E5E5E5] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500 progress-shimmer"
                    style={{ width: `${Math.max(done > 0 ? 5 : 0, pct)}%`, backgroundColor: track.accentColor }}
                  />
                </div>
                <p className="text-[11px] text-[#777777] font-mono tabular-nums">
                  {done} / {track.totalStages} stage selesai
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recharts Instruction Mastery Chart */}
      <section className="card-duo p-5 space-y-4 card-pop-in">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-black text-[#4B4B4B]">
            Peta Penguasaan Instruksi PLC (%)
          </h2>
          <span className="text-xs text-[#777777]">
            Berbobot 65% percobaan pertama + 35% akurasi akhir
          </span>
        </div>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700, fill: '#4B4B4B' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#777777' }} />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: '2px solid #E5E5E5',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              />
              <Bar dataKey="penguasaan" name="Penguasaan (%)" fill="#58CC02" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        {weakTopics.length > 0 && (
          <p className="text-xs text-[#B45309] font-bold">
            Perlu penguatan segera: {weakTopics.map((w) => `${w.name} (${w.penguasaan}%)`).join(', ')}.
          </p>
        )}
        {dueKeys.length === 0 && (
          <p className="text-xs text-[#777777]">
            Mulai kerjakan pelajaran di tab Belajar untuk mengisi peta penguasaan instruksi secara otomatis.
          </p>
        )}
      </section>

      {/* Achievements Grid */}
      <section className="space-y-3">
        <h2 className="text-base font-black text-[#4B4B4B]">Pencapaian (Achievements)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ACHIEVEMENTS.map((ach, idx) => {
            const unlocked = progress.achievementsUnlocked.includes(ach.id);
            return (
              <div
                key={ach.id}
                style={{ animationDelay: `${idx * 35}ms` }}
                className={`card-duo card-pop-in card-interactive p-4 space-y-1.5 ${
                  unlocked ? 'bg-[#FFFDF0] border-[#FFC800]' : 'opacity-65'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Award className={`w-5 h-5 ${unlocked ? 'text-[#D9AA00]' : 'text-[#AFAFAF]'}`} />
                  <span className="font-mono text-[11px] font-bold text-[#777777]">+{ach.xpBonus} XP</span>
                </div>
                <h3 className="text-sm font-extrabold text-[#4B4B4B]">{ach.title}</h3>
                <p className="text-xs text-[#777777] leading-snug">{ach.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* JSON Backup/Restore, Preferences & Safety */}
      <section className="card-duo p-5 space-y-4 card-pop-in">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5E5E5]">
          <div>
            <h2 className="text-sm font-extrabold text-[#4B4B4B]">Cadangkan & Pulihkan Progres (JSON)</h2>
            <p className="text-xs text-[#777777]">
              Simpan seluruh progres belajar, 4 track latihan, tantangan rumpang, HMI 2D, dan kostum BitBot tanpa perlu login.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
              aria-label="Pilih berkas cadangan JSON"
            />
            <button type="button" onClick={handleExportJson} className="btn-duo btn-duo-blue h-9 px-4 text-xs">
              <Download className="w-3.5 h-3.5" />
              Ekspor JSON
            </button>
            <button
              type="button"
              onClick={() => {
                playTap();
                fileInputRef.current?.click();
              }}
              className="btn-duo btn-duo-neutral h-9 px-4 text-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              Impor JSON
            </button>
          </div>
        </div>

        {backupMsg && (
          <div
            className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 card-pop-in ${
              backupMsg.ok
                ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
            }`}
          >
            {backupMsg.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
            <span>{backupMsg.text}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-extrabold text-[#4B4B4B]">Target Harian XP</h2>
            <p className="text-xs text-[#777777]">Sesuaikan intensitas latihan harian Anda.</p>
          </div>
          <div className="flex items-center gap-2">
            {[30, 50, 100].map((goal) => (
              <button
                key={goal}
                type="button"
                onClick={() => setDailyGoal(goal)}
                className={`btn-duo h-9 px-4 text-xs ${
                  progress.dailyGoalXp === goal ? 'btn-duo-green' : 'btn-duo-neutral'
                }`}
              >
                {goal} XP
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-start gap-3 p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-[#D97706]" />
          <p>
            Simulasi edukasi di PLC QUEST bukan pengganti komisioning PLC fisik, validasi keselamatan listrik, penilaian risiko, rekayasa functional safety, maupun pengujian langsung pada mesin industri.
          </p>
        </div>

        <div className="flex justify-end pt-2 border-t border-[#E5E5E5]">
          <button
            type="button"
            onClick={() => {
              resetAllProgress();
            }}
            className="btn-duo btn-duo-outline h-9 px-4 text-xs"
          >
            Reset Progres ke Awal
          </button>
        </div>
      </section>
    </main>
  );
}
