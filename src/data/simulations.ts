import type { SimulationScenario } from '../types/plc';

export const SIMULATION_SCENARIOS: SimulationScenario[] = [
  {
    id: 'sim-start-stop',
    title: 'Motor Start-Stop dengan Self-Holding (Seal-In)',
    category: 'Dasar',
    difficulty: 'Pemula',
    vendor: 'IEC',
    description:
      'Rangkaian paling fundamental di industri: menekan tombol START (sesaat) menyalakan motor dan menguncinya melalui kontak bantu Q0.0. Tombol STOP atau E-Stop melepas penguncian.',
    learningGoal: 'Memahami prinsip self-holding (seal-in) dan prioritas pemutusan pada rangkaian kontrol motor.',
    processType: 'motor_dol',
    program: {
      id: 'prog-sim-dol',
      title: 'DOL Motor Start-Stop (Seal-In)',
      vendor: 'IEC',
      plcFamily: 'IEC 61131-3 Generik',
      software: 'PLC QUEST SimEngine',
      modelNote: 'Model edukasi IEC 61131-3. Pada instalasi nyata, E-Stop WAJIB memutus daya secara hardwired di luar logika software.',
      networks: [
        {
          id: 'n1',
          number: 1,
          title: 'Kontrol Motor DOL dengan Seal-In',
          comment: 'Paralel (START I0.0 OR Q0.0) seri dengan STOP (I0.1), OL (I0.2), dan E-STOP (I0.3)',
          elements: [
            {
              id: 'br-start',
              kind: 'NO',
              branches: [
                [{ id: 'el-start', kind: 'NO', address: 'I0.0', tag: 'PB_START' }],
                [{ id: 'el-seal', kind: 'NO', address: 'Q0.0', tag: 'M_RUN' }],
              ],
            },
            { id: 'el-stop', kind: 'NC', address: 'I0.1', tag: 'PB_STOP' },
            { id: 'el-ol', kind: 'NC', address: 'I0.2', tag: 'OL_TRIP' },
            { id: 'el-es', kind: 'NC', address: 'I0.3', tag: 'ESTOP' },
            { id: 'el-q0', kind: 'OUT', address: 'Q0.0', tag: 'MOTOR_1' },
          ],
        },
        {
          id: 'n2',
          number: 2,
          title: 'Lampu Indikator Gangguan (Fault)',
          elements: [
            {
              id: 'br-flt',
              kind: 'NO',
              branches: [
                [{ id: 'el-ol2', kind: 'NO', address: 'I0.2', tag: 'OL_TRIP' }],
                [{ id: 'el-es2', kind: 'NO', address: 'I0.3', tag: 'ESTOP' }],
              ],
            },
            { id: 'el-q1', kind: 'OUT', address: 'Q0.1', tag: 'LAMP_FLT' },
          ],
        },
      ],
    },
    inputs: [
      { address: 'I0.0', label: 'PB START (NO)', type: 'momentary', defaultValue: false, description: 'Tekan sesaat untuk menghidupkan motor.' },
      { address: 'I0.1', label: 'PB STOP', type: 'momentary', defaultValue: false, description: 'Tekan untuk menghentikan motor.' },
      { address: 'I0.2', label: 'Overload Trip (OL)', type: 'toggle', defaultValue: false, description: 'Simulasi proteksi arus lebih aktif.' },
      { address: 'I0.3', label: 'E-STOP Aktif', type: 'estop', defaultValue: false, description: 'Simulasi tombol darurat ditekan.' },
    ],
    outputs: [
      { address: 'Q0.0', label: 'Motor M1', kind: 'motor' },
      { address: 'Q0.1', label: 'Lampu Fault', kind: 'alarm' },
    ],
    initialBits: { 'I0.0': false, 'I0.1': false, 'I0.2': false, 'I0.3': false, 'Q0.0': false, 'Q0.1': false },
    watchBits: [
      { addr: 'I0.0', label: 'PB_START' },
      { addr: 'I0.1', label: 'PB_STOP' },
      { addr: 'Q0.0', label: 'MOTOR_1' },
      { addr: 'Q0.1', label: 'LAMP_FLT' },
    ],
    guidedSteps: [
      'Tekan dan lepas tombol PB START (I0.0) — perhatikan Motor Q0.0 tetap menyala karena jalur cabang Q0.0 mengunci daya.',
      'Aktifkan Overload Trip (I0.2) — motor langsung berhenti dan lampu fault Q0.1 menyala.',
      'Matikan Overload lalu tekan START lagi untuk menguji pemulihan.',
    ],
    safetyDisclaimer:
      'Pada mesin nyata, tombol Emergency Stop dan Overload wajib memutus rangkaian daya kontaktor secara elektrik/safety relay (hardwired), bukan hanya melalui bit input PLC.',
  },
  {
    id: 'sim-fwd-rev',
    title: 'Motor Forward-Reverse dengan Software Interlock',
    category: 'Dasar',
    difficulty: 'Dasar',
    vendor: 'IEC',
    description:
      'Mengendalikan arah putar motor maju (Q0.0) dan mundur (Q0.1) dengan penguncian silang kontak NC agar kedua kontaktor tidak pernah aktif bersamaan.',
    learningGoal: 'Melihat langsung fungsi interlock NC Q0.1 pada rung Forward dan NC Q0.0 pada rung Reverse.',
    processType: 'motor_fwd_rev',
    program: {
      id: 'prog-sim-fwdrev',
      title: 'Forward-Reverse Motor Interlock',
      vendor: 'IEC',
      plcFamily: 'IEC 61131-3 Generik',
      software: 'PLC QUEST SimEngine',
      modelNote: 'Wajib ditambah interlock mekanik dan elektrik pada kontaktor fisik.',
      networks: [
        {
          id: 'n1',
          number: 1,
          title: 'Putar Maju (Forward)',
          elements: [
            {
              id: 'br-fwd',
              kind: 'NO',
              branches: [
                [{ id: 'f-pb', kind: 'NO', address: 'I0.0', tag: 'PB_FWD' }],
                [{ id: 'f-sl', kind: 'NO', address: 'Q0.0', tag: 'M_FWD' }],
              ],
            },
            { id: 'f-stp', kind: 'NC', address: 'I0.2', tag: 'PB_STOP' },
            { id: 'f-ilk', kind: 'NC', address: 'Q0.1', tag: 'ILK_REV' },
            { id: 'f-q', kind: 'OUT', address: 'Q0.0', tag: 'M_FWD' },
          ],
        },
        {
          id: 'n2',
          number: 2,
          title: 'Putar Mundur (Reverse)',
          elements: [
            {
              id: 'br-rev',
              kind: 'NO',
              branches: [
                [{ id: 'r-pb', kind: 'NO', address: 'I0.1', tag: 'PB_REV' }],
                [{ id: 'r-sl', kind: 'NO', address: 'Q0.1', tag: 'M_REV' }],
              ],
            },
            { id: 'r-stp', kind: 'NC', address: 'I0.2', tag: 'PB_STOP' },
            { id: 'r-ilk', kind: 'NC', address: 'Q0.0', tag: 'ILK_FWD' },
            { id: 'r-q', kind: 'OUT', address: 'Q0.1', tag: 'M_REV' },
          ],
        },
      ],
    },
    inputs: [
      { address: 'I0.0', label: 'PB FORWARD', type: 'momentary' },
      { address: 'I0.1', label: 'PB REVERSE', type: 'momentary' },
      { address: 'I0.2', label: 'PB STOP', type: 'momentary' },
    ],
    outputs: [
      { address: 'Q0.0', label: 'Kontaktor FWD', kind: 'motor' },
      { address: 'Q0.1', label: 'Kontaktor REV', kind: 'motor' },
    ],
    initialBits: { 'I0.0': false, 'I0.1': false, 'I0.2': false, 'Q0.0': false, 'Q0.1': false },
    guidedSteps: [
      'Tekan PB FORWARD — Q0.0 menyala.',
      'Saat Q0.0 menyala, coba tekan PB REVERSE — perhatikan Q0.1 tetap mati karena kontak NC Q0.0 terbuka.',
      'Tekan PB STOP dahulu, baru aktifkan REVERSE.',
    ],
  },
  {
    id: 'sim-ton-conveyor',
    title: 'Konveyor Tunda Nyala (TON On-Delay)',
    category: 'Timer & Counter',
    difficulty: 'Dasar',
    vendor: 'SIEMENS',
    description:
      'Saat tombol Start aktif, sirine peringatan (Q0.0) langsung berbunyi selama 3 detik. Setelah waktu TON tercapai (ET = 3000 ms), konveyor utama (Q0.1) baru mulai berjalan.',
    learningGoal: 'Mengamati akumulasi ET pada TON dan auto-reset saat input IN menjadi FALSE.',
    processType: 'conveyor_delay',
    program: {
      id: 'prog-sim-ton',
      title: 'TON Delayed Conveyor Start',
      vendor: 'SIEMENS',
      plcFamily: 'S7-1200 (Model IEC)',
      software: 'TIA Portal Reference',
      modelNote: 'Timer TON di-update setiap dt = 100 ms pada mode continuous.',
      networks: [
        {
          id: 'n1',
          number: 1,
          title: 'Sirine Peringatan & Latch Run',
          elements: [
            {
              id: 'br1',
              kind: 'NO',
              branches: [
                [{ id: 't-st', kind: 'NO', address: 'I0.0', tag: 'START' }],
                [{ id: 't-sl', kind: 'NO', address: 'M0.0', tag: 'SYS_RUN' }],
              ],
            },
            { id: 't-sp', kind: 'NC', address: 'I0.1', tag: 'STOP' },
            { id: 't-m', kind: 'OUT', address: 'M0.0', tag: 'SYS_RUN' },
          ],
        },
        {
          id: 'n2',
          number: 2,
          title: 'Timer Tunda Start Konveyor (3 Detik)',
          elements: [
            { id: 't-m2', kind: 'NO', address: 'M0.0', tag: 'SYS_RUN' },
            { id: 't-ton', kind: 'TON', instanceName: 'T1', operands: { PT: 'T#3S', Q: 'Q0.1' } },
          ],
        },
        {
          id: 'n3',
          number: 3,
          title: 'Sirine Aktif Selama Masa Tunggu',
          elements: [
            { id: 't-m3', kind: 'NO', address: 'M0.0', tag: 'SYS_RUN' },
            { id: 't-nq', kind: 'NC', address: 'Q0.1', tag: 'CONV_ON' },
            { id: 't-sr', kind: 'OUT', address: 'Q0.0', tag: 'SIRINE' },
          ],
        },
      ],
    },
    inputs: [
      { address: 'I0.0', label: 'PB START', type: 'momentary' },
      { address: 'I0.1', label: 'PB STOP', type: 'momentary' },
    ],
    outputs: [
      { address: 'Q0.0', label: 'Sirine Peringatan', kind: 'alarm' },
      { address: 'Q0.1', label: 'Konveyor Utama', kind: 'conveyor' },
    ],
    initialBits: { 'I0.0': false, 'I0.1': false, 'M0.0': false, 'Q0.0': false, 'Q0.1': false },
    initialTimers: { T1: { PT: 3000, ET: 0, Q: false } },
    guidedSteps: [
      'Tekan START — Sirine Q0.0 langsung menyala sementara ET pada T1 menghitung 0 → 3000 ms.',
      'Pada 3,0 detik, Q0.1 (Konveyor) menyala dan Sirine Q0.0 otomatis padam.',
      'Tekan STOP sebelum 3 detik untuk melihat ET langsung kembali ke 0 (sifat non-retentif TON).',
    ],
  },
  {
    id: 'sim-tof-fan',
    title: 'Kipas Pendingin Tunda Mati (TOF Off-Delay)',
    category: 'Timer & Counter',
    difficulty: 'Dasar',
    vendor: 'IEC',
    description:
      'Ketika pemanas (I0.0) dinyalakan, kipas pendingin (Q0.0) langsung aktif. Begitu pemanas dimatikan, kipas tetap berputar selama 4 detik untuk membuang panas sisa.',
    learningGoal: 'Membedakan perilaku TOF dengan TON saat transisi input 1 → 0.',
    processType: 'motor_tof',
    program: {
      id: 'prog-sim-tof',
      title: 'TOF Cooling Fan Shutdown Delay',
      vendor: 'IEC',
      plcFamily: 'IEC 61131-3 Generik',
      software: 'PLC QUEST SimEngine',
      modelNote: 'TOF mempertahankan Q=1 selama PT setelah IN berubah dari 1 ke 0.',
      networks: [
        {
          id: 'n1',
          number: 1,
          title: 'Indikator Pemanas',
          elements: [
            { id: 'c1', kind: 'NO', address: 'I0.0', tag: 'HEATER_SW' },
            { id: 'q1', kind: 'OUT', address: 'Q0.1', tag: 'HEATER_ON' },
          ],
        },
        {
          id: 'n2',
          number: 2,
          title: 'Timer Off-Delay Kipas (4 Detik)',
          elements: [
            { id: 'c2', kind: 'NO', address: 'I0.0', tag: 'HEATER_SW' },
            { id: 'tf', kind: 'TOF', instanceName: 'T2', operands: { PT: 'T#4S', Q: 'Q0.0' } },
          ],
        },
      ],
    },
    inputs: [{ address: 'I0.0', label: 'Saklar Pemanas', type: 'toggle' }],
    outputs: [
      { address: 'Q0.1', label: 'Pemanas (Heater)', kind: 'heater' },
      { address: 'Q0.0', label: 'Kipas Pendingin', kind: 'motor' },
    ],
    initialBits: { 'I0.0': false, 'Q0.0': false, 'Q0.1': false },
    initialTimers: { T2: { PT: 4000, ET: 0, Q: false } },
    guidedSteps: [
      'Nyalakan Saklar Pemanas (I0.0) — Heater dan Kipas keduanya langsung menyala.',
      'Matikan Saklar Pemanas — Heater mati seketika, namun Kipas Q0.0 tetap menyala selama 4 detik!',
    ],
  },
  {
    id: 'sim-ctu-counter',
    title: 'Penghitung Produk Otomatis (CTU Counter)',
    category: 'Timer & Counter',
    difficulty: 'Dasar',
    vendor: 'IEC',
    description:
      'Sensor fotoelektrik (I0.0) mendeteksi setiap kardus yang lewat. Setelah tepat 5 kardus terhitung (CV ≥ PV), lampu Kardus Penuh (Q0.0) aktif sampai operator menekan Reset (I0.1).',
    learningGoal: 'Memahami bahwa CTU hanya menambah hitungan pada transisi naik (rising edge) 0 → 1.',
    processType: 'counter_box',
    program: {
      id: 'prog-sim-ctu',
      title: 'CTU Box Batch Counter',
      vendor: 'IEC',
      plcFamily: 'IEC 61131-3 Generik',
      software: 'PLC QUEST SimEngine',
      modelNote: 'Transisi naik I0.0 menaikkan C1.CV. Reset I0.1 mengembalikan CV ke 0.',
      networks: [
        {
          id: 'n1',
          number: 1,
          title: 'Counter 5 Kardus',
          elements: [
            { id: 's1', kind: 'NO', address: 'I0.0', tag: 'SENS_BOX' },
            { id: 'ct', kind: 'CTU', instanceName: 'C1', operands: { PV: '5', R: 'I0.1', Q: 'Q0.0' } },
          ],
        },
      ],
    },
    inputs: [
      { address: 'I0.0', label: 'Sensor Kardus', type: 'momentary' },
      { address: 'I0.1', label: 'Reset Counter', type: 'momentary' },
    ],
    outputs: [{ address: 'Q0.0', label: 'Batch Penuh (5 pcs)', kind: 'lamp' }],
    initialBits: { 'I0.0': false, 'I0.1': false, 'Q0.0': false },
    initialCounters: { C1: { PV: 5, CV: 0, Q: false } },
    guidedSteps: [
      'Tekan Sensor Kardus sebanyak 5 kali dan pantau CV naik 1 → 5.',
      'Perhatikan menahan tombol tetap ditekan tidak akan menambah CV.',
      'Tekan Reset untuk mengosongkan kembali CV ke 0.',
    ],
  },
  {
    id: 'sim-mov-recipe',
    title: 'Pemilihan Resep Produk dengan MOV (Mitsubishi Style)',
    category: 'Data & Matematika',
    difficulty: 'Menengah',
    vendor: 'MITSUBISHI',
    description:
      'Operator memilih Resep A (X0 → K100), Resep B (X1 → K250), atau Resep C (X2 → K400) untuk menyalin target suhu ke register D100. Lampu Mode Tinggi (Y0) aktif jika D100 ≥ 250.',
    learningGoal: 'Melihat bahwa MOV hanya menyalin nilai saat EN=1 dan D100 mempertahankan nilai terakhir saat tombol dilepas.',
    processType: 'recipe_mov',
    program: {
      id: 'prog-sim-mov',
      title: 'Recipe Selection MOV K.. D100',
      vendor: 'MITSUBISHI',
      plcFamily: 'MELSEC FX3U / iQ-F',
      software: 'GX Works Reference',
      modelNote: 'Konstanta K adalah desimal (K100 = 100). D100 menahan nilai terakhir.',
      networks: [
        {
          id: 'n1',
          number: 1,
          title: 'Resep A → 100 °C',
          elements: [
            { id: 'x0', kind: 'NO', address: 'X0', tag: 'RECIPE_A' },
            { id: 'm1', kind: 'MOV', displaySymbol: 'MOV', operands: { SRC: 'K100', DST: 'D100' } },
          ],
        },
        {
          id: 'n2',
          number: 2,
          title: 'Resep B → 250 °C',
          elements: [
            { id: 'x1', kind: 'NO', address: 'X1', tag: 'RECIPE_B' },
            { id: 'm2', kind: 'MOV', displaySymbol: 'MOV', operands: { SRC: 'K250', DST: 'D100' } },
          ],
        },
        {
          id: 'n3',
          number: 3,
          title: 'Resep C → 400 °C',
          elements: [
            { id: 'x2', kind: 'NO', address: 'X2', tag: 'RECIPE_C' },
            { id: 'm3', kind: 'MOV', displaySymbol: 'MOV', operands: { SRC: 'K400', DST: 'D100' } },
          ],
        },
        {
          id: 'n4',
          number: 4,
          title: 'Indikator Suhu Tinggi (D100 ≥ 250)',
          elements: [
            { id: 'ge', kind: 'GEQ', operands: { IN1: 'D100', IN2: 'K250' } },
            { id: 'y0', kind: 'OUT', address: 'Y0', tag: 'HIGH_MODE' },
          ],
        },
      ],
    },
    inputs: [
      { address: 'X0', label: 'Resep A (K100)', type: 'momentary' },
      { address: 'X1', label: 'Resep B (K250)', type: 'momentary' },
      { address: 'X2', label: 'Resep C (K400)', type: 'momentary' },
    ],
    outputs: [{ address: 'Y0', label: 'Mode Suhu Tinggi', kind: 'lamp' }],
    initialBits: { X0: false, X1: false, X2: false, Y0: false },
    initialWords: { D100: 0 },
    watchWords: [{ addr: 'D100', label: 'Setpoint Resep', unit: '°C' }],
    guidedSteps: [
      'Tekan dan lepas Resep A (X0) — perhatikan D100 tetap menyimpan nilai 100 meski X0 kembali OFF.',
      'Tekan Resep B (X1) — D100 menjadi 250 dan Y0 langsung menyala karena 250 ≥ 250.',
      'Uji menekan Resep C lalu Resep A dan perhatikan urutan evaluasi network.',
    ],
  },
  {
    id: 'sim-add-cmp-batch',
    title: 'Kontrol Batch ADD & CMP (P_EDGE Anti-Overflow)',
    category: 'Data & Matematika',
    difficulty: 'Menengah',
    vendor: 'IEC',
    description:
      'Setiap kali operator menekan Tambah (I0.0), P_EDGE memastikan ADD hanya menambah +10 ke MW10 tepat satu kali per tekan. Jika MW10 ≥ 50, katup selesai (Q0.0) aktif.',
    learningGoal: 'Memahami pentingnya One-Shot (P_EDGE) saat register sumber sama dengan tujuan.',
    processType: 'batch_math',
    program: {
      id: 'prog-sim-math',
      title: 'ADD + Compare Batch Control',
      vendor: 'IEC',
      plcFamily: 'IEC 61131-3 Generik',
      software: 'PLC QUEST SimEngine',
      modelNote: 'P_EDGE mencegah MW10 bertambah terus setiap scan.',
      networks: [
        {
          id: 'n1',
          number: 1,
          title: 'Tambah 10 Liter per Pulsa',
          elements: [
            { id: 'p1', kind: 'P_EDGE', address: 'I0.0', tag: 'ADD_10L' },
            { id: 'ad', kind: 'ADD', operands: { IN1: 'MW10', IN2: '10', OUT: 'MW10' } },
          ],
        },
        {
          id: 'n2',
          number: 2,
          title: 'Reset Batch ke 0',
          elements: [
            { id: 'r1', kind: 'NO', address: 'I0.1', tag: 'RST_BATCH' },
            { id: 'mv', kind: 'MOV', operands: { SRC: '0', DST: 'MW10' } },
          ],
        },
        {
          id: 'n3',
          number: 3,
          title: 'Sisa Target = 50 − MW10',
          elements: [
            { id: 'on', kind: 'NO', address: 'ALWAYS_ON' },
            { id: 'sb', kind: 'SUB', operands: { IN1: '50', IN2: 'MW10', OUT: 'MW12' } },
          ],
        },
        {
          id: 'n4',
          number: 4,
          title: 'Target Batch Tercapai (MW10 ≥ 50)',
          elements: [
            { id: 'ge', kind: 'GEQ', operands: { IN1: 'MW10', IN2: '50' } },
            { id: 'q0', kind: 'OUT', address: 'Q0.0', tag: 'BATCH_OK' },
          ],
        },
      ],
    },
    inputs: [
      { address: 'I0.0', label: 'Tambah +10 L', type: 'momentary' },
      { address: 'I0.1', label: 'Reset Batch', type: 'momentary' },
    ],
    outputs: [{ address: 'Q0.0', label: 'Batch Tercapai', kind: 'lamp' }],
    initialBits: { 'I0.0': false, 'I0.1': false, 'Q0.0': false },
    initialWords: { MW10: 0, MW12: 50 },
    watchWords: [
      { addr: 'MW10', label: 'Total Batch', unit: 'L' },
      { addr: 'MW12', label: 'Sisa Target', unit: 'L' },
    ],
    guidedSteps: [
      'Tekan Tambah +10 L beberapa kali dan lihat MW10 naik +10 sementara MW12 turun -10.',
      'Pada 50 L, lampu Batch Tercapai (Q0.0) menyala.',
      'Tekan Reset Batch untuk menyalin 0 kembali ke MW10 melalui MOV.',
    ],
  },
  {
    id: 'sim-conveyor-seq',
    title: 'Sekuens Konveyor Otomatis Multi-Network',
    category: 'Otomasi Industri',
    difficulty: 'Lanjut',
    vendor: 'IEC',
    description:
      'Menggabungkan Start-Stop, pemilihan mode resep (MOV), penghitung botol (CTU), timer tunda (TON), dan perbandingan (GEQ) dalam 4 jaringan terpadu.',
    learningGoal: 'Melacak aliran data antar 4 jaringan sekaligus dalam satu siklus scan PLC.',
    processType: 'conveyor_seq',
    program: {
      id: 'prog-sim-seq',
      title: 'Automated Conveyor Sequence',
      vendor: 'IEC',
      plcFamily: 'IEC 61131-3 Generik',
      software: 'PLC QUEST SimEngine',
      modelNote: 'Integrasi Bit + CTU + TON + MOV + GEQ.',
      networks: [
        {
          id: 'n1',
          number: 1,
          title: 'Izin Jalan Konveyor',
          elements: [
            {
              id: 'br',
              kind: 'NO',
              branches: [
                [{ id: 's', kind: 'NO', address: 'I0.0', tag: 'START' }],
                [{ id: 'm', kind: 'NO', address: 'M0.0', tag: 'RUN' }],
              ],
            },
            { id: 'sp', kind: 'NC', address: 'I0.1', tag: 'STOP' },
            { id: 'q0', kind: 'OUT', address: 'M0.0', tag: 'RUN' },
          ],
        },
        {
          id: 'n2',
          number: 2,
          title: 'Hitung Botol Masuk',
          elements: [
            { id: 'p', kind: 'NO', address: 'I0.2', tag: 'SENS_BOTOL' },
            { id: 'ct', kind: 'CTU', instanceName: 'C1', operands: { PV: '3', R: 'I0.3', Q: 'M0.1' } },
          ],
        },
        {
          id: 'n3',
          number: 3,
          title: 'Tunda Pendorong 2 Detik Saat Batch Penuh',
          elements: [
            { id: 'm1', kind: 'NO', address: 'M0.1', tag: 'FULL' },
            { id: 't1', kind: 'TON', instanceName: 'T1', operands: { PT: 'T#2S', Q: 'Q0.1' } },
          ],
        },
        {
          id: 'n4',
          number: 4,
          title: 'Status Kode Mesin ke Register D10 & Konveyor',
          elements: [
            { id: 'm2', kind: 'NO', address: 'M0.0', tag: 'RUN' },
            { id: 'nf', kind: 'NC', address: 'Q0.1', tag: 'PUSHING' },
            { id: 'q1', kind: 'OUT', address: 'Q0.0', tag: 'CONVEYOR' },
          ],
        },
      ],
    },
    inputs: [
      { address: 'I0.0', label: 'PB START', type: 'momentary' },
      { address: 'I0.1', label: 'PB STOP', type: 'momentary' },
      { address: 'I0.2', label: 'Sensor Botol', type: 'momentary' },
      { address: 'I0.3', label: 'Reset Batch', type: 'momentary' },
    ],
    outputs: [
      { address: 'Q0.0', label: 'Konveyor', kind: 'conveyor' },
      { address: 'Q0.1', label: 'Pendorong (Pusher)', kind: 'valve' },
    ],
    initialBits: { 'I0.0': false, 'I0.1': false, 'I0.2': false, 'I0.3': false, 'M0.0': false, 'M0.1': false, 'Q0.0': false, 'Q0.1': false },
    initialCounters: { C1: { PV: 3, CV: 0, Q: false } },
    initialTimers: { T1: { PT: 2000, ET: 0, Q: false } },
    guidedSteps: [
      'Tekan START agar Konveyor Q0.0 berjalan.',
      'Picu Sensor Botol 3 kali — setelah CV=3, M0.1 aktif dan T1 menghitung 2 detik.',
      'Setelah 2 detik, Pusher Q0.1 mendorong keluar dan Konveyor Q0.0 berhenti otomatis!',
    ],
  },
  {
    id: 'sim-star-delta',
    title: 'Motor Star-Delta Starter Bertahap',
    category: 'Otomasi Industri',
    difficulty: 'Menengah',
    vendor: 'IEC',
    description:
      'Starter motor 3 fasa daya besar: Kontaktor Utama (Q0.0) dan Bintang/Star (Q0.1) aktif saat mulai; setelah 4 detik TON, Star dilepas dan Segitiga/Delta (Q0.2) masuk dengan interlock silang.',
    learningGoal: 'Memahami urutan transisi Star → Delta dan pentingnya interlock antara KM_Star dan KM_Delta.',
    processType: 'star_delta',
    program: {
      id: 'prog-sim-sd',
      title: 'Star-Delta Motor Starter',
      vendor: 'IEC',
      plcFamily: 'IEC 61131-3 Generik',
      software: 'PLC QUEST SimEngine',
      modelNote: 'Transisi nyata menambahkan dead-time 50–100 ms antara lepas Star dan masuk Delta.',
      networks: [
        {
          id: 'n1',
          number: 1,
          title: 'Kontaktor Utama (KM Main)',
          elements: [
            {
              id: 'br',
              kind: 'NO',
              branches: [
                [{ id: 's1', kind: 'NO', address: 'I0.0', tag: 'START' }],
                [{ id: 's2', kind: 'NO', address: 'Q0.0', tag: 'KM_MAIN' }],
              ],
            },
            { id: 'sp', kind: 'NC', address: 'I0.1', tag: 'STOP' },
            { id: 'qm', kind: 'OUT', address: 'Q0.0', tag: 'KM_MAIN' },
          ],
        },
        {
          id: 'n2',
          number: 2,
          title: 'Timer Transisi 4 Detik',
          elements: [
            { id: 'm1', kind: 'NO', address: 'Q0.0', tag: 'KM_MAIN' },
            { id: 't1', kind: 'TON', instanceName: 'T_SD', operands: { PT: 'T#4S', Q: 'M0.1' } },
          ],
        },
        {
          id: 'n3',
          number: 3,
          title: 'Kontaktor Star (KM Star)',
          elements: [
            { id: 'm2', kind: 'NO', address: 'Q0.0', tag: 'KM_MAIN' },
            { id: 'nt', kind: 'NC', address: 'M0.1', tag: 'T_DONE' },
            { id: 'id', kind: 'NC', address: 'Q0.2', tag: 'KM_DELTA' },
            { id: 'qs', kind: 'OUT', address: 'Q0.1', tag: 'KM_STAR' },
          ],
        },
        {
          id: 'n4',
          number: 4,
          title: 'Kontaktor Delta (KM Delta)',
          elements: [
            { id: 'm3', kind: 'NO', address: 'Q0.0', tag: 'KM_MAIN' },
            { id: 'td', kind: 'NO', address: 'M0.1', tag: 'T_DONE' },
            { id: 'is', kind: 'NC', address: 'Q0.1', tag: 'KM_STAR' },
            { id: 'qd', kind: 'OUT', address: 'Q0.2', tag: 'KM_DELTA' },
          ],
        },
      ],
    },
    inputs: [
      { address: 'I0.0', label: 'PB START', type: 'momentary' },
      { address: 'I0.1', label: 'PB STOP', type: 'momentary' },
    ],
    outputs: [
      { address: 'Q0.0', label: 'KM Main', kind: 'motor' },
      { address: 'Q0.1', label: 'KM Star (Y)', kind: 'lamp' },
      { address: 'Q0.2', label: 'KM Delta (Δ)', kind: 'lamp' },
    ],
    initialBits: { 'I0.0': false, 'I0.1': false, 'Q0.0': false, 'Q0.1': false, 'Q0.2': false, 'M0.1': false },
    initialTimers: { T_SD: { PT: 4000, ET: 0, Q: false } },
    guidedSteps: [
      'Tekan START — KM Main dan KM Star langsung menyala bersama.',
      'Tunggu 4 detik — KM Star otomatis lepas dan KM Delta aktif tanpa pernah tumpang tindih.',
    ],
  },
  {
    id: 'sim-analog-temp',
    title: 'Scaling Analog 4–20 mA & Kendali Suhu Hysteresis',
    category: 'Analog & Proses',
    difficulty: 'Lanjut',
    vendor: 'SIEMENS',
    description:
      'Geser nilai mentah ADC modul analog IW64 (0–27648). Blok SCALE mengubahnya menjadi suhu 0–150 °C (MD10). Pemanas (Q0.0) mati saat suhu ≥ 100 °C dan alarm (Q0.1) aktif jika suhu ≥ 120 °C.',
    learningGoal: 'Memahami alur sinyal mentah sensor → Scaling ke satuan teknik → Keputusan perbandingan Ladder.',
    processType: 'analog_temp',
    program: {
      id: 'prog-sim-ana',
      title: 'Analog Scaling & Over-Temp Alarm',
      vendor: 'SIEMENS',
      plcFamily: 'S7-1200 / S7-1500',
      software: 'TIA Portal Reference',
      modelNote: 'Rentang unipolar S7-1200: 0–27648 setara 0–100%.',
      networks: [
        {
          id: 'n1',
          number: 1,
          title: 'Konversi Raw AI → °C',
          elements: [
            {
              id: 'sc',
              kind: 'SCALE',
              operands: { IN: 'IW64', IN_MIN: '0', IN_MAX: '27648', OUT_MIN: '0', OUT_MAX: '150', OUT: 'MD10' },
            },
          ],
        },
        {
          id: 'n2',
          number: 2,
          title: 'Aktifkan Pemanas jika Suhu ≤ 95 °C',
          elements: [
            { id: 'le', kind: 'LEQ', operands: { IN1: 'MD10', IN2: '95' } },
            { id: 'q0', kind: 'OUT', address: 'Q0.0', tag: 'HEATER' },
          ],
        },
        {
          id: 'n3',
          number: 3,
          title: 'Alarm Suhu Tinggi jika Suhu ≥ 120 °C',
          elements: [
            { id: 'ge', kind: 'GEQ', operands: { IN1: 'MD10', IN2: '120' } },
            { id: 'q1', kind: 'OUT', address: 'Q0.1', tag: 'ALARM_HI' },
          ],
        },
      ],
    },
    inputs: [
      {
        address: 'IW64',
        label: 'Raw Sensor IW64 (0–27648)',
        type: 'analog',
        min: 0,
        max: 27648,
        defaultValue: 9216,
        unit: 'raw',
        description: '9216 ≈ 50 °C, 18432 ≈ 100 °C, 22118 ≈ 120 °C.',
      },
    ],
    outputs: [
      { address: 'Q0.0', label: 'Pemanas (Heater)', kind: 'heater' },
      { address: 'Q0.1', label: 'Alarm Suhu Tinggi', kind: 'alarm' },
    ],
    initialWords: { IW64: 9216, MD10: 50 },
    watchWords: [
      { addr: 'IW64', label: 'Raw ADC', unit: 'counts' },
      { addr: 'MD10', label: 'Suhu Terukur', unit: '°C' },
    ],
    guidedSteps: [
      'Geser IW64 ke sekitar 13824 (50%) — pastikan suhu terukur MD10 tepat 75 °C.',
      'Naikkan IW64 melewati 17500 (≈ 95 °C) — Pemanas Q0.0 otomatis padam.',
      'Naikkan IW64 ke atas 22200 (≥ 120 °C) — Alarm Suhu Tinggi Q0.1 menyala.',
    ],
  },
];
