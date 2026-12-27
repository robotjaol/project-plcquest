import type { SchematicSpec } from '../../types/plc';

interface ElectricalSchematicProps {
  spec: SchematicSpec;
}

export function ElectricalSchematic({ spec }: ElectricalSchematicProps) {
  return (
    <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E5E5E5] bg-[#F8FAFC] text-xs">
        <span className="font-extrabold text-[#4B4B4B]">{spec.title}</span>
        <span className="font-mono text-[#1CB0F6] font-bold">Skema Listrik</span>
      </div>
      <div className="p-4 flex justify-center bg-[#FFFFFF]">
        {spec.kind === 'pnp_npn' ? (
          <svg viewBox="0 0 640 210" className="w-full max-w-[620px] h-auto" role="img" aria-label={spec.title}>
            {/* PNP Panel */}
            <rect x="16" y="16" width="290" height="178" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
            <text x="161" y="38" textAnchor="middle" fontSize="13" fontWeight="800" fill="#100F3E">Sensor PNP (Sourcing)</text>
            <rect x="34" y="64" width="90" height="90" rx="8" fill="#E0F2FE" stroke="#1CB0F6" strokeWidth="2" />
            <text x="79" y="102" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0369A1">SENSOR</text>
            <text x="79" y="118" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369A1">PNP</text>
            {/* Wires */}
            <line x1="124" y1="78" x2="185" y2="78" stroke="#D97706" strokeWidth="2.5" />
            <text x="155" y="72" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#B45309">Coklat +24V</text>
            <line x1="124" y1="109" x2="210" y2="109" stroke="#0F172A" strokeWidth="2.5" />
            <text x="165" y="103" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0F172A">Hitam (+24V)</text>
            <line x1="124" y1="140" x2="185" y2="140" stroke="#2563EB" strokeWidth="2.5" />
            <text x="155" y="155" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1D4ED8">Biru 0V</text>
            {/* PLC Input */}
            <rect x="210" y="64" width="80" height="90" rx="8" fill="#F0FDF4" stroke="#58CC02" strokeWidth="2" />
            <text x="250" y="96" textAnchor="middle" fontSize="11" fontWeight="800" fill="#15803D">PLC DI</text>
            <text x="250" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">I0.0</text>
            <text x="250" y="138" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#2563EB">COM → 0V</text>

            {/* NPN Panel */}
            <rect x="334" y="16" width="290" height="178" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
            <text x="479" y="38" textAnchor="middle" fontSize="13" fontWeight="800" fill="#100F3E">Sensor NPN (Sinking)</text>
            <rect x="352" y="64" width="90" height="90" rx="8" fill="#FEF3C7" stroke="#FF9600" strokeWidth="2" />
            <text x="397" y="102" textAnchor="middle" fontSize="11" fontWeight="800" fill="#B45309">SENSOR</text>
            <text x="397" y="118" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">NPN</text>
            <line x1="442" y1="78" x2="502" y2="78" stroke="#D97706" strokeWidth="2.5" />
            <text x="472" y="72" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#B45309">Coklat +24V</text>
            <line x1="442" y1="109" x2="528" y2="109" stroke="#0F172A" strokeWidth="2.5" />
            <text x="484" y="103" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0F172A">Hitam (0V)</text>
            <line x1="442" y1="140" x2="502" y2="140" stroke="#2563EB" strokeWidth="2.5" />
            <text x="472" y="155" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1D4ED8">Biru 0V</text>
            <rect x="528" y="64" width="80" height="90" rx="8" fill="#F0FDF4" stroke="#58CC02" strokeWidth="2" />
            <text x="568" y="96" textAnchor="middle" fontSize="11" fontWeight="800" fill="#15803D">PLC DI</text>
            <text x="568" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">X0</text>
            <text x="568" y="138" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#D97706">COM → +24V</text>
          </svg>
        ) : spec.kind === 'dol_motor' ? (
          <svg viewBox="0 0 600 180" className="w-full max-w-[580px] h-auto" role="img" aria-label={spec.title}>
            <rect x="20" y="20" width="560" height="140" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
            {/* 3-phase flow */}
            <text x="46" y="72" fontSize="12" fontWeight="800" fill="#DC2626">L1 L2 L3</text>
            <text x="46" y="88" fontSize="10" fontWeight="700" fill="#64748B">380 VAC</text>
            <line x1="115" y1="78" x2="150" y2="78" stroke="#334155" strokeWidth="3" />
            <rect x="150" y="48" width="86" height="60" rx="8" fill="#FEE2E2" stroke="#FF4B4B" strokeWidth="2" />
            <text x="193" y="75" textAnchor="middle" fontSize="12" fontWeight="800" fill="#B91C1C">MCB</text>
            <text x="193" y="91" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#991B1B">Hubung Singkat</text>
            <line x1="236" y1="78" x2="268" y2="78" stroke="#334155" strokeWidth="3" />
            <rect x="268" y="48" width="86" height="60" rx="8" fill="#E0F2FE" stroke="#1CB0F6" strokeWidth="2" />
            <text x="311" y="75" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0369A1">KM1</text>
            <text x="311" y="91" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0369A1">Kontaktor</text>
            <line x1="354" y1="78" x2="386" y2="78" stroke="#334155" strokeWidth="3" />
            <rect x="386" y="48" width="86" height="60" rx="8" fill="#FEF3C7" stroke="#FF9600" strokeWidth="2" />
            <text x="429" y="75" textAnchor="middle" fontSize="12" fontWeight="800" fill="#B45309">TOR (OL)</text>
            <text x="429" y="91" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#92400E">Arus Lebih</text>
            <line x1="472" y1="78" x2="500" y2="78" stroke="#334155" strokeWidth="3" />
            <circle cx="528" cy="78" r="28" fill="#DCFCE7" stroke="#58CC02" strokeWidth="2.5" />
            <text x="528" y="82" textAnchor="middle" fontSize="14" fontWeight="900" fill="#15803D">M</text>
            <text x="528" y="124" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">3~ Motor</text>
            <text x="300" y="142" textAnchor="middle" fontSize="11" fontWeight="700" fill="#64748B">
              Kontak Bantu TOR (95–96 NC) wajib memutus koil KM1 saat beban lebih terjadi.
            </text>
          </svg>
        ) : (
          <svg viewBox="0 0 600 165" className="w-full max-w-[580px] h-auto" role="img" aria-label={spec.title}>
            <rect x="20" y="16" width="560" height="132" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
            <rect x="44" y="46" width="110" height="72" rx="8" fill="#FEF3C7" stroke="#FF9600" strokeWidth="2" />
            <text x="99" y="76" textAnchor="middle" fontSize="12" fontWeight="800" fill="#B45309">SMPS</text>
            <text x="99" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400E">220VAC → 24VDC</text>
            <line x1="154" y1="66" x2="245" y2="66" stroke="#DC2626" strokeWidth="2.5" />
            <text x="200" y="59" textAnchor="middle" fontSize="10" fontWeight="700" fill="#DC2626">+24 VDC</text>
            <line x1="154" y1="98" x2="435" y2="98" stroke="#2563EB" strokeWidth="2.5" />
            <text x="295" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2563EB">0 VDC (GND / Common)</text>
            <rect x="245" y="46" width="95" height="40" rx="8" fill="#FFFFFF" stroke="#58CC02" strokeWidth="2" />
            <text x="292" y="70" textAnchor="middle" fontSize="11" fontWeight="800" fill="#15803D">Saklar NO</text>
            <line x1="340" y1="66" x2="435" y2="66" stroke="#DC2626" strokeWidth="2.5" />
            <rect x="435" y="46" width="110" height="72" rx="8" fill="#E0F2FE" stroke="#1CB0F6" strokeWidth="2" />
            <text x="490" y="76" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0369A1">Input PLC</text>
            <text x="490" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369A1">/ Koil Relay</text>
          </svg>
        )}
      </div>
      <div className="px-4 py-2 text-xs text-[#777777] border-t border-[#E5E5E5] bg-[#F8FAFC]">
        {spec.caption}
      </div>
    </div>
  );
}
