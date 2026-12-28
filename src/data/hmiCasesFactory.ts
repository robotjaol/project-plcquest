import type { Difficulty, LadderProgram, VendorId } from '../types/plc';

export type HmiSector = 'conveyor' | 'tank' | 'motor' | 'thermal' | 'press';

export interface HmiIndustrialCase {
  id: string;
  number: number;
  code: string;
  title: string;
  sector: HmiSector;
  sectorLabel: string;
  vendor: VendorId;
  difficulty: Difficulty;
  summary: string;
  setpoint: number;
  unit: string;
  program: LadderProgram;
  initialBits: Record<string, boolean>;
  initialWords: Record<string, number>;
  initialTimers?: Record<string, { PT: number }>;
  hmiControls: Array<{
    addr: string;
    label: string;
    kind: 'start' | 'stop' | 'estop' | 'sensor' | 'reset';
  }>;
  analogControl?: {
    addr: string;
    label: string;
    min: number;
    max: number;
    unit: string;
  };
  outputTags: Array<{ addr: string; label: string }>;
}

export const TOTAL_HMI_CASES = 1020;

export const HMI_SECTORS: Array<{ id: HmiSector | 'all'; label: string; color: string }> = [
  { id: 'all', label: 'Semua', color: '#100F3E' },
  { id: 'conveyor', label: 'Konveyor', color: '#1CB0F6' },
  { id: 'tank', label: 'Tangki & Pompa', color: '#0EA5E9' },
  { id: 'motor', label: 'Motor Drive', color: '#58CC02' },
  { id: 'thermal', label: 'Oven & HVAC', color: '#FF9600' },
  { id: 'press', label: 'Pres & Robotik', color: '#CE82FF' },
];

const VENDORS: VendorId[] = ['IEC', 'SIEMENS', 'ALLEN_BRADLEY', 'MITSUBISHI', 'OMRON', 'SCHNEIDER'];

const SECTOR_TITLES: Record<HmiSector, string[]> = {
  conveyor: ['Sortir Karton Jalur', 'Inspeksi Botol Line', 'Transfer Palet Area', 'Pengumpan Kemasan Unit'],
  tank: ['Pengisian Tangki Air', 'Mixing Kimia Reaktor', 'Level Silo Bahan', 'Sirkulasi Pompa Cooling'],
  motor: ['Kontrol Motor Exhaust', 'Drive Blower Induksi', 'Penggerak Auger Feed', 'Kompresor Udara Unit'],
  thermal: ['Oven Curing Zona', 'Heater Tangki Minyak', 'Chiller Ruangan Clean', 'Dryer Produksi Line'],
  press: ['Pres Hidrolik Stasiun', 'Clamp Pneumatik Jig', 'Seal Heat Packaging', 'Pintu Guard Robotik'],
};

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function difficultyForNumber(num: number): Difficulty {
  if (num <= 220) return 'Pemula';
  if (num <= 450) return 'Dasar';
  if (num <= 700) return 'Menengah';
  if (num <= 900) return 'Lanjut';
  return 'Ahli';
}

export function generateHmiCase(num: number): HmiIndustrialCase {
  const clamped = Math.max(1, Math.min(TOTAL_HMI_CASES, num));
  const rng = createRng(900007 + clamped * 5381);
  const sectors: HmiSector[] = ['conveyor', 'tank', 'motor', 'thermal', 'press'];
  const sector = sectors[(clamped - 1) % sectors.length];
  const vendor = VENDORS[(clamped - 1) % VENDORS.length];
  const diff = difficultyForNumber(clamped);
  const titles = SECTOR_TITLES[sector];
  const baseTitle = titles[Math.floor(rng() * titles.length)];
  const lineNum = ((clamped - 1) % 24) + 1;
  const code = `HMI-${String(clamped).padStart(4, '0')}`;
  const sectorLabel = HMI_SECTORS.find((s) => s.id === sector)?.label ?? sector;

  if (sector === 'tank') {
    const sp = 50 + (clamped % 9) * 5; // 50..90%
    return {
      id: `hmi-case-${clamped}`,
      number: clamped,
      code,
      title: `${baseTitle} #${lineNum}`,
      sector,
      sectorLabel,
      vendor,
      difficulty: diff,
      summary: `Pantau level tangki D100 (0–100%) lewat HMI. Pompa isi Q0.0 aktif saat Start (I0.0) menyala dan otomatis berhenti saat level ≥ ${sp}%.`,
      setpoint: sp,
      unit: '%',
      initialBits: { 'I0.0': true, 'I0.1': false },
      initialWords: { D100: Math.max(10, sp - 30) },
      program: {
        id: `prog-${code}`,
        title: `${code} ${baseTitle}`,
        vendor,
        plcFamily: vendor,
        software: 'PLC QUEST HMI 2D',
        modelNote: 'Evaluasi deterministik real-time.',
        networks: [
          {
            id: `${code}-n1`,
            number: 1,
            title: 'Pompa Pengisian Otomatis',
            elements: [
              { id: `${code}-e1`, kind: 'NO', address: 'I0.0', tag: 'AUTO' },
              { id: `${code}-e2`, kind: 'NC', address: 'I0.1', tag: 'ESTOP' },
              { id: `${code}-e3`, kind: 'LEQ', operands: { IN1: 'D100', IN2: `K${sp}` }, tag: 'LVL_OK' },
              { id: `${code}-e4`, kind: 'OUT', address: 'Q0.0', tag: 'POMPA' },
            ],
          },
          {
            id: `${code}-n2`,
            number: 2,
            title: 'Alarm Level Tinggi',
            elements: [
              { id: `${code}-e5`, kind: 'GEQ', operands: { IN1: 'D100', IN2: `K${sp}` }, tag: 'HIGH' },
              { id: `${code}-e6`, kind: 'OUT', address: 'Q0.1', tag: 'ALARM_HI' },
            ],
          },
        ],
      },
      hmiControls: [
        { addr: 'I0.0', label: 'Mode Auto', kind: 'start' },
        { addr: 'I0.1', label: 'E-Stop', kind: 'estop' },
      ],
      analogControl: { addr: 'D100', label: 'Level Tangki PV', min: 0, max: 100, unit: '%' },
      outputTags: [
        { addr: 'Q0.0', label: 'Pompa Isi' },
        { addr: 'Q0.1', label: 'Alarm High' },
      ],
    };
  }

  if (sector === 'thermal') {
    const sp = 60 + (clamped % 12) * 10; // 60..170°C
    return {
      id: `hmi-case-${clamped}`,
      number: clamped,
      code,
      title: `${baseTitle} #${lineNum}`,
      sector,
      sectorLabel,
      vendor,
      difficulty: diff,
      summary: `Heater Q0.0 memanaskan ruang hingga suhu D100 mencapai ${sp} °C. Alarm overheat Q0.1 menyala jika melebihi batas.`,
      setpoint: sp,
      unit: '°C',
      initialBits: { 'I0.0': true, 'I0.1': false },
      initialWords: { D100: sp - 25 },
      program: {
        id: `prog-${code}`,
        title: `${code} ${baseTitle}`,
        vendor,
        plcFamily: vendor,
        software: 'PLC QUEST HMI 2D',
        modelNote: 'Evaluasi deterministik real-time.',
        networks: [
          {
            id: `${code}-n1`,
            number: 1,
            title: 'Kontrol Pemanas',
            elements: [
              { id: `${code}-e1`, kind: 'NO', address: 'I0.0', tag: 'ENABLE' },
              { id: `${code}-e2`, kind: 'NC', address: 'I0.1', tag: 'ESTOP' },
              { id: `${code}-e3`, kind: 'LEQ', operands: { IN1: 'D100', IN2: `K${sp}` }, tag: 'HEAT' },
              { id: `${code}-e4`, kind: 'OUT', address: 'Q0.0', tag: 'HEATER' },
            ],
          },
          {
            id: `${code}-n2`,
            number: 2,
            title: 'Overheat Alarm',
            elements: [
              { id: `${code}-e5`, kind: 'GEQ', operands: { IN1: 'D100', IN2: `K${sp + 10}` }, tag: 'OT' },
              { id: `${code}-e6`, kind: 'OUT', address: 'Q0.1', tag: 'ALARM_OT' },
            ],
          },
        ],
      },
      hmiControls: [
        { addr: 'I0.0', label: 'Heater ON', kind: 'start' },
        { addr: 'I0.1', label: 'E-Stop', kind: 'estop' },
      ],
      analogControl: { addr: 'D100', label: 'Suhu Zona PV', min: 20, max: sp + 40, unit: '°C' },
      outputTags: [
        { addr: 'Q0.0', label: 'Heater SSR' },
        { addr: 'Q0.1', label: 'Overheat' },
      ],
    };
  }

  if (sector === 'conveyor') {
    const sp = 20 + (clamped % 6) * 10;
    return {
      id: `hmi-case-${clamped}`,
      number: clamped,
      code,
      title: `${baseTitle} #${lineNum}`,
      sector,
      sectorLabel,
      vendor,
      difficulty: diff,
      summary: `Operasikan konveyor Q0.0 lewat tombol HMI Run/Stop & sensor barang I0.2. Saat barang terdeteksi, diverter Q0.1 aktif.`,
      setpoint: sp,
      unit: 'box/m',
      initialBits: { 'I0.0': true, 'I0.1': false, 'I0.2': false },
      initialWords: { D100: sp },
      program: {
        id: `prog-${code}`,
        title: `${code} ${baseTitle}`,
        vendor,
        plcFamily: vendor,
        software: 'PLC QUEST HMI 2D',
        modelNote: 'Evaluasi deterministik real-time.',
        networks: [
          {
            id: `${code}-n1`,
            number: 1,
            title: 'Motor Konveyor',
            elements: [
              { id: `${code}-e1`, kind: 'NO', address: 'I0.0', tag: 'RUN' },
              { id: `${code}-e2`, kind: 'NC', address: 'I0.1', tag: 'STOP' },
              { id: `${code}-e3`, kind: 'OUT', address: 'Q0.0', tag: 'CONV' },
            ],
          },
          {
            id: `${code}-n2`,
            number: 2,
            title: 'Diverter Sortir',
            elements: [
              { id: `${code}-e4`, kind: 'NO', address: 'Q0.0', tag: 'CONV_ON' },
              { id: `${code}-e5`, kind: 'NO', address: 'I0.2', tag: 'SENS_BOX' },
              { id: `${code}-e6`, kind: 'OUT', address: 'Q0.1', tag: 'DIVERTER' },
            ],
          },
        ],
      },
      hmiControls: [
        { addr: 'I0.0', label: 'Run Konveyor', kind: 'start' },
        { addr: 'I0.1', label: 'Stop / E-Stop', kind: 'estop' },
        { addr: 'I0.2', label: 'Sensor Box', kind: 'sensor' },
      ],
      analogControl: { addr: 'D100', label: 'Kecepatan Line', min: 0, max: 100, unit: 'Hz' },
      outputTags: [
        { addr: 'Q0.0', label: 'Konveyor' },
        { addr: 'Q0.1', label: 'Diverter' },
      ],
    };
  }

  if (sector === 'press') {
    const sp = 40 + (clamped % 8) * 10;
    return {
      id: `hmi-case-${clamped}`,
      number: clamped,
      code,
      title: `${baseTitle} #${lineNum}`,
      sector,
      sectorLabel,
      vendor,
      difficulty: diff,
      summary: `Sistem pres dua tangan: Q0.0 turun hanya jika tombol Kiri (I0.0) DAN Kanan (I0.2) aktif serta light curtain aman (I0.1=0).`,
      setpoint: sp,
      unit: 'bar',
      initialBits: { 'I0.0': false, 'I0.1': false, 'I0.2': false },
      initialWords: { D100: sp },
      program: {
        id: `prog-${code}`,
        title: `${code} ${baseTitle}`,
        vendor,
        plcFamily: vendor,
        software: 'PLC QUEST HMI 2D',
        modelNote: 'Evaluasi deterministik real-time.',
        networks: [
          {
            id: `${code}-n1`,
            number: 1,
            title: 'Two-Hand Safety Press',
            elements: [
              { id: `${code}-e1`, kind: 'NO', address: 'I0.0', tag: 'PB_KIRI' },
              { id: `${code}-e2`, kind: 'NO', address: 'I0.2', tag: 'PB_KANAN' },
              { id: `${code}-e3`, kind: 'NC', address: 'I0.1', tag: 'CURTAIN' },
              { id: `${code}-e4`, kind: 'OUT', address: 'Q0.0', tag: 'PRESS_RAM' },
            ],
          },
          {
            id: `${code}-n2`,
            number: 2,
            title: 'Alarm Curtain',
            elements: [
              { id: `${code}-e5`, kind: 'NO', address: 'I0.1', tag: 'CURTAIN' },
              { id: `${code}-e6`, kind: 'OUT', address: 'Q0.1', tag: 'ALARM' },
            ],
          },
        ],
      },
      hmiControls: [
        { addr: 'I0.0', label: 'Tombol Kiri', kind: 'start' },
        { addr: 'I0.2', label: 'Tombol Kanan', kind: 'start' },
        { addr: 'I0.1', label: 'Light Curtain', kind: 'estop' },
      ],
      analogControl: { addr: 'D100', label: 'Tekanan Hidrolik', min: 0, max: 150, unit: 'bar' },
      outputTags: [
        { addr: 'Q0.0', label: 'Silinder Pres' },
        { addr: 'Q0.1', label: 'Alarm Curtain' },
      ],
    };
  }

  // motor sector
  const sp = 30 + (clamped % 6) * 5;
  return {
    id: `hmi-case-${clamped}`,
    number: clamped,
    code,
    title: `${baseTitle} #${lineNum}`,
    sector,
    sectorLabel,
    vendor,
    difficulty: diff,
    summary: `Kendali motor dengan proteksi interlock: Q0.0 menyala dari tombol Run (I0.0) selama Stop/TOR (I0.1) aman. Lampu hijau & merah ikut otomatis.`,
    setpoint: sp,
    unit: 'Hz',
    initialBits: { 'I0.0': true, 'I0.1': false },
    initialWords: { D100: sp },
    program: {
      id: `prog-${code}`,
      title: `${code} ${baseTitle}`,
      vendor,
      plcFamily: vendor,
      software: 'PLC QUEST HMI 2D',
      modelNote: 'Evaluasi deterministik real-time.',
      networks: [
        {
          id: `${code}-n1`,
          number: 1,
          title: 'Motor Drive Utama',
          elements: [
            { id: `${code}-e1`, kind: 'NO', address: 'I0.0', tag: 'RUN' },
            { id: `${code}-e2`, kind: 'NC', address: 'I0.1', tag: 'TOR_STOP' },
            { id: `${code}-e3`, kind: 'OUT', address: 'Q0.0', tag: 'MOTOR' },
          ],
        },
        {
          id: `${code}-n2`,
          number: 2,
          title: 'Alarm Trip',
          elements: [
            { id: `${code}-e4`, kind: 'NO', address: 'I0.1', tag: 'TOR_STOP' },
            { id: `${code}-e5`, kind: 'OUT', address: 'Q0.1', tag: 'ALARM_TRIP' },
          ],
        },
      ],
    },
    hmiControls: [
      { addr: 'I0.0', label: 'Run Motor', kind: 'start' },
      { addr: 'I0.1', label: 'TOR / E-Stop', kind: 'estop' },
    ],
    analogControl: { addr: 'D100', label: 'Frekuensi VFD', min: 0, max: 60, unit: 'Hz' },
    outputTags: [
      { addr: 'Q0.0', label: 'Kontaktor KM' },
      { addr: 'Q0.1', label: 'Trip Alarm' },
    ],
  };
}

export function getHmiCasesPage(sector: HmiSector | 'all', page: number, pageSize = 12): {
  items: HmiIndustrialCase[];
  total: number;
  totalPages: number;
} {
  const allNumbers: number[] = [];
  const sectors: HmiSector[] = ['conveyor', 'tank', 'motor', 'thermal', 'press'];
  for (let n = 1; n <= TOTAL_HMI_CASES; n++) {
    const s = sectors[(n - 1) % sectors.length];
    if (sector === 'all' || s === sector) allNumbers.push(n);
  }
  const totalPages = Math.max(1, Math.ceil(allNumbers.length / pageSize));
  const safePage = Math.max(1, Math.min(totalPages, page));
  const slice = allNumbers.slice((safePage - 1) * pageSize, safePage * pageSize);
  return {
    items: slice.map(generateHmiCase),
    total: allNumbers.length,
    totalPages,
  };
}
