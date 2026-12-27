import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, RotateCcw, ShieldAlert } from 'lucide-react';
import { usePlcStore } from '../../store/usePlcStore';
import { computeMasteryScore, getDueReviewKeys } from '../../engine/progression';
import { ACHIEVEMENTS } from '../../data/vendors';
import { ALL_QUESTIONS } from '../../data/questions';
import { CASE_STUDIES } from '../../data/caseStudies';
import { SIMULATION_SCENARIOS } from '../../data/simulations';

const TRACKED_INSTRUCTIONS = ['NO', 'NC', 'OUT', 'SET', 'RST', 'TON', 'TOF', 'CTU', 'MOV', 'ADD', 'SUB', 'MUL', 'DIV', 'CMP', 'GEQ', 'SCALE', 'PID'];

export function AnalyticsView() {
  const progress = usePlcStore((s) => s.progress);
  const startReviewSession = usePlcStore((s) => s.startReviewSession);
  const resetAllProgress = usePlcStore((s) => s.resetAllProgress);
  const setDailyGoal = usePlcStore((s) => s.setDailyGoal);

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

  return (
    <main className="max-w-[1200px] mx-auto px-4 md:px-8 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6] mb-1">
            Evaluasi Kompetensi Rekayasa
          </p>
          <h1 className="text-2xl md:text-3xl font-black text-[#4B4B4B]">
            Analitik Belajar & Peta Penguasaan Instruksi
          </h1>
          <p className="text-sm text-[#777777] mt-1">
            Persentase penyelesaian saja bukan bukti kompetensi — akurasi percobaan pertama dan kemampuan troubleshooting dihitung terpisah.
          </p>
        </div>
        <button
          type="button"
          onClick={startReviewSession}
          className="btn-duo btn-duo-blue h-10 px-5 text-xs shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          Latih Topik Lemah
        </button>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-duo p-4">
          <p className="text-xs font-bold text-[#777777]">Akurasi Percobaan 1</p>
          <p className="text-2xl font-black text-[#58CC02] tabular-nums mt-1">{firstAccPct}%</p>
          <p className="text-[11px] text-[#777777] mt-0.5 tabular-nums">
            {firstAttemptCorrect} / {totalAttempted} soal
          </p>
        </div>
        <div className="card-duo p-4">
          <p className="text-xs font-bold text-[#777777]">Akurasi Akhir</p>
          <p className="text-2xl font-black text-[#1CB0F6] tabular-nums mt-1">{eventualAccPct}%</p>
          <p className="text-[11px] text-[#777777] mt-0.5 tabular-nums">
            {solvedCount} dari {ALL_QUESTIONS.length} soal bank
          </p>
        </div>
        <div className="card-duo p-4">
          <p className="text-xs font-bold text-[#777777]">Kasus Industri</p>
          <p className="text-2xl font-black text-[#FF9600] tabular-nums mt-1">
            {progress.completedCaseIds.length}/{CASE_STUDIES.length}
          </p>
          <p className="text-[11px] text-[#777777] mt-0.5">Skor Troubleshooting</p>
        </div>
        <div className="card-duo p-4">
          <p className="text-xs font-bold text-[#777777]">Skenario Simulator</p>
          <p className="text-2xl font-black text-[#CE82FF] tabular-nums mt-1">
            {progress.triedSimulationIds.length}/{SIMULATION_SCENARIOS.length}
          </p>
          <p className="text-[11px] text-[#777777] mt-0.5">Praktik Lab Langsung</p>
        </div>
      </section>

      {/* Recharts Instruction Mastery Chart */}
      <section className="card-duo p-5 space-y-4">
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
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = progress.achievementsUnlocked.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`card-duo p-4 space-y-1.5 ${unlocked ? 'bg-[#FFFDF0] border-[#FFC800]' : 'opacity-65'}`}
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

      {/* Preferences & Safety */}
      <section className="card-duo p-5 space-y-4">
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
