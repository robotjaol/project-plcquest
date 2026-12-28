import type { LadderElement, LadderProgram } from '../types/plc';

export type ExportVendorFormat = 'siemens_stl' | 'schneider_il' | 'mitsubishi_gx';

export const EXPORT_FORMAT_META: Record<
  ExportVendorFormat,
  { label: string; subtitle: string; extension: string }
> = {
  siemens_stl: {
    label: 'Siemens S7-1200 STL',
    subtitle: 'Statement List kompatibel TIA Portal / S7',
    extension: 'awl',
  },
  schneider_il: {
    label: 'Schneider EcoStruxure',
    subtitle: 'Instruction List kompatibel Machine Expert / Modicon',
    extension: 'il',
  },
  mitsubishi_gx: {
    label: 'Mitsubishi GX Works',
    subtitle: 'Mnemonic IL kompatibel FX5U / iQ-F',
    extension: 'txt',
  },
};

function toSiemensAddr(addr = 'I0.0'): string {
  return addr.replace(/^D(\d+)$/, 'MW$1').replace(/^K(\d+)$/, '$1');
}

function toSchneiderAddr(addr = 'I0.0'): string {
  if (/^I\d+\.\d+$/.test(addr)) return `%${addr}`;
  if (/^Q\d+\.\d+$/.test(addr)) return `%${addr}`;
  if (/^M\d+\.\d+$/.test(addr)) return `%${addr}`;
  if (/^D(\d+)$/.test(addr)) return `%MW${addr.slice(1)}`;
  if (/^MW(\d+)$/.test(addr)) return `%MW${addr.slice(2)}`;
  if (/^K(-?\d+)$/.test(addr)) return addr.slice(1);
  return addr;
}

function toMitsubishiAddr(addr = 'I0.0'): string {
  const mBit = addr.match(/^([IQM])(\d+)\.(\d+)$/);
  if (mBit) {
    const [, prefix, byte, bit] = mBit;
    const base = Number(byte) * 8 + Number(bit);
    if (prefix === 'I') return `X${base.toString(8).padStart(2, '0')}`;
    if (prefix === 'Q') return `Y${base.toString(8).padStart(2, '0')}`;
    return `M${base}`;
  }
  if (/^MW(\d+)$/.test(addr)) return `D${addr.slice(2)}`;
  if (/^-?\d+$/.test(addr)) return `K${addr}`;
  return addr;
}

function exportElementSiemens(el: LadderElement, isFirst: boolean): string[] {
  const a = toSiemensAddr(el.address);
  switch (el.kind) {
    case 'NO':
      return [`      A     ${a}`];
    case 'NC':
      return [`      AN    ${a}`];
    case 'P_EDGE':
      return [`      A     ${a}`, `      FP    #Edge_${a.replace('.', '_')}`];
    case 'N_EDGE':
      return [`      A     ${a}`, `      FN    #Edge_${a.replace('.', '_')}`];
    case 'OUT':
      return [`      =     ${a}`];
    case 'SET':
      return [`      S     ${a}`];
    case 'RST':
      return [`      R     ${a}`];
    case 'TON':
    case 'TOF':
      return [
        `      CALL  "${el.kind}", "${el.instanceName ?? el.address ?? 'T1'}"`,
        `        IN := ${isFirst ? 'TRUE' : 'RLO'}`,
        `        PT := T#${el.operands?.PT ?? '2000'}ms`,
      ];
    case 'CTU':
      return [
        `      CALL  "CTU", "${el.instanceName ?? el.address ?? 'C1'}"`,
        `        CU := RLO`,
        `        PV := ${el.operands?.PV ?? '5'}`,
      ];
    case 'MOV':
      return [
        `      L     ${toSiemensAddr(el.operands?.SRC ?? '0')}`,
        `      T     ${toSiemensAddr(el.operands?.DST ?? 'D100')}`,
      ];
    case 'ADD':
      return [
        `      L     ${toSiemensAddr(el.operands?.IN1 ?? 'D100')}`,
        `      L     ${toSiemensAddr(el.operands?.IN2 ?? '1')}`,
        `      +I`,
        `      T     ${toSiemensAddr(el.operands?.DST ?? 'D104')}`,
      ];
    case 'SUB':
      return [
        `      L     ${toSiemensAddr(el.operands?.IN1 ?? 'D100')}`,
        `      L     ${toSiemensAddr(el.operands?.IN2 ?? '1')}`,
        `      -I`,
        `      T     ${toSiemensAddr(el.operands?.DST ?? 'D104')}`,
      ];
    case 'GEQ':
    case 'LEQ':
    case 'EQU':
    case 'NEQ': {
      const op = el.kind === 'GEQ' ? '>=I' : el.kind === 'LEQ' ? '<=I' : el.kind === 'EQU' ? '==I' : '<>I';
      return [
        `      L     ${toSiemensAddr(el.operands?.IN1 ?? 'D100')}`,
        `      L     ${toSiemensAddr(el.operands?.IN2 ?? '0')}`,
        `      ${op}`,
      ];
    }
    default:
      return [`      // ${el.kind} ${a}`];
  }
}

function exportElementSchneider(el: LadderElement, isFirst: boolean): string[] {
  const a = toSchneiderAddr(el.address);
  switch (el.kind) {
    case 'NO':
      return [`${isFirst ? 'LD' : 'AND'}   ${a}`];
    case 'NC':
      return [`${isFirst ? 'LDN' : 'ANDN'}  ${a}`];
    case 'OUT':
      return [`ST    ${a}`];
    case 'SET':
      return [`S     ${a}`];
    case 'RST':
      return [`R     ${a}`];
    case 'TON':
    case 'TOF':
      return [`(* ${el.kind} ${el.address ?? 'T1'} PT:=T#${el.operands?.PT ?? '2000'}ms *)`];
    case 'CTU':
      return [`(* CTU ${el.address ?? 'C1'} PV:=${el.operands?.PV ?? '5'} *)`];
    case 'MOV':
      return [`[ ${toSchneiderAddr(el.operands?.DST ?? 'D100')} := ${toSchneiderAddr(el.operands?.SRC ?? '0')} ]`];
    case 'ADD':
      return [`[ ${toSchneiderAddr(el.operands?.DST ?? 'D104')} := ${toSchneiderAddr(el.operands?.IN1 ?? 'D100')} + ${toSchneiderAddr(el.operands?.IN2 ?? '1')} ]`];
    case 'SUB':
      return [`[ ${toSchneiderAddr(el.operands?.DST ?? 'D104')} := ${toSchneiderAddr(el.operands?.IN1 ?? 'D100')} - ${toSchneiderAddr(el.operands?.IN2 ?? '1')} ]`];
    case 'GEQ':
    case 'LEQ':
    case 'EQU':
    case 'NEQ': {
      const op = el.kind === 'GEQ' ? '>=' : el.kind === 'LEQ' ? '<=' : el.kind === 'EQU' ? '=' : '<>';
      return [`[ ${toSchneiderAddr(el.operands?.IN1 ?? 'D100')} ${op} ${toSchneiderAddr(el.operands?.IN2 ?? '0')} ]`];
    }
    default:
      return [`(* ${el.kind} ${a} *)`];
  }
}

function exportElementMitsubishi(el: LadderElement, isFirst: boolean): string[] {
  const a = toMitsubishiAddr(el.address);
  switch (el.kind) {
    case 'NO':
      return [`${isFirst ? 'LD' : 'AND'}   ${a}`];
    case 'NC':
      return [`${isFirst ? 'LDI' : 'ANI'}   ${a}`];
    case 'OUT':
      return [`OUT   ${a}`];
    case 'SET':
      return [`SET   ${a}`];
    case 'RST':
      return [`RST   ${a}`];
    case 'TON': {
      const k = Math.max(1, Math.round(Number(el.operands?.PT ?? '2000') / 100));
      return [`OUT   ${el.address ?? 'T1'} K${k}`];
    }
    case 'CTU':
      return [`OUT   ${el.address ?? 'C1'} K${el.operands?.PV ?? '5'}`];
    case 'MOV':
      return [`MOV   ${toMitsubishiAddr(el.operands?.SRC ?? 'K0')} ${toMitsubishiAddr(el.operands?.DST ?? 'D100')}`];
    case 'ADD':
      return [`ADD   ${toMitsubishiAddr(el.operands?.IN1 ?? 'D100')} ${toMitsubishiAddr(el.operands?.IN2 ?? 'K1')} ${toMitsubishiAddr(el.operands?.DST ?? 'D104')}`];
    case 'SUB':
      return [`SUB   ${toMitsubishiAddr(el.operands?.IN1 ?? 'D100')} ${toMitsubishiAddr(el.operands?.IN2 ?? 'K1')} ${toMitsubishiAddr(el.operands?.DST ?? 'D104')}`];
    case 'GEQ':
    case 'LEQ':
    case 'EQU':
    case 'NEQ': {
      const op = el.kind === 'GEQ' ? '>=' : el.kind === 'LEQ' ? '<=' : el.kind === 'EQU' ? '=' : '<>';
      return [`${isFirst ? 'LD' : 'AND'}${op}  ${toMitsubishiAddr(el.operands?.IN1 ?? 'D100')} ${toMitsubishiAddr(el.operands?.IN2 ?? 'K0')}`];
    }
    default:
      return [`; ${el.kind} ${a}`];
  }
}

export function exportLadderProgram(program: LadderProgram, format: ExportVendorFormat): string {
  const lines: string[] = [];

  if (format === 'siemens_stl') {
    lines.push(`// PLC QUEST Export — Siemens S7-1200 STL`);
    lines.push(`// Program: ${program.title}`);
    lines.push('');
    for (const net of program.networks) {
      lines.push(`NETWORK ${net.number}`);
      lines.push(`TITLE = ${net.title}`);
      net.elements.forEach((el, idx) => {
        lines.push(...exportElementSiemens(el, idx === 0));
      });
      lines.push('');
    }
  } else if (format === 'schneider_il') {
    lines.push(`(* PLC QUEST Export — Schneider EcoStruxure IL *)`);
    lines.push(`(* Program: ${program.title} *)`);
    lines.push('');
    for (const net of program.networks) {
      lines.push(`(* Network ${net.number}: ${net.title} *)`);
      net.elements.forEach((el, idx) => {
        lines.push(...exportElementSchneider(el, idx === 0));
      });
      lines.push('');
    }
  } else {
    lines.push(`; PLC QUEST Export — Mitsubishi GX Works (FX5U / iQ-F)`);
    lines.push(`; Program: ${program.title}`);
    lines.push('');
    for (const net of program.networks) {
      lines.push(`; Network ${net.number}: ${net.title}`);
      net.elements.forEach((el, idx) => {
        lines.push(...exportElementMitsubishi(el, idx === 0));
      });
      lines.push('');
    }
    lines.push('END');
  }

  return lines.join('\n').trim() + '\n';
}
