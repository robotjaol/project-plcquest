import { Check, Flame, Heart, Infinity as InfinityIcon, Play, RotateCcw, Shirt, Star, Trophy } from 'lucide-react';
import { WORLDS } from '../../data/curriculum';
import { usePlcStore } from '../../store/usePlcStore';
import { getDueReviewKeys } from '../../engine/progression';
import { ALL_QUESTIONS } from '../../data/questions';
import { SIMULATION_SCENARIOS } from '../../data/simulations';
import { BitBotMascot } from '../mascot/BitBotMascot';
import { playBell, playTap } from '../../engine/soundEngine';

export function LearnPathView() {
  const progress = usePlcStore((s) => s.progress);
  const mascotLoadout = usePlcStore((s) => s.mascotLoadout);
  const jumpToWorldLesson = usePlcStore((s) => s.jumpToWorldLesson);
  const startReviewSession = usePlcStore((s) => s.startReviewSession);
  const setActiveTab = usePlcStore((s) => s.setActiveTab);
  const setWardrobeOpen = usePlcStore((s) => s.setWardrobeOpen);

  const dueReviews = getDueReviewKeys(progress.mastery);
  const dailyPct = Math.min(100, Math.round((progress.todayXp / progress.dailyGoalXp) * 100));
  const totalLessons = WORLDS.reduce((sum, w) => sum + w.lessons.length, 0);

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start stage-enter">
      {/* Main Vertical Progression Path */}
      <main className="space-y-8">
        {/* Calm Apple-clean Hero Strip with Interactive BitBot */}
        <section className="card-duo card-pop-in p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <BitBotMascot
              loadout={mascotLoadout}
              size={76}
              waving
              floating
              interactive
              onTap={playBell}
              className="shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#58CC02] mb-0.5">
                Jalur Zero to Hero PLC
              </p>
              <h1 className="text-xl md:text-2xl font-black text-[#4B4B4B] leading-tight">
                11 World · {totalLessons} Pelajaran · {ALL_QUESTIONS.length.toLocaleString('id-ID')} Soal
              </h1>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setWardrobeOpen(true);
                }}
                className="mt-1 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1CB0F6] hover:underline cursor-pointer"
              >
                <Shirt className="w-3.5 h-3.5" />
                Ganti gaya BitBot (108 item)
              </button>
            </div>
          </div>
          <div className="flex items-center gap-4 shrink-0 text-sm font-extrabold tabular-nums">
            <span className="flex items-center gap-1.5 text-[#FF9600]" title="Streak belajar">
              <Flame className="w-5 h-5" />
              {progress.streakDays}
            </span>
            <span className="flex items-center gap-1.5 text-[#FFC800]" title="Total XP">
              <Star className="w-5 h-5" />
              {progress.xp}
            </span>
            <span className="flex items-center gap-1 text-[#FF4B4B]" title="Nyawa tak terbatas">
              <Heart className="w-5 h-5 fill-[#FF4B4B]/20" />
              <InfinityIcon className="w-4 h-4 stroke-[2.5]" />
            </span>
          </div>
        </section>

        {/* Compact Instant World Jumper */}
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Lompat cepat ke World">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#AFAFAF] mr-1">
            Lompat:
          </span>
          {WORLDS.map((w) => {
            const done = w.lessons.every((l) => progress.completedLessonIds.includes(l.id));
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  playTap();
                  document.getElementById(`world-sec-${w.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`h-8 px-2.5 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer ${
                  done
                    ? 'bg-[#DCFCE7] text-[#15803D]'
                    : 'bg-[#F1F5F9] text-[#4B4B4B] hover:bg-[#100F3E] hover:text-white'
                }`}
              >
                W{w.id}
              </button>
            );
          })}
        </div>

        {/* Vertically Connected 11 Worlds (all freely jumpable!) */}
        <div className="space-y-8">
          {WORLDS.map((world) => {
            const completedCount = world.lessons.filter((l) =>
              progress.completedLessonIds.includes(l.id)
            ).length;

            return (
              <section
                id={`world-sec-${world.id}`}
                key={world.id}
                aria-label={`${world.code}: ${world.title}`}
                className="relative scroll-mt-20"
              >
                {/* World Banner */}
                <div
                  className="rounded-2xl p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 card-interactive"
                  style={{
                    backgroundColor: world.accentColor,
                    boxShadow: `0 4px 0 ${world.accentShadow}`,
                  }}
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider opacity-90 mb-0.5">
                      <span>{world.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{completedCount}/{world.lessons.length} Selesai</span>
                    </div>
                    <h2 className="text-lg md:text-xl font-black leading-snug">{world.title}</h2>
                    <p className="text-xs md:text-sm opacity-95 mt-1 max-w-[60ch]">
                      {world.description}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        playTap();
                        const firstUnfinished =
                          world.lessons.find((l) => !progress.completedLessonIds.includes(l.id)) ??
                          world.lessons[0];
                        jumpToWorldLesson(world.id, firstUnfinished.id);
                      }}
                      className="btn-duo btn-duo-dark h-10 px-4 text-xs"
                    >
                      <Play className="w-3.5 h-3.5" />
                      {completedCount === world.lessons.length ? 'Ulangi' : 'Buka'}
                    </button>
                  </div>
                </div>

                {/* Winding Lesson Nodes */}
                <div className="relative py-6 flex flex-col items-center gap-5">
                  {/* Center vertical guide line */}
                  <div
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 w-1 rounded-full bg-[#E5E5E5]"
                  />

                  {world.lessons.map((lesson, idx) => {
                    const isDone = progress.completedLessonIds.includes(lesson.id);
                    const offsetClass =
                      idx % 3 === 1 ? 'md:translate-x-10' : idx % 3 === 2 ? 'md:-translate-x-10' : '';

                    return (
                      <div
                        key={lesson.id}
                        className={`relative z-10 flex items-center gap-4 w-full max-w-[460px] ${offsetClass}`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            playTap();
                            jumpToWorldLesson(world.id, lesson.id);
                          }}
                          aria-label={`Buka pelajaran ${lesson.title}`}
                          className={`w-16 h-16 shrink-0 rounded-full flex items-center justify-center border-4 transition-transform cursor-pointer hover:scale-110 active:scale-95 ${
                            isDone
                              ? 'bg-[#FFC800] border-[#FFF3B0] text-[#7A5900] shadow-[0_5px_0_#D9AA00]'
                              : 'text-white border-white'
                          }`}
                          style={
                            !isDone
                              ? {
                                  backgroundColor: world.accentColor,
                                  boxShadow: `0 5px 0 ${world.accentShadow}`,
                                }
                              : undefined
                          }
                        >
                          {isDone ? (
                            <Check className="w-7 h-7 stroke-[3]" />
                          ) : (
                            <span className="text-lg font-black">{lesson.order}</span>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            playTap();
                            jumpToWorldLesson(world.id, lesson.id);
                          }}
                          className={`card-interactive flex-1 text-left p-3.5 rounded-2xl border-2 bg-white cursor-pointer ${
                            isDone
                              ? 'border-[#FFC800]/60 hover:bg-[#FFFDF0]'
                              : 'border-[#E5E5E5] hover:border-[#1CB0F6]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#777777] mb-0.5">
                            <span className="uppercase tracking-wider">
                              {lesson.kind} · {lesson.durationMin} mnt
                            </span>
                            <span className="font-mono text-[#1CB0F6]">
                              {lesson.questionIds.length} soal
                            </span>
                          </div>
                          <h3 className="text-sm font-extrabold text-[#4B4B4B] leading-snug">
                            {lesson.title}
                          </h3>
                          <p className="text-xs text-[#777777] mt-0.5">{lesson.subtitle}</p>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </main>

      {/* Right Mission & Review Sidebar */}
      <aside className="space-y-5 lg:sticky lg:top-24">
        {/* Daily XP Goal */}
        <div className="card-duo p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-extrabold text-[#4B4B4B]">Misi Harian</h2>
            <span className="font-mono text-xs font-bold text-[#58CC02] tabular-nums">
              {progress.todayXp} / {progress.dailyGoalXp} XP
            </span>
          </div>
          <div className="h-3 rounded-full bg-[#E5E5E5] overflow-hidden mb-3">
            <div
              className="h-full bg-[#58CC02] transition-all duration-500 rounded-full progress-shimmer"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
          <p className="text-xs text-[#777777] leading-relaxed">
            {dailyPct >= 100
              ? 'Target harian tercapai! Pertahankan streak Anda besok.'
              : `Kumpulkan ${progress.dailyGoalXp - progress.todayXp} XP lagi untuk menyelesaikan target hari ini.`}
          </p>
        </div>


        {/* Spaced Repetition Review */}
        <div className="card-duo p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#4B4B4B]">Jadwal Ulasan</h2>
            <span className="font-mono text-xs font-bold text-[#FF9600] tabular-nums">
              {dueReviews.length} topik
            </span>
          </div>
          <p className="text-xs text-[#777777] leading-relaxed">
            {dueReviews.length > 0
              ? `Topik yang perlu diperkuat: ${dueReviews.slice(0, 4).join(', ')}.`
              : 'Kerjakan soal dari berbagai world untuk mengaktifkan jadwal ulang berbasis akurasi.'}
          </p>
          <button
            type="button"
            onClick={startReviewSession}
            className="btn-duo btn-duo-blue w-full h-10 text-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Mulai Sesi Ulasan
          </button>
        </div>

        {/* Quick Simulator Promo (Dark Blue card matching styleguide) */}
        <div className="card-duo-dark p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#FFC800]">
            <Trophy className="w-4 h-4" />
            Lab Simulator PLC
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Uji langsung {SIMULATION_SCENARIOS.length} rangkaian Ladder aktif: Start-Stop, Forward-Reverse, TON, TOF, CTU, MOV, ADD/CMP, Star-Delta, hingga Analog Scaling.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            className="btn-duo btn-duo-dark w-full h-10 text-xs"
          >
            Buka Simulator
          </button>
        </div>
      </aside>
    </div>
  );
}
