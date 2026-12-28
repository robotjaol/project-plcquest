import { useState } from 'react';
import { CheckCircle2, Eye, XCircle } from 'lucide-react';
import { CASE_STUDIES } from '../../data/caseStudies';
import { QUESTIONS_BY_ID } from '../../data/questions';
import { usePlcStore } from '../../store/usePlcStore';
import { LadderDiagram } from '../diagrams/LadderDiagram';

export function CaseStudiesView() {
  const progress = usePlcStore((s) => s.progress);
  const recordQuestionAnswer = usePlcStore((s) => s.recordQuestionAnswer);
  const completeCaseStudy = usePlcStore((s) => s.completeCaseStudy);

  const [selectedId, setSelectedId] = useState(CASE_STUDIES[0].id);
  const [showFaults, setShowFaults] = useState(false);
  const [choice, setChoice] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const cs = CASE_STUDIES.find((c) => c.id === selectedId) ?? CASE_STUDIES[0];
  const question = QUESTIONS_BY_ID[cs.questionIds[0]];
  const solved = progress.completedCaseIds.includes(cs.id);

  const selectCase = (id: string) => {
    setSelectedId(id);
    setShowFaults(false);
    setChoice(null);
    setChecked(false);
    setIsCorrect(false);
  };

  const handleCheck = () => {
    if (!question || !choice) return;
    const ok = question.correctIds.includes(choice);
    recordQuestionAnswer(question.id, ok);
    setIsCorrect(ok);
    setChecked(true);
    setShowFaults(true);
    if (ok) completeCaseStudy(cs.id);
  };

  return (
    <main className="max-w-[1280px] mx-auto px-4 md:px-8 py-6 space-y-6 stage-enter">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF9600] mb-1">
          Troubleshooting Industri Nyata
        </p>
        <h1 className="text-2xl md:text-3xl font-black text-[#4B4B4B]">
          10 Studi Kasus Terintegrasi
        </h1>
        <p className="text-sm text-[#777777] mt-1">
          Analisis daftar I/O, kondisi awal, dan Ladder Diagram bermasalah untuk menemukan akar gangguan seperti insinyur otomasi senior.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 items-start">
        {/* Case List */}
        <div className="card-duo p-2 space-y-1">
          {CASE_STUDIES.map((item) => {
            const active = item.id === cs.id;
            const done = progress.completedCaseIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectCase(item.id)}
                className={`w-full text-left px-3.5 py-3 rounded-xl transition-all card-interactive cursor-pointer ${
                  active
                    ? 'bg-[#100F3E] text-white'
                    : 'hover:bg-[#F7F9FB] text-[#4B4B4B]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono font-bold">
                  <span className={active ? 'text-[#58CC02]' : 'text-[#1CB0F6]'}>{item.code}</span>
                  <span>{done ? 'SELESAI' : item.difficulty}</span>
                </div>
                <p className="text-xs font-extrabold mt-0.5 leading-snug">{item.title}</p>
                <p className={`text-[11px] mt-0.5 ${active ? 'text-slate-300' : 'text-[#777777]'}`}>
                  {item.industry}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Case Analysis */}
        <article key={cs.id} className="card-duo card-pop-in p-6 space-y-5 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E5E5] pb-4">
            <div>
              <p className="text-xs font-bold text-[#FF9600] mb-1">
                {cs.code} · {cs.industry} · {cs.durationMin} menit
              </p>
              <h2 className="text-2xl font-black text-[#4B4B4B]">{cs.title}</h2>
            </div>
            {solved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#58CC02]">
                <CheckCircle2 className="w-4 h-4" />
                Terselesaikan
              </span>
            )}
          </div>

          <p className="text-sm text-[#4B4B4B] leading-relaxed">{cs.processDescription}</p>

          {/* I/O List */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#777777] mb-2">
              Daftar I/O PLC
            </h3>
            <div className="overflow-x-auto border border-[#E5E5E5] rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] text-[#777777]">
                  <tr>
                    <th className="px-3 py-2 font-extrabold">Alamat</th>
                    <th className="px-3 py-2 font-extrabold">Tag</th>
                    <th className="px-3 py-2 font-extrabold">Arah</th>
                    <th className="px-3 py-2 font-extrabold">Perangkat</th>
                    <th className="px-3 py-2 font-extrabold">Catatan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {cs.ioList.map((row) => (
                    <tr key={row.address}>
                      <td className="px-3 py-2 font-mono font-bold text-[#100F3E]">{row.address}</td>
                      <td className="px-3 py-2 font-mono text-[#1CB0F6] font-bold">{row.tag}</td>
                      <td className="px-3 py-2 font-bold">{row.dir}</td>
                      <td className="px-3 py-2">{row.device}</td>
                      <td className="px-3 py-2 text-[#777777]">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Ladder Diagram */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#777777]">
                Ladder Diagram Bermasalah
              </h3>
              <button
                type="button"
                onClick={() => setShowFaults((s) => !s)}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1CB0F6] cursor-pointer hover:underline"
              >
                <Eye className="w-3.5 h-3.5" />
                {showFaults ? 'Sembunyikan Sorotan Bug' : 'Sorot Titik Curiga'}
              </button>
            </div>
            <LadderDiagram program={cs.program} showFaults={showFaults} />
          </div>

          {/* Diagnostic Question */}
          {question && (
            <div className="p-5 rounded-2xl bg-[#F8FAFC] border-2 border-[#E5E5E5] space-y-4">
              <h3 className="text-sm font-black text-[#100F3E]">{question.prompt}</h3>
              <div className="space-y-2.5">
                {[...question.options]
                  .sort((x, y) => {
                    const hx = (question.id + x.id).split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);
                    const hy = (question.id + y.id).split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);
                    return hx - hy;
                  })
                  .map((opt) => {
                  const sel = choice === opt.id;
                  const ans = question.correctIds.includes(opt.id);
                  let cls = 'border-[#E5E5E5] bg-white hover:bg-[#F7F9FB] text-[#4B4B4B]';
                  if (checked) {
                    if (ans) cls = 'border-[#58CC02] bg-[#DCFCE7] text-[#166534]';
                    else if (sel) cls = 'border-[#FF4B4B] bg-[#FEE2E2] text-[#991B1B]';
                    else cls = 'border-[#E5E5E5] bg-white opacity-60';
                  } else if (sel) {
                    cls = 'border-[#1CB0F6] bg-[#1CB0F6]/10 text-[#0369A1]';
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={checked}
                      onClick={() => setChoice(opt.id)}
                      className={`w-full text-left p-3.5 rounded-xl border-2 text-xs md:text-sm font-bold cursor-pointer ${cls}`}
                    >
                      {opt.text}
                    </button>
                  );
                })}
              </div>

              {!checked ? (
                <button
                  type="button"
                  disabled={!choice}
                  onClick={handleCheck}
                  className="btn-duo btn-duo-green h-11 px-6 text-xs"
                >
                  Periksa Diagnosis
                </button>
              ) : (
                <div
                  className={`p-4 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
                    isCorrect
                      ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]'
                      : 'bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B]'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0 text-[#58CC02]" />
                  ) : (
                    <XCircle className="w-5 h-5 shrink-0 text-[#FF4B4B]" />
                  )}
                  <div>
                    <p className="font-black mb-0.5">Akar Masalah (Root Cause):</p>
                    <p>{cs.rootCauseSummary}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </article>
      </div>
    </main>
  );
}
