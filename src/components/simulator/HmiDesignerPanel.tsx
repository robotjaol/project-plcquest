import { useState } from 'react';
import { Gauge, Lightbulb, Plus, ToggleLeft, Trash2 } from 'lucide-react';
import type { PlcMemoryState } from '../../types/plc';
import { playSwitchClick } from '../../engine/soundEngine';

export type HmiWidgetKind = 'pushbutton' | 'lamp' | 'tank';

export interface HmiDesignerWidget {
  id: string;
  kind: HmiWidgetKind;
  label: string;
  address: string;
  color: 'green' | 'amber' | 'red' | 'blue';
  mode?: 'toggle' | 'momentary';
  max?: number;
}

const BIT_VARS = ['M0.0', 'M0.1', 'M0.2', 'I0.0', 'I0.1', 'I0.2', 'Q0.0', 'Q0.1', 'Q0.2'];
const WORD_VARS = ['D100', 'D102', 'D104'];

const DEFAULT_WIDGETS: HmiDesignerWidget[] = [
  { id: 'hw-1', kind: 'pushbutton', label: 'Start HMI', address: 'I0.0', color: 'green', mode: 'toggle' },
  { id: 'hw-2', kind: 'pushbutton', label: 'Aux Bit', address: 'M0.0', color: 'blue', mode: 'toggle' },
  { id: 'hw-3', kind: 'lamp', label: 'Motor Q0.0', address: 'Q0.0', color: 'green' },
  { id: 'hw-4', kind: 'tank', label: 'Level Tangki', address: 'D100', color: 'blue', max: 200 },
];

interface HmiDesignerPanelProps {
  simState: PlcMemoryState;
  onToggleBit: (addr: string) => void;
  onSetBit: (addr: string, val: boolean) => void;
}

let wSeq = 10;

export function HmiDesignerPanel({ simState, onToggleBit, onSetBit }: HmiDesignerPanelProps) {
  const [widgets, setWidgets] = useState<HmiDesignerWidget[]>(DEFAULT_WIDGETS);
  const [editing, setEditing] = useState(false);

  const [newKind, setNewKind] = useState<HmiWidgetKind>('pushbutton');
  const [newLabel, setNewLabel] = useState('');
  const [newAddr, setNewAddr] = useState('M0.0');
  const [newColor, setNewColor] = useState<HmiDesignerWidget['color']>('green');

  const addWidget = () => {
    playSwitchClick(true);
    const label = newLabel.trim() || (newKind === 'pushbutton' ? `PB ${newAddr}` : newKind === 'lamp' ? `Lamp ${newAddr}` : `Tank ${newAddr}`);
    setWidgets((prev) => [
      ...prev,
      {
        id: `hw-${++wSeq}`,
        kind: newKind,
        label,
        address: newAddr,
        color: newColor,
        mode: newKind === 'pushbutton' ? 'toggle' : undefined,
        max: newKind === 'tank' ? 200 : undefined,
      },
    ]);
    setNewLabel('');
  };

  const removeWidget = (id: string) => {
    playSwitchClick(true);
    setWidgets((prev) => prev.filter((w) => w.id !== id));
  };

  const updateWidgetAddr = (id: string, address: string) => {
    setWidgets((prev) => prev.map((w) => (w.id === id ? { ...w, address } : w)));
  };

  const lampStyle = (on: boolean, color: HmiDesignerWidget['color']) => {
    if (!on) return 'bg-slate-700 border-slate-600 text-slate-400';
    if (color === 'red') return 'bg-[#FF4B4B] border-red-200 text-white shadow-[0_0_18px_rgba(255,75,75,0.65)]';
    if (color === 'amber') return 'bg-[#FF9600] border-amber-200 text-white shadow-[0_0_18px_rgba(255,150,0,0.65)]';
    if (color === 'blue') return 'bg-[#1CB0F6] border-sky-200 text-white shadow-[0_0_18px_rgba(28,176,246,0.65)]';
    return 'bg-[#58CC02] border-lime-200 text-white shadow-[0_0_18px_rgba(88,204,2,0.65)]';
  };

  return (
    <div className="rounded-2xl bg-[#100F3E] border border-white/10 p-4 space-y-4 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#7DD3FC]">
            HMI Touch Panel Designer
          </h3>
          <p className="text-[11px] text-slate-300">
            Hubungkan Pushbutton, Pilot Lamp & Tank Gauge langsung ke memori PLC (M0.0, I0.0, Q0.0, D100).
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            playSwitchClick(true);
            setEditing((e) => !e);
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
            editing ? 'bg-[#58CC02] text-[#100F3E]' : 'bg-white/10 text-white hover:bg-white/20'
          }`}
        >
          {editing ? 'Selesai Edit' : 'Rancang Widget'}
        </button>
      </div>

      {/* Add Widget Bar (visible only in Designer edit mode) */}
      {editing && (
        <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex flex-wrap items-center gap-2 text-xs card-pop-in">
          <select
            aria-label="Jenis widget HMI"
            value={newKind}
            onChange={(e) => {
              const k = e.target.value as HmiWidgetKind;
              setNewKind(k);
              setNewAddr(k === 'tank' ? 'D100' : k === 'lamp' ? 'Q0.0' : 'M0.0');
            }}
            className="h-8 px-2 rounded-lg bg-[#0F172A] border border-white/20 font-bold"
          >
            <option value="pushbutton">Pushbutton</option>
            <option value="lamp">Pilot Lamp</option>
            <option value="tank">Tank Level Gauge</option>
          </select>

          <select
            aria-label="Alamat memori PLC"
            value={newAddr}
            onChange={(e) => setNewAddr(e.target.value)}
            className="h-8 px-2 rounded-lg bg-[#0F172A] border border-white/20 font-mono font-bold text-[#7DD3FC]"
          >
            {(newKind === 'tank' ? WORD_VARS : BIT_VARS).map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>

          <select
            aria-label="Warna widget"
            value={newColor}
            onChange={(e) => setNewColor(e.target.value as HmiDesignerWidget['color'])}
            className="h-8 px-2 rounded-lg bg-[#0F172A] border border-white/20 font-bold"
          >
            <option value="green">Hijau</option>
            <option value="blue">Biru</option>
            <option value="amber">Kuning</option>
            <option value="red">Merah</option>
          </select>

          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Label widget..."
            className="h-8 px-2.5 rounded-lg bg-[#0F172A] border border-white/20 text-white placeholder:text-slate-400 w-36"
          />

          <button type="button" onClick={addWidget} className="btn-duo btn-duo-green h-8 px-3 text-xs">
            <Plus className="w-3.5 h-3.5" />
            Tambah
          </button>
        </div>
      )}

      {/* Live Touch Panel Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {widgets.map((w) => {
          const bitOn = Boolean(simState.bits[w.address]);
          const wordVal = simState.words[w.address] ?? 0;
          const pct = Math.max(0, Math.min(100, Math.round((wordVal / (w.max ?? 200)) * 100)));

          return (
            <div
              key={w.id}
              className="relative rounded-2xl bg-[#0F172A] border border-white/10 p-3 flex flex-col items-center justify-between gap-2 min-h-[116px]"
            >
              {editing && (
                <button
                  type="button"
                  onClick={() => removeWidget(w.id)}
                  aria-label={`Hapus ${w.label}`}
                  className="absolute top-2 right-2 text-slate-400 hover:text-[#FF4B4B] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}

              <div className="flex items-center gap-1 text-[10px] font-mono text-slate-400">
                {w.kind === 'pushbutton' ? (
                  <ToggleLeft className="w-3 h-3" />
                ) : w.kind === 'lamp' ? (
                  <Lightbulb className="w-3 h-3" />
                ) : (
                  <Gauge className="w-3 h-3" />
                )}
                {editing ? (
                  <select
                    value={w.address}
                    onChange={(e) => updateWidgetAddr(w.id, e.target.value)}
                    aria-label={`Ubah alamat ${w.label}`}
                    className="bg-[#1E293B] rounded px-1 text-[#7DD3FC] font-bold"
                  >
                    {(w.kind === 'tank' ? WORD_VARS : BIT_VARS).map((v) => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                ) : (
                  <span>{w.address}</span>
                )}
              </div>

              {w.kind === 'pushbutton' && (
                <button
                  type="button"
                  onMouseDown={() => w.mode === 'momentary' && onSetBit(w.address, true)}
                  onMouseUp={() => w.mode === 'momentary' && onSetBit(w.address, false)}
                  onClick={() => onToggleBit(w.address)}
                  className={`w-full h-11 rounded-xl border-2 text-xs font-extrabold transition-all cursor-pointer active:scale-95 ${lampStyle(
                    bitOn,
                    w.color
                  )}`}
                >
                  {bitOn ? 'ON (1)' : 'OFF (0)'}
                </button>
              )}

              {w.kind === 'lamp' && (
                <div
                  className={`w-11 h-11 rounded-full border-4 transition-all ${lampStyle(bitOn, w.color)}`}
                  title={`${w.label} (${w.address}): ${bitOn ? 'ON' : 'OFF'}`}
                />
              )}

              {w.kind === 'tank' && (
                <div className="w-full flex items-center gap-2.5">
                  <div className="w-8 h-14 rounded-lg bg-slate-800 border border-slate-600 relative overflow-hidden shrink-0">
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-[#1CB0F6] transition-all duration-300"
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <div className="font-mono text-left">
                    <p className="text-sm font-black text-[#7DD3FC] tabular-nums">{wordVal}</p>
                    <p className="text-[10px] text-slate-400">{pct}%</p>
                  </div>
                </div>
              )}

              <p className="text-[11px] font-bold text-slate-200 truncate w-full text-center">
                {w.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
