import { useState } from 'react';
import { MASCOT_ITEMS_BY_ID } from '../../data/mascotWardrobe';
import { DEFAULT_MASCOT_LOADOUT, type MascotItem, type MascotLoadout } from '../../types/mascot';

interface BitBotMascotProps {
  loadout?: MascotLoadout;
  size?: number;
  waving?: boolean;
  happy?: boolean;
  floating?: boolean;
  interactive?: boolean;
  onTap?: () => void;
  className?: string;
}

function renderBackground(item?: MascotItem) {
  if (!item || item.shape === 'none') return null;
  const { primary, secondary, accent, shape } = item;
  switch (shape) {
    case 'glow':
      return (
        <g>
          <circle cx={100} cy={104} r={74} fill={primary} opacity={0.85} />
          <circle cx={100} cy={104} r={58} fill={accent} opacity={0.5} />
        </g>
      );
    case 'stars':
      return (
        <g fill={primary}>
          <path d="M28 52 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 z" />
          <path d="M170 46 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 z" fill={accent} />
          <path d="M168 134 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 z" />
          <circle cx={38} cy={140} r={4} fill={secondary} />
          <circle cx={154} cy={88} r={3.5} fill={secondary} />
        </g>
      );
    case 'ring':
      return (
        <g fill="none">
          <circle cx={100} cy={104} r={76} stroke={primary} strokeWidth={3} strokeDasharray="10 7" opacity={0.55} />
          <circle cx={100} cy={104} r={66} stroke={secondary} strokeWidth={2} opacity={0.4} />
          <circle cx={100} cy={28} r={5} fill={primary} />
          <circle cx={176} cy={104} r={4} fill={secondary} />
        </g>
      );
    case 'confetti':
      return (
        <g>
          <rect x={28} y={50} width={10} height={5} rx={2} fill={primary} transform="rotate(-25 33 52)" />
          <rect x={156} y={48} width={11} height={5} rx={2} fill={secondary} transform="rotate(30 161 50)" />
          <rect x={30} y={132} width={9} height={5} rx={2} fill={accent} transform="rotate(40 34 134)" />
          <rect x={158} y={128} width={10} height={5} rx={2} fill={primary} transform="rotate(-30 163 130)" />
          <circle cx={48} cy={38} r={4} fill={secondary} />
          <circle cx={148} cy={156} r={4.5} fill={accent} />
        </g>
      );
    case 'sparks':
      return (
        <g stroke={primary} strokeWidth={3.5} strokeLinecap="round" fill="none">
          <path d="M24 72 L38 66 L32 82 L44 76" />
          <path d="M162 62 L176 56 L170 72 L182 66" stroke={secondary} />
          <circle cx={34} cy={138} r={4} fill={accent} stroke="none" />
          <circle cx={166} cy={134} r={4} fill={primary} stroke="none" />
        </g>
      );
    case 'hearts':
      return (
        <g fill={primary} opacity={0.85}>
          <path d="M32 62 c-4 -7 -12 -3 -12 4 c0 6 12 13 12 13 s12 -7 12 -13 c0 -7 -8 -11 -12 -4 z" transform="scale(0.8) translate(6 14)" />
          <path d="M166 56 c-4 -7 -12 -3 -12 4 c0 6 12 13 12 13 s12 -7 12 -13 c0 -7 -8 -11 -12 -4 z" fill={secondary} transform="scale(0.75) translate(56 22)" />
          <circle cx={162} cy={132} r={5} fill={accent} />
        </g>
      );
    case 'bubbles':
      return (
        <g>
          <circle cx={32} cy={68} r={10} fill={primary} opacity={0.8} />
          <circle cx={168} cy={60} r={12} fill={secondary} opacity={0.5} />
          <circle cx={38} cy={140} r={7} fill={secondary} opacity={0.6} />
          <circle cx={164} cy={138} r={9} fill={primary} opacity={0.85} />
        </g>
      );
    case 'sunburst':
      return (
        <g opacity={0.7}>
          <circle cx={100} cy={104} r={72} fill={primary} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1={100}
              y1={104}
              x2={100 + Math.cos((deg * Math.PI) / 180) * 86}
              y2={104 + Math.sin((deg * Math.PI) / 180) * 86}
              stroke={secondary}
              strokeWidth={4}
              strokeLinecap="round"
            />
          ))}
        </g>
      );
    case 'grid':
      return (
        <g stroke={secondary} strokeWidth={1.2} opacity={0.45}>
          {[40, 64, 88, 112, 136, 160].map((v) => (
            <g key={v}>
              <line x1={v} y1={32} x2={v} y2={176} />
              <line x1={28} y1={v} x2={172} y2={v} />
            </g>
          ))}
        </g>
      );
    case 'orbit':
      return (
        <g fill="none" strokeWidth={2.5}>
          <ellipse cx={100} cy={104} rx={82} ry={28} stroke={primary} opacity={0.45} transform="rotate(-18 100 104)" />
          <ellipse cx={100} cy={104} rx={82} ry={28} stroke={secondary} opacity={0.45} transform="rotate(18 100 104)" />
          <circle cx={176} cy={78} r={5} fill={accent} stroke="none" />
          <circle cx={26} cy={128} r={5} fill={secondary} stroke="none" />
        </g>
      );
    default:
      return null;
  }
}

function renderHat(item?: MascotItem) {
  if (!item || item.shape === 'none') return null;
  const { primary, secondary, accent, shape } = item;
  switch (shape) {
    case 'hardhat':
      return (
        <g>
          <path d="M56 62 C56 32, 144 32, 144 62 Z" fill={primary} stroke={secondary} strokeWidth={3} />
          <rect x={48} y={58} width={104} height={9} rx={4.5} fill={secondary} />
          <rect x={92} y={33} width={16} height={26} rx={6} fill={accent} opacity={0.7} />
        </g>
      );
    case 'crown':
      return (
        <g>
          <path d="M62 60 L58 32 L82 47 L100 26 L118 47 L142 32 L138 60 Z" fill={primary} stroke={secondary} strokeWidth={3} strokeLinejoin="round" />
          <circle cx={100} cy={26} r={4.5} fill={accent} />
          <circle cx={58} cy={32} r={3.5} fill={accent} />
          <circle cx={142} cy={32} r={3.5} fill={accent} />
        </g>
      );
    case 'grad':
      return (
        <g>
          <polygon points="100,26 154,46 100,62 46,46" fill={primary} stroke={secondary} strokeWidth={2.5} strokeLinejoin="round" />
          <rect x={76} y={53} width={48} height={10} rx={3} fill={secondary} />
          <path d="M140 50 L146 74" stroke={accent} strokeWidth={3} strokeLinecap="round" />
          <circle cx={146} cy={76} r={4} fill={accent} />
        </g>
      );
    case 'beanie':
      return (
        <g>
          <path d="M58 62 C58 30, 142 30, 142 62 Z" fill={primary} stroke={secondary} strokeWidth={2.5} />
          <rect x={54} y={54} width={92} height={12} rx={6} fill={secondary} />
          <circle cx={100} cy={28} r={8} fill={accent} stroke={secondary} strokeWidth={2} />
        </g>
      );
    case 'cap':
      return (
        <g>
          <path d="M58 60 C58 34, 142 34, 142 60 Z" fill={primary} stroke={secondary} strokeWidth={2.5} />
          <path d="M100 54 L154 57 C158 58 158 63 152 63 L98 63 Z" fill={secondary} />
          <circle cx={100} cy={35} r={4} fill={accent} />
        </g>
      );
    case 'headphones':
      return (
        <g>
          <path d="M54 96 C54 34, 146 34, 146 96" fill="none" stroke={primary} strokeWidth={8} strokeLinecap="round" />
          <rect x={44} y={84} width={16} height={28} rx={7} fill={primary} stroke={secondary} strokeWidth={2.5} />
          <rect x={140} y={84} width={16} height={28} rx={7} fill={primary} stroke={secondary} strokeWidth={2.5} />
          <circle cx={52} cy={98} r={3} fill={accent} />
          <circle cx={148} cy={98} r={3} fill={accent} />
        </g>
      );
    case 'halo':
      return (
        <ellipse cx={100} cy={28} rx={36} ry={9} fill="none" stroke={primary} strokeWidth={6} />
      );
    case 'beret':
      return (
        <g>
          <ellipse cx={96} cy={50} rx={46} ry={16} fill={primary} stroke={secondary} strokeWidth={2.5} transform="rotate(-10 96 50)" />
          <rect x={89} y={32} width={8} height={8} rx={3} fill={secondary} />
        </g>
      );
    case 'wizard':
      return (
        <g>
          <ellipse cx={100} cy={60} rx={52} ry={9} fill={primary} stroke={secondary} strokeWidth={2.5} />
          <path d="M68 58 L104 14 L132 58 Z" fill={primary} stroke={secondary} strokeWidth={2.5} strokeLinejoin="round" />
          <path d="M98 34 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" fill={accent} />
        </g>
      );
    case 'chef':
      return (
        <g fill={primary} stroke={secondary} strokeWidth={2.5}>
          <circle cx={78} cy={42} r={14} />
          <circle cx={100} cy={34} r={17} />
          <circle cx={122} cy={42} r={14} />
          <rect x={68} y={48} width={64} height={16} rx={4} />
        </g>
      );
    case 'twin_antenna':
      return (
        <g stroke={secondary} strokeWidth={4} strokeLinecap="round">
          <line x1={82} y1={58} x2={68} y2={26} />
          <line x1={118} y1={58} x2={132} y2={26} />
          <circle cx={68} cy={24} r={7} fill={primary} stroke={secondary} strokeWidth={2} />
          <circle cx={132} cy={24} r={7} fill={accent} stroke={secondary} strokeWidth={2} />
        </g>
      );
    default:
      return null;
  }
}

function renderEyewear(item?: MascotItem) {
  if (!item || item.shape === 'none') return null;
  const { primary, secondary, accent, shape } = item;
  switch (shape) {
    case 'round':
      return (
        <g>
          <circle cx={82} cy={92} r={13} fill={secondary} fillOpacity={0.35} stroke={primary} strokeWidth={3.5} />
          <circle cx={118} cy={92} r={13} fill={secondary} fillOpacity={0.35} stroke={primary} strokeWidth={3.5} />
          <line x1={95} y1={92} x2={105} y2={92} stroke={primary} strokeWidth={3} />
          <line x1={58} y1={90} x2={69} y2={92} stroke={primary} strokeWidth={3} />
          <line x1={131} y1={92} x2={142} y2={90} stroke={primary} strokeWidth={3} />
        </g>
      );
    case 'goggles':
      return (
        <g>
          <rect x={60} y={80} width={80} height={24} rx={12} fill={secondary} fillOpacity={0.45} stroke={primary} strokeWidth={4} />
          <line x1={100} y1={82} x2={100} y2={102} stroke={primary} strokeWidth={3} />
          <path d="M68 86 L78 86" stroke={accent} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      );
    case 'shades':
      return (
        <g>
          <rect x={66} y={81} width={29} height={20} rx={6} fill={primary} />
          <rect x={105} y={81} width={29} height={20} rx={6} fill={primary} />
          <rect x={95} y={86} width={10} height={4} fill={primary} />
          <line x1={71} y1={85} x2={79} y2={85} stroke={accent} strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
          <line x1={110} y1={85} x2={118} y2={85} stroke={accent} strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
        </g>
      );
    case 'visor':
      return (
        <g>
          <rect x={60} y={81} width={80} height={21} rx={9} fill={primary} stroke={secondary} strokeWidth={3} />
          <rect x={68} y={89} width={64} height={5} rx={2.5} fill={accent} opacity={0.92} />
        </g>
      );
    case 'heart':
      return (
        <g fill={primary} stroke={primary} strokeWidth={1.5}>
          <path d="M82 90 c-4 -7 -13 -3 -13 4 c0 6 13 13 13 13 s13 -7 13 -13 c0 -7 -9 -11 -13 -4 z" transform="translate(0 -4)" />
          <path d="M118 90 c-4 -7 -13 -3 -13 4 c0 6 13 13 13 13 s13 -7 13 -13 c0 -7 -9 -11 -13 -4 z" transform="translate(0 -4)" />
          <line x1={94} y1={90} x2={106} y2={90} strokeWidth={3} />
        </g>
      );
    case 'star':
      return (
        <g fill={primary} stroke={accent} strokeWidth={2}>
          <polygon points="82,78 86,88 96,88 88,94 91,104 82,98 73,104 76,94 68,88 78,88" />
          <polygon points="118,78 122,88 132,88 124,94 127,104 118,98 109,104 112,94 104,88 114,88" />
        </g>
      );
    case 'monocle':
      return (
        <g>
          <circle cx={118} cy={92} r={14} fill={secondary} fillOpacity={0.35} stroke={primary} strokeWidth={3.5} />
          <path d="M132 98 C142 110, 140 124, 134 134" fill="none" stroke={primary} strokeWidth={2} />
        </g>
      );
    case 'pixel':
      return (
        <g fill={primary}>
          <rect x={64} y={82} width={72} height={7} />
          <rect x={68} y={89} width={22} height={10} />
          <rect x={110} y={89} width={22} height={10} />
          <rect x={72} y={91} width={5} height={3} fill={accent} />
          <rect x={114} y={91} width={5} height={3} fill={accent} />
        </g>
      );
    case 'square':
      return (
        <g>
          <rect x={66} y={81} width={28} height={21} rx={5} fill={secondary} fillOpacity={0.3} stroke={primary} strokeWidth={3.5} />
          <rect x={106} y={81} width={28} height={21} rx={5} fill={secondary} fillOpacity={0.3} stroke={primary} strokeWidth={3.5} />
          <line x1={94} y1={91} x2={106} y2={91} stroke={primary} strokeWidth={3} />
        </g>
      );
    case 'vr':
      return (
        <g>
          <rect x={58} y={79} width={84} height={25} rx={10} fill={primary} stroke={secondary} strokeWidth={3} />
          <rect x={66} y={84} width={68} height={15} rx={6} fill={secondary} />
          <circle cx={78} cy={91.5} r={3} fill={accent} />
          <circle cx={122} cy={91.5} r={3} fill={accent} />
        </g>
      );
    case 'glasses3d':
      return (
        <g>
          <rect x={63} y={81} width={74} height={20} rx={4} fill={primary} stroke="#1E293B" strokeWidth={2.5} />
          <rect x={68} y={85} width={27} height={12} rx={2} fill={secondary} opacity={0.85} />
          <rect x={105} y={85} width={27} height={12} rx={2} fill={accent} opacity={0.85} />
        </g>
      );
    default:
      return null;
  }
}

function renderBodywear(item?: MascotItem) {
  if (!item || item.shape === 'none') return null;
  const { primary, secondary, accent, shape } = item;
  switch (shape) {
    case 'vest':
      return (
        <g>
          <path d="M62 128 L138 128 L142 162 C142 166 138 168 134 168 L66 168 C62 168 58 166 58 162 Z" fill={primary} stroke={secondary} strokeWidth={2.5} />
          <rect x={60} y={145} width={80} height={6} fill={accent} opacity={0.95} />
          <rect x={60} y={156} width={80} height={4} fill={accent} opacity={0.85} />
          <line x1={100} y1={128} x2={100} y2={168} stroke={secondary} strokeWidth={2.5} />
        </g>
      );
    case 'coat':
      return (
        <g>
          <path d="M58 128 L142 128 L145 168 L55 168 Z" fill={primary} stroke={secondary} strokeWidth={2.5} />
          <path d="M88 128 L100 148 L112 128" fill="none" stroke={secondary} strokeWidth={2.5} />
          <rect x={112} y={144} width={16} height={12} rx={2} fill={accent} opacity={0.25} stroke={accent} strokeWidth={1.5} />
        </g>
      );
    case 'hoodie':
      return (
        <g>
          <path d="M58 128 L142 128 L144 166 C144 169 140 170 136 170 L64 170 C60 170 56 169 56 166 Z" fill={primary} stroke={secondary} strokeWidth={2.5} />
          <line x1={92} y1={128} x2={92} y2={148} stroke={accent} strokeWidth={3} strokeLinecap="round" />
          <line x1={108} y1={128} x2={108} y2={148} stroke={accent} strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    case 'tie':
      return (
        <g>
          <polygon points="94,126 106,126 103,136 97,136" fill={primary} stroke={secondary} strokeWidth={1.5} />
          <polygon points="97,136 103,136 108,160 100,168 92,160" fill={primary} stroke={secondary} strokeWidth={1.5} />
        </g>
      );
    case 'bowtie':
      return (
        <g fill={primary} stroke={secondary} strokeWidth={2}>
          <polygon points="82,126 100,134 82,142" />
          <polygon points="118,126 100,134 118,142" />
          <circle cx={100} cy={134} r={5} fill={accent} />
        </g>
      );
    case 'scarf':
      return (
        <g>
          <rect x={58} y={122} width={84} height={14} rx={7} fill={primary} stroke={secondary} strokeWidth={2} />
          <rect x={110} y={132} width={16} height={32} rx={5} fill={primary} stroke={secondary} strokeWidth={2} />
          <line x1={110} y1={154} x2={126} y2={154} stroke={accent} strokeWidth={3} />
        </g>
      );
    case 'cape':
      return (
        <g>
          <path d="M62 126 L138 126 L146 168 C132 162 116 170 100 165 C84 170 68 162 54 168 Z" fill={primary} stroke={secondary} strokeWidth={2.5} />
          <circle cx={100} cy={132} r={5} fill={accent} />
        </g>
      );
    case 'overall':
      return (
        <g>
          <rect x={64} y={138} width={72} height={30} rx={6} fill={primary} stroke={secondary} strokeWidth={2.5} />
          <rect x={72} y={126} width={10} height={16} fill={primary} stroke={secondary} strokeWidth={2} />
          <rect x={118} y={126} width={10} height={16} fill={primary} stroke={secondary} strokeWidth={2} />
          <circle cx={77} cy={140} r={3.5} fill={accent} />
          <circle cx={123} cy={140} r={3.5} fill={accent} />
        </g>
      );
    default:
      return null;
  }
}

function renderProp(item?: MascotItem) {
  if (!item || item.shape === 'none') return null;
  const { primary, secondary, accent, shape } = item;
  switch (shape) {
    case 'screwdriver':
      return (
        <g transform="translate(152 106) rotate(22)">
          <rect x={-5} y={-28} width={10} height={22} rx={5} fill={primary} stroke={accent} strokeWidth={2} />
          <rect x={-2} y={-6} width={4} height={24} rx={2} fill={secondary} />
        </g>
      );
    case 'wrench':
      return (
        <g transform="translate(156 108) rotate(25)">
          <rect x={-4} y={-20} width={8} height={34} rx={4} fill={primary} stroke={secondary} strokeWidth={2} />
          <circle cx={0} cy={-22} r={8} fill={primary} stroke={secondary} strokeWidth={2} />
          <rect x={-3} y={-30} width={6} height={8} fill={accent} />
        </g>
      );
    case 'multimeter':
      return (
        <g transform="translate(148 104) rotate(8)">
          <rect x={-12} y={-18} width={24} height={34} rx={5} fill={primary} stroke={secondary} strokeWidth={2.5} />
          <rect x={-8} y={-13} width={16} height={10} rx={2} fill={accent} />
          <circle cx={0} cy={6} r={5} fill={secondary} />
        </g>
      );
    case 'tablet':
      return (
        <g transform="translate(150 108) rotate(10)">
          <rect x={-14} y={-18} width={28} height={34} rx={4} fill={primary} stroke={secondary} strokeWidth={2} />
          <rect x={-10} y={-14} width={20} height={24} rx={2} fill={accent} />
          <line x1={-6} y1={-4} x2={6} y2={-4} stroke={secondary} strokeWidth={2} />
          <line x1={-6} y1={2} x2={4} y2={2} stroke="#58CC02" strokeWidth={2} />
        </g>
      );
    case 'bulb':
      return (
        <g transform="translate(156 96)">
          <circle cx={0} cy={-8} r={12} fill={primary} stroke={secondary} strokeWidth={2} />
          <rect x={-5} y={3} width={10} height={7} rx={2} fill={accent} />
          <line x1={0} y1={-25} x2={0} y2={-29} stroke={primary} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      );
    case 'trophy':
      return (
        <g transform="translate(154 102)">
          <path d="M-11 -16 H11 V-4 C11 5 -11 5 -11 -4 Z" fill={primary} stroke={secondary} strokeWidth={2} />
          <rect x={-3} y={2} width={6} height={8} fill={secondary} />
          <rect x={-8} y={10} width={16} height={5} rx={2} fill={secondary} />
        </g>
      );
    case 'coffee':
      return (
        <g transform="translate(152 108)">
          <rect x={-10} y={-12} width={20} height={22} rx={4} fill={primary} stroke={accent} strokeWidth={2} />
          <path d="M10 -7 C16 -7, 16 4, 10 4" fill="none" stroke={accent} strokeWidth={2.5} />
          <ellipse cx={0} cy={-10} rx={8} ry={3} fill={secondary} />
        </g>
      );
    case 'flag':
      return (
        <g transform="translate(152 94)">
          <line x1={-4} y1={-22} x2={-4} y2={24} stroke={accent} strokeWidth={3} strokeLinecap="round" />
          <path d="M-2 -20 L22 -12 L-2 -2 Z" fill={primary} stroke={secondary} strokeWidth={2} strokeLinejoin="round" />
        </g>
      );
    case 'trumpet':
      return (
        <g transform="translate(156 102) rotate(-18)">
          <rect x={-16} y={-4} width={24} height={8} rx={3} fill={primary} stroke={secondary} strokeWidth={2} />
          <path d="M6 -4 L18 -14 L18 14 L6 4 Z" fill={primary} stroke={secondary} strokeWidth={2} strokeLinejoin="round" />
          <circle cx={-6} cy={-6} r={2.5} fill={accent} />
          <circle cx={0} cy={-6} r={2.5} fill={accent} />
        </g>
      );
    case 'bell':
      return (
        <g transform="translate(154 102)">
          <path d="M0 -18 C-10 -18 -12 -6 -12 4 L-15 8 H15 L12 4 C12 -6 10 -18 0 -18 Z" fill={primary} stroke={secondary} strokeWidth={2} />
          <circle cx={0} cy={11} r={4} fill={secondary} />
        </g>
      );
    case 'book':
      return (
        <g transform="translate(152 108) rotate(8)">
          <rect x={-12} y={-15} width={24} height={28} rx={3} fill={primary} stroke={secondary} strokeWidth={2} />
          <line x1={-6} y1={-15} x2={-6} y2={13} stroke={accent} strokeWidth={2} />
          <line x1={0} y1={-4} x2={8} y2={-4} stroke={accent} strokeWidth={2} />
        </g>
      );
    case 'wand':
      return (
        <g transform="translate(154 102) rotate(20)">
          <line x1={0} y1={-12} x2={0} y2={22} stroke={primary} strokeWidth={4} strokeLinecap="round" />
          <polygon points="0,-24 3,-16 11,-16 5,-11 7,-3 0,-8 -7,-3 -5,-11 -11,-16 -3,-16" fill={secondary} />
        </g>
      );
    case 'flashlight':
      return (
        <g transform="translate(154 102) rotate(-20)">
          <rect x={-6} y={-14} width={12} height={26} rx={3} fill={primary} />
          <rect x={-8} y={-18} width={16} height={6} rx={2} fill={accent} />
          <polygon points="-8,-18 -16,-30 16,-30 8,-18" fill={secondary} opacity={0.45} />
        </g>
      );
    case 'balloon':
      return (
        <g transform="translate(160 88)">
          <line x1={0} y1={4} x2={-6} y2={34} stroke={accent} strokeWidth={2} />
          <path d="M0 -8 c-6 -10 -18 -4 -18 5 c0 9 18 18 18 18 s18 -9 18 -18 c0 -9 -12 -15 -18 -5 z" fill={primary} />
          <circle cx={-6} cy={-6} r={3} fill={secondary} />
        </g>
      );
    default:
      return null;
  }
}

export function BitBotMascot({
  loadout = DEFAULT_MASCOT_LOADOUT,
  size = 160,
  waving = false,
  happy = false,
  floating = false,
  interactive = false,
  onTap,
  className = '',
}: BitBotMascotProps) {
  const [burst, setBurst] = useState(false);

  const skin = MASCOT_ITEMS_BY_ID[loadout.warna] ?? MASCOT_ITEMS_BY_ID['skin-classic-white'];
  const hat = MASCOT_ITEMS_BY_ID[loadout.topi];
  const eye = MASCOT_ITEMS_BY_ID[loadout.kacamata];
  const body = MASCOT_ITEMS_BY_ID[loadout.pakaian];
  const prop = MASCOT_ITEMS_BY_ID[loadout.tangan];
  const bg = MASCOT_ITEMS_BY_ID[loadout.latar];

  const isDarkSkin = skin.id === 'skin-obsidian' || skin.id === 'skin-midnight';
  const strokeMain = isDarkSkin ? '#0F172A' : '#334155';
  const faceScreen = isDarkSkin ? '#020617' : '#100F3E';

  const handleClick = () => {
    if (!interactive && !onTap) return;
    setBurst(true);
    window.setTimeout(() => setBurst(false), 650);
    onTap?.();
  };

  const inner = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className={`select-none overflow-visible ${floating ? 'bitbot-float' : ''} ${burst ? 'bitbot-hop' : ''}`}
      role="img"
      aria-label="Maskot BitBot PLC QUEST"
    >
      {/* Layer 1: Aura / Background */}
      {renderBackground(bg)}

      {/* Sparkle burst on interactive tap */}
      {burst && (
        <g fill="#FFC800">
          <path d="M24 38 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4 z" />
          <path d="M174 34 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 z" fill="#58CC02" />
          <circle cx={42} cy={166} r={5} fill="#1CB0F6" />
          <circle cx={162} cy={160} r={5} fill="#FF4B4B" />
        </g>
      )}

      {/* Top Antenna (hidden if dual-antenna hat) */}
      {hat?.shape !== 'twin_antenna' && (
        <g>
          <line x1={100} y1={56} x2={100} y2={38} stroke={strokeMain} strokeWidth={4} strokeLinecap="round" />
          <circle cx={100} cy={34} r={6} fill={skin.accent} stroke={strokeMain} strokeWidth={2.5} />
        </g>
      )}

      {/* Left Arm (waving animated arm!) */}
      <g className={waving || burst ? 'bitbot-wave' : ''} style={{ transformOrigin: '54px 128px' }}>
        <rect x={32} y={114} width={22} height={14} rx={7} fill={skin.secondary} stroke={strokeMain} strokeWidth={3} transform="rotate(-24 44 121)" />
        <circle cx={29} cy={112} r={8} fill={skin.primary} stroke={strokeMain} strokeWidth={3} />
      </g>

      {/* Right Arm */}
      <g>
        <rect x={144} y={114} width={22} height={14} rx={7} fill={skin.secondary} stroke={strokeMain} strokeWidth={3} transform="rotate(24 155 121)" />
        <circle cx={170} cy={112} r={8} fill={skin.primary} stroke={strokeMain} strokeWidth={3} />
      </g>

      {/* Feet */}
      <rect x={70} y={164} width={22} height={16} rx={8} fill={skin.secondary} stroke={strokeMain} strokeWidth={3} />
      <rect x={108} y={164} width={22} height={16} rx={8} fill={skin.secondary} stroke={strokeMain} strokeWidth={3} />

      {/* Main Chassis Body */}
      <rect x={56} y={122} width={88} height={48} rx={20} fill={skin.primary} stroke={strokeMain} strokeWidth={3.5} />
      {/* Mini PLC I/O LEDs on chest (when no full jacket covering it) */}
      {(!body || body.shape === 'none' || body.shape === 'tie' || body.shape === 'bowtie' || body.shape === 'scarf') && (
        <g>
          <circle cx={82} cy={150} r={3.5} fill="#58CC02" />
          <circle cx={94} cy={150} r={3.5} fill="#1CB0F6" />
          <circle cx={106} cy={150} r={3.5} fill="#FFC800" />
          <circle cx={118} cy={150} r={3.5} fill="#58CC02" />
        </g>
      )}

      {/* Layer 2: Clothing */}
      {renderBodywear(body)}

      {/* Head Chassis */}
      <rect x={52} y={56} width={96} height={72} rx={28} fill={skin.primary} stroke={strokeMain} strokeWidth={3.5} />
      {/* Ear Side Pods */}
      <rect x={44} y={82} width={10} height={22} rx={5} fill={skin.secondary} stroke={strokeMain} strokeWidth={2.5} />
      <rect x={146} y={82} width={10} height={22} rx={5} fill={skin.secondary} stroke={strokeMain} strokeWidth={2.5} />

      {/* Expressive Face Screen */}
      <rect x={63} y={69} width={74} height={46} rx={16} fill={faceScreen} />

      {/* Eyes (blinking animation) */}
      <g className="bitbot-blink" style={{ transformOrigin: '100px 92px' }}>
        {happy || burst ? (
          <g fill="none" stroke="#58CC02" strokeWidth={4} strokeLinecap="round">
            <path d="M74 93 Q82 83 90 93" />
            <path d="M110 93 Q118 83 126 93" />
          </g>
        ) : (
          <g>
            <circle cx={82} cy={90} r={7} fill="#58CC02" />
            <circle cx={118} cy={90} r={7} fill="#58CC02" />
            <circle cx={84.5} cy={87.5} r={2.5} fill="#FFFFFF" />
            <circle cx={120.5} cy={87.5} r={2.5} fill="#FFFFFF" />
          </g>
        )}
      </g>

      {/* Cute Smile + Rosy LED Cheeks */}
      <path d="M90 103 Q100 111 110 103" fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
      <circle cx={72} cy={101} r={3.5} fill="#FF8FAB" opacity={0.7} />
      <circle cx={128} cy={101} r={3.5} fill="#FF8FAB" opacity={0.7} />

      {/* Layer 3: Eyewear */}
      {renderEyewear(eye)}

      {/* Layer 4: Hat / Helmet */}
      {renderHat(hat)}

      {/* Layer 5: Hand Tool / Prop */}
      {renderProp(prop)}
    </svg>
  );

  if (interactive || onTap) {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label="Sapa BitBot"
        className={`inline-flex items-center justify-center bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#58CC02] rounded-full transition-transform active:scale-95 ${className}`}
      >
        {inner}
      </button>
    );
  }

  return <div className={`inline-flex items-center justify-center ${className}`}>{inner}</div>;
}
