import type {
  CounterState,
  ElementEvalResult,
  LadderElement,
  LadderNetwork,
  LadderProgram,
  NetworkEvalResult,
  PlcMemoryState,
  ScanResult,
  TimerState,
} from '../types/plc';

export const DEFAULT_SCAN_DT_MS = 100;

export function createEmptyState(overrides?: {
  bits?: Record<string, boolean>;
  words?: Record<string, number>;
  timers?: Record<string, { PT: number; ET?: number; Q?: boolean }>;
  counters?: Record<string, { PV: number; CV?: number; Q?: boolean }>;
  firstScan?: boolean;
}): PlcMemoryState {
  const timers: Record<string, TimerState> = {};
  if (overrides?.timers) {
    for (const [k, v] of Object.entries(overrides.timers)) {
      timers[k] = {
        IN: false,
        PT: v.PT,
        ET: v.ET ?? 0,
        Q: v.Q ?? false,
        running: false,
        lastIn: false,
      };
    }
  }
  const counters: Record<string, CounterState> = {};
  if (overrides?.counters) {
    for (const [k, v] of Object.entries(overrides.counters)) {
      const cv = v.CV ?? 0;
      const pv = v.PV;
      counters[k] = {
        CU: false,
        CD: false,
        R: false,
        LD: false,
        PV: pv,
        CV: cv,
        Q: v.Q ?? cv >= pv,
        QU: cv >= pv,
        QD: cv <= 0,
        lastCu: false,
        lastCd: false,
      };
    }
  }

  return {
    bits: { ...(overrides?.bits ?? {}) },
    words: { ...(overrides?.words ?? {}) },
    timers,
    counters,
    edgePrev: {},
    flags: {
      divByZero: false,
      overflow: false,
      firstScan: overrides?.firstScan ?? true,
      faultMessage: null,
    },
    scanCount: 0,
    simTimeMs: 0,
  };
}

export function cloneState(state: PlcMemoryState): PlcMemoryState {
  const timers: Record<string, TimerState> = {};
  for (const [k, v] of Object.entries(state.timers)) {
    timers[k] = { ...v };
  }
  const counters: Record<string, CounterState> = {};
  for (const [k, v] of Object.entries(state.counters)) {
    counters[k] = { ...v };
  }
  return {
    bits: { ...state.bits },
    words: { ...state.words },
    timers,
    counters,
    edgePrev: { ...state.edgePrev },
    flags: { ...state.flags },
    scanCount: state.scanCount,
    simTimeMs: state.simTimeMs,
  };
}

/**
 * Parses numeric literals (K100, #100, 16#0F, 2#1010, T#3S, T#500MS, 3000) or resolves a memory word.
 */
export function parseNumberOperand(raw: string | undefined, state: PlcMemoryState): number {
  if (!raw) return 0;
  const trimmed = raw.trim();
  if (!trimmed) return 0;

  // Mitsubishi decimal constant: K100, K-5
  if (/^K-?\d+(\.\d+)?$/i.test(trimmed)) {
    return Number(trimmed.slice(1));
  }
  // Hex constant: H0F, 16#0F, 0x0F
  if (/^H[0-9A-F]+$/i.test(trimmed)) {
    return parseInt(trimmed.slice(1), 16);
  }
  if (/^16#[0-9A-F]+$/i.test(trimmed)) {
    return parseInt(trimmed.slice(3), 16);
  }
  if (/^0x[0-9A-F]+$/i.test(trimmed)) {
    return parseInt(trimmed.slice(2), 16);
  }
  // Binary constant: 2#1010
  if (/^2#[01]+$/i.test(trimmed)) {
    return parseInt(trimmed.slice(2), 2);
  }
  // IEC time constant: T#3S, T#500MS, T#1M
  const timeMatch = trimmed.match(/^T#(\d+(?:\.\d+)?)(MS|S|M)$/i);
  if (timeMatch) {
    const val = Number(timeMatch[1]);
    const unit = timeMatch[2].toUpperCase();
    if (unit === 'MS') return val;
    if (unit === 'S') return val * 1000;
    if (unit === 'M') return val * 60000;
  }
  // Omron/Schneider constant: #100
  if (/^#-?\d+(\.\d+)?$/.test(trimmed)) {
    return Number(trimmed.slice(1));
  }
  // Plain number
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return Number(trimmed);
  }
  // Bit-style reference to timer/counter value e.g., C0.CV, T1.ET
  const dotMatch = trimmed.match(/^([A-Za-z0-9_]+)\.(ET|CV|PV|PT)$/);
  if (dotMatch) {
    const [, inst, field] = dotMatch;
    if (field === 'ET') return state.timers[inst]?.ET ?? 0;
    if (field === 'PT') return state.timers[inst]?.PT ?? 0;
    if (field === 'CV') return state.counters[inst]?.CV ?? 0;
    if (field === 'PV') return state.counters[inst]?.PV ?? 0;
  }
  // Word / register address
  return state.words[trimmed] ?? 0;
}

export function resolveBit(address: string | undefined, state: PlcMemoryState): boolean {
  if (!address) return false;
  const trimmed = address.trim();
  if (trimmed === 'ALWAYS_ON' || trimmed === 'SM400' || trimmed === 'TRUE' || trimmed === '1') {
    return true;
  }
  if (trimmed === 'ALWAYS_OFF' || trimmed === 'FALSE' || trimmed === '0') {
    return false;
  }
  if (trimmed === 'FIRST_SCAN' || trimmed === 'SM0.1' || trimmed === 'S:FS' || trimmed === 'M8002') {
    return state.flags.firstScan;
  }
  // Timer done bit e.g., T1.Q, T1.DN, T1
  const tMatch = trimmed.match(/^([A-Za-z0-9_]+)\.(Q|DN)$/);
  if (tMatch) {
    const name = tMatch[1];
    if (name in state.timers) return state.timers[name].Q;
    if (name in state.counters) return state.counters[name].Q;
  }
  const cQuMatch = trimmed.match(/^([A-Za-z0-9_]+)\.QU$/);
  if (cQuMatch && cQuMatch[1] in state.counters) {
    return state.counters[cQuMatch[1]].QU;
  }
  const cQdMatch = trimmed.match(/^([A-Za-z0-9_]+)\.QD$/);
  if (cQdMatch && cQdMatch[1] in state.counters) {
    return state.counters[cQdMatch[1]].QD;
  }
  const tInMatch = trimmed.match(/^([A-Za-z0-9_]+)\.(EN|IN|TT)$/);
  if (tInMatch && tInMatch[1] in state.timers) {
    const t = state.timers[tInMatch[1]];
    if (tInMatch[2] === 'TT') return t.running && !t.Q;
    return t.IN;
  }
  if (trimmed in state.bits) {
    return Boolean(state.bits[trimmed]);
  }
  if (trimmed in state.timers) {
    return state.timers[trimmed].Q;
  }
  if (trimmed in state.counters) {
    return state.counters[trimmed].Q;
  }
  return false;
}

function getOrInitTimer(name: string, ptMs: number, state: PlcMemoryState): TimerState {
  if (!state.timers[name]) {
    state.timers[name] = {
      IN: false,
      PT: ptMs,
      ET: 0,
      Q: false,
      running: false,
      lastIn: false,
    };
  } else {
    state.timers[name].PT = ptMs;
  }
  return state.timers[name];
}

function getOrInitCounter(name: string, pv: number, state: PlcMemoryState): CounterState {
  if (!state.counters[name]) {
    state.counters[name] = {
      CU: false,
      CD: false,
      R: false,
      LD: false,
      PV: pv,
      CV: 0,
      Q: false,
      QU: false,
      QD: true,
      lastCu: false,
      lastCd: false,
    };
  } else {
    state.counters[name].PV = pv;
  }
  return state.counters[name];
}

function clampInt16(val: number, state: PlcMemoryState): number {
  if (!Number.isFinite(val)) {
    state.flags.overflow = true;
    return 0;
  }
  if (val > 2147483647 || val < -2147483648) {
    state.flags.overflow = true;
    return val > 0 ? 2147483647 : -2147483648;
  }
  return Math.round(val * 1000) / 1000;
}

export function evaluateElement(
  el: LadderElement,
  powerIn: boolean,
  state: PlcMemoryState,
  dtMs: number,
  elementResults: Record<string, ElementEvalResult>
): boolean {
  // Handle parallel OR branches
  if (el.branches && el.branches.length > 0) {
    let anyBranchOut = false;
    for (const branch of el.branches) {
      let branchPower = powerIn;
      for (const child of branch) {
        branchPower = evaluateElement(child, branchPower, state, dtMs, elementResults);
      }
      if (branchPower) anyBranchOut = true;
    }
    elementResults[el.id] = {
      id: el.id,
      powerIn,
      powerOut: anyBranchOut,
      executed: powerIn,
    };
    return anyBranchOut;
  }

  let powerOut = false;
  let executed = false;
  let summary: string | undefined;
  let beforeValue: string | undefined;
  let afterValue: string | undefined;

  const ops = el.operands ?? {};

  switch (el.kind) {
    case 'NO': {
      const bit = resolveBit(el.address, state);
      powerOut = powerIn && bit;
      executed = powerIn;
      summary = `${el.address ?? ''} = ${bit ? '1' : '0'}`;
      break;
    }
    case 'NC': {
      const bit = resolveBit(el.address, state);
      powerOut = powerIn && !bit;
      executed = powerIn;
      summary = `!${el.address ?? ''} = ${!bit ? '1' : '0'}`;
      break;
    }
    case 'P_EDGE': {
      const key = `${el.id}:${el.address ?? ''}`;
      const bit = resolveBit(el.address, state);
      const prev = state.edgePrev[key] ?? false;
      const rising = bit && !prev;
      state.edgePrev[key] = bit;
      powerOut = powerIn && rising;
      executed = powerIn;
      summary = rising ? '↑ Pulse' : '0';
      break;
    }
    case 'N_EDGE': {
      const key = `${el.id}:${el.address ?? ''}`;
      const bit = resolveBit(el.address, state);
      const prev = state.edgePrev[key] ?? false;
      const falling = !bit && prev;
      state.edgePrev[key] = bit;
      powerOut = powerIn && falling;
      executed = powerIn;
      summary = falling ? '↓ Pulse' : '0';
      break;
    }
    case 'OUT': {
      const addr = el.address ?? '';
      const prev = Boolean(state.bits[addr]);
      if (addr) state.bits[addr] = powerIn;
      powerOut = powerIn;
      executed = true;
      beforeValue = prev ? '1' : '0';
      afterValue = powerIn ? '1' : '0';
      summary = powerIn ? 'ON (1)' : 'OFF (0)';
      break;
    }
    case 'SET': {
      const addr = el.address ?? '';
      const prev = Boolean(state.bits[addr]);
      if (powerIn && addr) state.bits[addr] = true;
      powerOut = powerIn;
      executed = powerIn;
      beforeValue = prev ? '1' : '0';
      afterValue = state.bits[addr] ? '1' : '0';
      summary = powerIn ? 'LATCHED (1)' : 'HOLD';
      break;
    }
    case 'RST': {
      const addr = el.address ?? '';
      if (powerIn && addr) {
        if (addr in state.timers) {
          state.timers[addr].ET = 0;
          state.timers[addr].Q = false;
          state.timers[addr].running = false;
          summary = 'TMR RESET';
        } else if (addr in state.counters) {
          state.counters[addr].CV = 0;
          state.counters[addr].Q = false;
          state.counters[addr].QU = false;
          state.counters[addr].QD = true;
          summary = 'CNT RESET';
        } else {
          const prev = Boolean(state.bits[addr]);
          state.bits[addr] = false;
          beforeValue = prev ? '1' : '0';
          afterValue = '0';
          summary = 'RESET (0)';
        }
      }
      powerOut = powerIn;
      executed = powerIn;
      break;
    }
    case 'TON': {
      const name = el.instanceName ?? el.address ?? 'T0';
      const pt = parseNumberOperand(ops.PT ?? '1000', state);
      const t = getOrInitTimer(name, pt, state);
      t.IN = powerIn;
      if (powerIn) {
        if (t.ET < t.PT) {
          t.ET = Math.min(t.PT, t.ET + dtMs);
        }
        t.Q = t.ET >= t.PT;
        t.running = !t.Q;
      } else {
        t.ET = 0;
        t.Q = false;
        t.running = false;
      }
      t.lastIn = powerIn;
      if (ops.Q) state.bits[ops.Q] = t.Q;
      powerOut = t.Q;
      executed = true;
      summary = `ET:${t.ET}ms / PT:${t.PT}ms Q:${t.Q ? 1 : 0}`;
      break;
    }
    case 'TOF': {
      const name = el.instanceName ?? el.address ?? 'T0';
      const pt = parseNumberOperand(ops.PT ?? '1000', state);
      const t = getOrInitTimer(name, pt, state);
      t.IN = powerIn;
      if (powerIn) {
        t.Q = true;
        t.ET = 0;
        t.running = false;
      } else {
        if (t.Q || t.lastIn) {
          t.ET = Math.min(t.PT, t.ET + dtMs);
          if (t.ET >= t.PT) {
            t.Q = false;
            t.running = false;
          } else {
            t.Q = true;
            t.running = true;
          }
        }
      }
      t.lastIn = powerIn;
      if (ops.Q) state.bits[ops.Q] = t.Q;
      powerOut = t.Q;
      executed = true;
      summary = `ET:${t.ET}ms / PT:${t.PT}ms Q:${t.Q ? 1 : 0}`;
      break;
    }
    case 'TP': {
      const name = el.instanceName ?? el.address ?? 'T0';
      const pt = parseNumberOperand(ops.PT ?? '1000', state);
      const t = getOrInitTimer(name, pt, state);
      const rising = powerIn && !t.lastIn;
      if (rising && !t.running) {
        t.running = true;
        t.ET = 0;
        t.Q = true;
      }
      if (t.running) {
        t.ET = Math.min(t.PT, t.ET + dtMs);
        if (t.ET >= t.PT) {
          t.running = false;
          t.Q = false;
          if (!powerIn) t.ET = 0;
        } else {
          t.Q = true;
        }
      } else if (!powerIn) {
        t.ET = 0;
      }
      t.IN = powerIn;
      t.lastIn = powerIn;
      if (ops.Q) state.bits[ops.Q] = t.Q;
      powerOut = t.Q;
      executed = true;
      summary = `PULSE ET:${t.ET}ms Q:${t.Q ? 1 : 0}`;
      break;
    }
    case 'RTO': {
      const name = el.instanceName ?? el.address ?? 'T0';
      const pt = parseNumberOperand(ops.PT ?? '1000', state);
      const t = getOrInitTimer(name, pt, state);
      const resetBit = ops.R ? resolveBit(ops.R, state) : false;
      t.IN = powerIn;
      if (resetBit) {
        t.ET = 0;
        t.Q = false;
        t.running = false;
      } else if (powerIn) {
        t.ET = Math.min(t.PT, t.ET + dtMs);
        t.Q = t.ET >= t.PT;
        t.running = !t.Q;
      } else {
        t.running = false;
        // Retentive: ET & Q remain preserved!
      }
      t.lastIn = powerIn;
      if (ops.Q) state.bits[ops.Q] = t.Q;
      powerOut = t.Q;
      executed = true;
      summary = `RET ET:${t.ET}ms / PT:${t.PT}ms Q:${t.Q ? 1 : 0}`;
      break;
    }
    case 'CTU': {
      const name = el.instanceName ?? el.address ?? 'C0';
      const pv = parseNumberOperand(ops.PV ?? '5', state);
      const c = getOrInitCounter(name, pv, state);
      const resetBit = ops.R ? resolveBit(ops.R, state) : false;
      const rising = powerIn && !c.lastCu;
      if (resetBit) {
        c.CV = 0;
      } else if (rising) {
        c.CV += 1;
      }
      c.CU = powerIn;
      c.R = resetBit;
      c.lastCu = powerIn;
      c.QU = c.CV >= c.PV;
      c.Q = c.QU;
      if (ops.Q) state.bits[ops.Q] = c.Q;
      powerOut = c.Q;
      executed = true;
      summary = `CV:${c.CV} / PV:${c.PV} Q:${c.Q ? 1 : 0}`;
      break;
    }
    case 'CTD': {
      const name = el.instanceName ?? el.address ?? 'C0';
      const pv = parseNumberOperand(ops.PV ?? '5', state);
      const c = getOrInitCounter(name, pv, state);
      const loadBit = ops.LD ? resolveBit(ops.LD, state) : false;
      const rising = powerIn && !c.lastCd;
      if (loadBit) {
        c.CV = c.PV;
      } else if (rising && c.CV > 0) {
        c.CV -= 1;
      }
      c.CD = powerIn;
      c.LD = loadBit;
      c.lastCd = powerIn;
      c.QD = c.CV <= 0;
      c.Q = c.QD;
      if (ops.Q) state.bits[ops.Q] = c.Q;
      powerOut = c.Q;
      executed = true;
      summary = `CV:${c.CV} / PV:${c.PV} Q:${c.Q ? 1 : 0}`;
      break;
    }
    case 'CTUD': {
      const name = el.instanceName ?? el.address ?? 'C0';
      const pv = parseNumberOperand(ops.PV ?? '5', state);
      const c = getOrInitCounter(name, pv, state);
      const cdBit = ops.CD ? resolveBit(ops.CD, state) : false;
      const resetBit = ops.R ? resolveBit(ops.R, state) : false;
      const loadBit = ops.LD ? resolveBit(ops.LD, state) : false;
      if (resetBit) c.CV = 0;
      else if (loadBit) c.CV = c.PV;
      else {
        if (powerIn && !c.lastCu) c.CV += 1;
        if (cdBit && !c.lastCd) c.CV -= 1;
      }
      c.lastCu = powerIn;
      c.lastCd = cdBit;
      c.QU = c.CV >= c.PV;
      c.QD = c.CV <= 0;
      c.Q = c.QU;
      if (ops.QU) state.bits[ops.QU] = c.QU;
      if (ops.QD) state.bits[ops.QD] = c.QD;
      powerOut = c.QU;
      executed = true;
      summary = `CV:${c.CV}/${c.PV} QU:${c.QU ? 1 : 0} QD:${c.QD ? 1 : 0}`;
      break;
    }
    case 'MOV': {
      const srcVal = parseNumberOperand(ops.SRC ?? ops.IN, state);
      const dst = ops.DST ?? ops.OUT ?? '';
      const prev = dst ? (state.words[dst] ?? 0) : 0;
      beforeValue = String(prev);
      if (powerIn && dst) {
        state.words[dst] = srcVal;
        afterValue = String(srcVal);
      } else {
        afterValue = String(prev);
      }
      powerOut = powerIn;
      executed = powerIn;
      summary = powerIn ? `${srcVal} → ${dst}` : `HOLD (${prev})`;
      break;
    }
    case 'ADD':
    case 'SUB':
    case 'MUL':
    case 'DIV':
    case 'MOD': {
      const a = parseNumberOperand(ops.IN1 ?? ops.SRC1, state);
      const b = parseNumberOperand(ops.IN2 ?? ops.SRC2, state);
      const dst = ops.OUT ?? ops.DST ?? '';
      const prev = dst ? (state.words[dst] ?? 0) : 0;
      beforeValue = String(prev);
      let ok = powerIn;
      if (powerIn && dst) {
        let res = 0;
        if (el.kind === 'ADD') res = a + b;
        else if (el.kind === 'SUB') res = a - b;
        else if (el.kind === 'MUL') res = a * b;
        else if (el.kind === 'DIV') {
          if (b === 0) {
            state.flags.divByZero = true;
            state.flags.faultMessage = `Division by zero pada ${el.id}`;
            ok = false;
            res = prev;
          } else {
            res = a / b;
          }
        } else if (el.kind === 'MOD') {
          if (b === 0) {
            state.flags.divByZero = true;
            ok = false;
            res = prev;
          } else {
            res = a % b;
          }
        }
        if (ok) {
          const finalVal = clampInt16(res, state);
          state.words[dst] = finalVal;
          afterValue = String(finalVal);
          summary = `${finalVal} → ${dst}`;
        } else {
          afterValue = String(prev);
          summary = 'ERR: DIV/0';
        }
      } else {
        afterValue = String(prev);
        summary = `HOLD (${prev})`;
      }
      powerOut = ok;
      executed = powerIn;
      break;
    }
    case 'INC':
    case 'DEC': {
      const dst = ops.DST ?? ops.OUT ?? ops.IN ?? '';
      const prev = dst ? (state.words[dst] ?? 0) : 0;
      beforeValue = String(prev);
      if (powerIn && dst) {
        const next = el.kind === 'INC' ? prev + 1 : prev - 1;
        state.words[dst] = next;
        afterValue = String(next);
        summary = `${prev} → ${next}`;
      } else {
        afterValue = String(prev);
        summary = `HOLD (${prev})`;
      }
      powerOut = powerIn;
      executed = powerIn;
      break;
    }
    case 'CMP':
    case 'EQU':
    case 'NEQ':
    case 'GEQ':
    case 'GRT':
    case 'LEQ':
    case 'LES': {
      const a = parseNumberOperand(ops.IN1 ?? ops.SRC1 ?? ops.S1, state);
      const b = parseNumberOperand(ops.IN2 ?? ops.SRC2 ?? ops.S2, state);
      let cond = false;
      if (el.kind === 'EQU') cond = a === b;
      else if (el.kind === 'NEQ') cond = a !== b;
      else if (el.kind === 'GEQ') cond = a >= b;
      else if (el.kind === 'GRT') cond = a > b;
      else if (el.kind === 'LEQ') cond = a <= b;
      else if (el.kind === 'LES') cond = a < b;
      else {
        // Generic CMP uses ops.OP or writes Mitsubishi-style comparison bit
        const op = ops.OP ?? '==';
        if (op === '==') cond = a === b;
        else if (op === '!=') cond = a !== b;
        else if (op === '>') cond = a > b;
        else if (op === '>=') cond = a >= b;
        else if (op === '<') cond = a < b;
        else if (op === '<=') cond = a <= b;
        if (ops.OUT && powerIn) {
          state.bits[ops.OUT] = a > b;
          state.bits[`${ops.OUT}+1`] = a === b;
          state.bits[`${ops.OUT}+2`] = a < b;
        }
      }
      powerOut = powerIn && cond;
      executed = powerIn;
      summary = `${a} vs ${b} → ${cond ? 'TRUE' : 'FALSE'}`;
      break;
    }
    case 'LIM': {
      const low = parseNumberOperand(ops.LOW ?? ops.MIN, state);
      const test = parseNumberOperand(ops.TEST ?? ops.IN, state);
      const high = parseNumberOperand(ops.HIGH ?? ops.MAX, state);
      const cond = low <= high ? test >= low && test <= high : test >= low || test <= high;
      powerOut = powerIn && cond;
      executed = powerIn;
      summary = `${test} in [${low},${high}] → ${cond ? 'TRUE' : 'FALSE'}`;
      break;
    }
    case 'AND_W':
    case 'OR_W':
    case 'XOR_W': {
      const a = Math.trunc(parseNumberOperand(ops.IN1, state));
      const b = Math.trunc(parseNumberOperand(ops.IN2, state));
      const dst = ops.OUT ?? '';
      const prev = dst ? (state.words[dst] ?? 0) : 0;
      beforeValue = String(prev);
      if (powerIn && dst) {
        const res = el.kind === 'AND_W' ? a & b : el.kind === 'OR_W' ? a | b : a ^ b;
        state.words[dst] = res;
        afterValue = String(res);
        summary = `${res} → ${dst}`;
      } else {
        afterValue = String(prev);
      }
      powerOut = powerIn;
      executed = powerIn;
      break;
    }
    case 'NOT_W': {
      const a = Math.trunc(parseNumberOperand(ops.IN, state));
      const dst = ops.OUT ?? '';
      if (powerIn && dst) {
        state.words[dst] = ~a & 0xffff;
      }
      powerOut = powerIn;
      executed = powerIn;
      break;
    }
    case 'SHL':
    case 'SHR': {
      const a = Math.trunc(parseNumberOperand(ops.IN, state));
      const n = Math.trunc(parseNumberOperand(ops.N ?? '1', state));
      const dst = ops.OUT ?? '';
      if (powerIn && dst) {
        const res = el.kind === 'SHL' ? (a << n) & 0xffff : a >>> n;
        state.words[dst] = res;
        summary = `${res} → ${dst}`;
      }
      powerOut = powerIn;
      executed = powerIn;
      break;
    }
    case 'NORM_X': {
      const min = parseNumberOperand(ops.MIN ?? '0', state);
      const max = parseNumberOperand(ops.MAX ?? '27648', state);
      const val = parseNumberOperand(ops.VALUE ?? ops.IN, state);
      const dst = ops.OUT ?? '';
      if (powerIn && dst && max !== min) {
        const norm = Math.round(((val - min) / (max - min)) * 10000) / 10000;
        state.words[dst] = norm;
        summary = `${norm} → ${dst}`;
      }
      powerOut = powerIn;
      executed = powerIn;
      break;
    }
    case 'SCALE_X': {
      const min = parseNumberOperand(ops.MIN ?? '0', state);
      const max = parseNumberOperand(ops.MAX ?? '100', state);
      const val = parseNumberOperand(ops.VALUE ?? ops.IN, state);
      const dst = ops.OUT ?? '';
      if (powerIn && dst) {
        const scaled = Math.round((min + val * (max - min)) * 100) / 100;
        state.words[dst] = scaled;
        summary = `${scaled} → ${dst}`;
      }
      powerOut = powerIn;
      executed = powerIn;
      break;
    }
    case 'SCALE': {
      const inRaw = parseNumberOperand(ops.IN, state);
      const inMin = parseNumberOperand(ops.IN_MIN ?? '0', state);
      const inMax = parseNumberOperand(ops.IN_MAX ?? '27648', state);
      const outMin = parseNumberOperand(ops.OUT_MIN ?? '0', state);
      const outMax = parseNumberOperand(ops.OUT_MAX ?? '100', state);
      const dst = ops.OUT ?? '';
      const prev = dst ? (state.words[dst] ?? 0) : 0;
      beforeValue = String(prev);
      if (powerIn && dst && inMax !== inMin) {
        const scaled =
          Math.round((outMin + ((inRaw - inMin) / (inMax - inMin)) * (outMax - outMin)) * 100) / 100;
        state.words[dst] = scaled;
        afterValue = String(scaled);
        summary = `${scaled} → ${dst}`;
      } else {
        afterValue = String(prev);
      }
      powerOut = powerIn;
      executed = powerIn;
      break;
    }
    case 'PID': {
      const sp = parseNumberOperand(ops.SP, state);
      const pv = parseNumberOperand(ops.PV, state);
      const kp = parseNumberOperand(ops.KP ?? '2.0', state);
      const ki = parseNumberOperand(ops.KI ?? '0.1', state);
      const deadband = parseNumberOperand(ops.DB ?? '0.5', state);
      const outAddr = ops.OUT ?? 'AQW0';
      if (powerIn) {
        const err = sp - pv;
        const effectiveErr = Math.abs(err) <= deadband ? 0 : err;
        const prevInt = state.words[`${el.id}_INT`] ?? 0;
        const nextInt = Math.max(-50, Math.min(50, prevInt + effectiveErr * ki * (dtMs / 1000)));
        state.words[`${el.id}_INT`] = Math.round(nextInt * 100) / 100;
        const mv = Math.max(0, Math.min(100, Math.round((kp * effectiveErr + nextInt) * 10) / 10));
        state.words[outAddr] = mv;
        summary = `ERR:${Math.round(err * 10) / 10} MV:${mv}%`;
      }
      powerOut = powerIn;
      executed = powerIn;
      break;
    }
    default: {
      powerOut = powerIn;
      executed = powerIn;
    }
  }

  elementResults[el.id] = {
    id: el.id,
    powerIn,
    powerOut,
    executed,
    summary,
    beforeValue,
    afterValue,
  };

  return powerOut;
}

export function executeNetwork(
  network: LadderNetwork,
  state: PlcMemoryState,
  dtMs: number,
  elementResults: Record<string, ElementEvalResult>
): NetworkEvalResult {
  let power = true; // Left power rail is always energized
  for (const el of network.elements) {
    power = evaluateElement(el, power, state, dtMs, elementResults);
  }
  if (network.parallelOutputs && network.parallelOutputs.length > 0) {
    for (const outEl of network.parallelOutputs) {
      evaluateElement(outEl, power, state, dtMs, elementResults);
    }
  }
  return {
    networkId: network.id,
    energized: true,
    outputEnergized: power,
    elements: elementResults,
  };
}

/**
 * Executes ONE deterministic PLC scan cycle:
 * 1. Input image sampling (caller sets state.bits['I...'] / state.words['IW...'])
 * 2. Sequential network execution (Network 1 -> N)
 * 3. Output image state committed directly in nextState
 * 4. Advance scanCount, simTimeMs, clear firstScan flag
 */
export function runScanCycle(
  program: LadderProgram,
  currentState: PlcMemoryState,
  dtMs: number = DEFAULT_SCAN_DT_MS
): ScanResult {
  const nextState = cloneState(currentState);
  nextState.flags.divByZero = false;
  nextState.flags.overflow = false;
  nextState.flags.faultMessage = null;

  const elementResults: Record<string, ElementEvalResult> = {};
  const networkResults: NetworkEvalResult[] = [];

  for (const net of program.networks) {
    networkResults.push(executeNetwork(net, nextState, dtMs, elementResults));
  }

  nextState.scanCount += 1;
  nextState.simTimeMs += dtMs;
  nextState.flags.firstScan = false;

  return {
    nextState,
    networkResults,
    elementResults,
  };
}
