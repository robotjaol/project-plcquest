import { useMemo, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import type { LadderProgram } from '../../types/plc';
import {
  EXPORT_FORMAT_META,
  exportLadderProgram,
  type ExportVendorFormat,
} from '../../engine/ladderExporter';
import { playBell, playTap } from '../../engine/soundEngine';

interface LadderExportModalProps {
  open: boolean;
  program: LadderProgram;
  onClose: () => void;
}

const FORMATS: ExportVendorFormat[] = ['siemens_stl', 'schneider_il', 'mitsubishi_gx'];

export function LadderExportModal({ open, program, onClose }: LadderExportModalProps) {
  const [format, setFormat] = useState<ExportVendorFormat>('siemens_stl');
  const [copied, setCopied] = useState(false);

  const code = useMemo(() => exportLadderProgram(program, format), [program, format]);
  const meta = EXPORT_FORMAT_META[format];

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      playBell();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleDownload = () => {
    playBell();
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName = program.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    a.download = `${safeName}_${format}.${meta.extension}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Ekspor Kode Ladder Multi-Vendor"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[740px] max-h-[88vh] bg-white rounded-3xl border-2 border-[#E5E5E5] shadow-2xl overflow-hidden flex flex-col modal-spring-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-[#100F3E]">Ekspor Kode Ladder</h2>
            <p className="text-xs text-[#777777]">{meta.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog ekspor"
            className="w-9 h-9 rounded-xl border-2 border-[#E5E5E5] flex items-center justify-center text-[#777777] hover:bg-[#F7F9FB] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Pilih format ekspor vendor">
            {FORMATS.map((f) => {
              const active = format === f;
              return (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    playTap();
                    setFormat(f);
                    setCopied(false);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#100F3E] text-white'
                      : 'bg-[#F1F5F9] text-[#777777] hover:text-[#4B4B4B]'
                  }`}
                >
                  {EXPORT_FORMAT_META[f].label}
                </button>
              );
            })}
          </div>

          <pre className="p-4 rounded-2xl bg-[#100F3E] text-[#7DD3FC] font-mono text-xs leading-relaxed overflow-x-auto max-h-[380px] border border-white/10">
            <code>{code}</code>
          </pre>

          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button type="button" onClick={handleCopy} className="btn-duo btn-duo-blue h-10 px-5 text-xs">
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Tersalin!' : 'Salin Kode'}
            </button>
            <button type="button" onClick={handleDownload} className="btn-duo btn-duo-green h-10 px-5 text-xs">
              <Download className="w-4 h-4" />
              Unduh .{meta.extension}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
