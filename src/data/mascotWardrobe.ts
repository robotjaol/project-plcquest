import type { MascotCategory, MascotItem, MascotLoadout } from '../types/mascot';

export const MASCOT_CATEGORIES: Array<{ id: MascotCategory; label: string }> = [
  { id: 'topi', label: 'Topi & Helm' },
  { id: 'kacamata', label: 'Kacamata' },
  { id: 'pakaian', label: 'Pakaian' },
  { id: 'warna', label: 'Warna' },
  { id: 'tangan', label: 'Alat Tangan' },
  { id: 'latar', label: 'Aura' },
];

/**
 * 108 distinct, genuinely rendered SVG wardrobe items (18 per category × 6 categories).
 * Every item uses a distinct shape + curated palette so BitBot feels alive and personal.
 */
export const MASCOT_WARDROBE: MascotItem[] = [
  // ── 1. TOPI & HELM (18 items) ──────────────────────────────────────────────
  { id: 'hat-none', name: 'Tanpa Topi', category: 'topi', tier: 'Klasik', shape: 'none', primary: 'transparent', secondary: 'transparent', accent: 'transparent' },
  { id: 'hat-hardhat-yellow', name: 'Helm Proyek Kuning', category: 'topi', tier: 'Teknisi', shape: 'hardhat', primary: '#FFC800', secondary: '#D9AA00', accent: '#FFF3B0' },
  { id: 'hat-hardhat-white', name: 'Helm Engineer Putih', category: 'topi', tier: 'Teknisi', shape: 'hardhat', primary: '#F8FAFC', secondary: '#CBD5E1', accent: '#1CB0F6' },
  { id: 'hat-hardhat-blue', name: 'Helm Teknisi Biru', category: 'topi', tier: 'Teknisi', shape: 'hardhat', primary: '#1CB0F6', secondary: '#0284C7', accent: '#BAE6FD' },
  { id: 'hat-hardhat-red', name: 'Helm Safety Merah', category: 'topi', tier: 'Teknisi', shape: 'hardhat', primary: '#FF4B4B', secondary: '#CC3C3C', accent: '#FECACA' },
  { id: 'hat-hardhat-green', name: 'Helm Supervisor Hijau', category: 'topi', tier: 'Teknisi', shape: 'hardhat', primary: '#58CC02', secondary: '#4BB200', accent: '#DCFCE7' },
  { id: 'hat-crown-gold', name: 'Mahkota Juara', category: 'topi', tier: 'Legendaris', shape: 'crown', primary: '#FFC800', secondary: '#D97706', accent: '#FF4B4B' },
  { id: 'hat-grad-cap', name: 'Topi Wisuda PLC', category: 'topi', tier: 'Legendaris', shape: 'grad', primary: '#100F3E', secondary: '#1E293B', accent: '#FFC800' },
  { id: 'hat-beanie-green', name: 'Beanie Matcha', category: 'topi', tier: 'Klasik', shape: 'beanie', primary: '#58CC02', secondary: '#4BB200', accent: '#FFFFFF' },
  { id: 'hat-beanie-navy', name: 'Beanie Night Owl', category: 'topi', tier: 'Klasik', shape: 'beanie', primary: '#1E3A8A', secondary: '#100F3E', accent: '#1CB0F6' },
  { id: 'hat-cap-red', name: 'Topi Baseball Merah', category: 'topi', tier: 'Klasik', shape: 'cap', primary: '#FF4B4B', secondary: '#B91C1C', accent: '#FFFFFF' },
  { id: 'hat-cap-sky', name: 'Topi Baseball Langit', category: 'topi', tier: 'Klasik', shape: 'cap', primary: '#1CB0F6', secondary: '#0284C7', accent: '#FFFFFF' },
  { id: 'hat-headphones', name: 'Headphone Studio', category: 'topi', tier: 'Teknisi', shape: 'headphones', primary: '#1E293B', secondary: '#1CB0F6', accent: '#58CC02' },
  { id: 'hat-halo', name: 'Halo Jenius', category: 'topi', tier: 'Legendaris', shape: 'halo', primary: '#FFC800', secondary: '#FEF08A', accent: '#FFFFFF' },
  { id: 'hat-beret', name: 'Beret Desainer', category: 'topi', tier: 'Klasik', shape: 'beret', primary: '#CE82FF', secondary: '#9333EA', accent: '#F3E8FF' },
  { id: 'hat-wizard', name: 'Topi Penyihir Kode', category: 'topi', tier: 'Legendaris', shape: 'wizard', primary: '#312E81', secondary: '#100F3E', accent: '#FFC800' },
  { id: 'hat-chef', name: 'Topi Koki Logika', category: 'topi', tier: 'Klasik', shape: 'chef', primary: '#FFFFFF', secondary: '#E2E8F0', accent: '#94A3B8' },
  { id: 'hat-antenna-twin', name: 'Antena Dual Emas', category: 'topi', tier: 'Legendaris', shape: 'twin_antenna', primary: '#FFC800', secondary: '#D97706', accent: '#58CC02' },

  // ── 2. KACAMATA (18 items) ─────────────────────────────────────────────────
  { id: 'eye-none', name: 'Mata Polos', category: 'kacamata', tier: 'Klasik', shape: 'none', primary: 'transparent', secondary: 'transparent', accent: 'transparent' },
  { id: 'eye-round-black', name: 'Kacamata Bulat', category: 'kacamata', tier: 'Klasik', shape: 'round', primary: '#1E293B', secondary: '#E0F2FE', accent: '#FFFFFF' },
  { id: 'eye-round-gold', name: 'Bulat Bingkai Emas', category: 'kacamata', tier: 'Legendaris', shape: 'round', primary: '#D9AA00', secondary: '#FEF9C3', accent: '#FFFFFF' },
  { id: 'eye-goggles-clear', name: 'Safety Goggles Lab', category: 'kacamata', tier: 'Teknisi', shape: 'goggles', primary: '#64748B', secondary: '#BAE6FD', accent: '#FFFFFF' },
  { id: 'eye-goggles-amber', name: 'Goggles Las Amber', category: 'kacamata', tier: 'Teknisi', shape: 'goggles', primary: '#475569', secondary: '#F59E0B', accent: '#FEF3C7' },
  { id: 'eye-shades-dark', name: 'Sunglasses Hitam', category: 'kacamata', tier: 'Klasik', shape: 'shades', primary: '#0F172A', secondary: '#1E293B', accent: '#38BDF8' },
  { id: 'eye-shades-neon', name: 'Sunglasses Lime', category: 'kacamata', tier: 'Klasik', shape: 'shades', primary: '#58CC02', secondary: '#100F3E', accent: '#BBF7D0' },
  { id: 'eye-visor-cyan', name: 'Visor LED Sian', category: 'kacamata', tier: 'Legendaris', shape: 'visor', primary: '#100F3E', secondary: '#06B6D4', accent: '#A5F3FC' },
  { id: 'eye-visor-pink', name: 'Visor Cyber Pink', category: 'kacamata', tier: 'Legendaris', shape: 'visor', primary: '#100F3E', secondary: '#EC4899', accent: '#FBCFE8' },
  { id: 'eye-visor-green', name: 'Visor Matrix Hijau', category: 'kacamata', tier: 'Legendaris', shape: 'visor', primary: '#064E3B', secondary: '#58CC02', accent: '#DCFCE7' },
  { id: 'eye-heart-red', name: 'Kacamata Hati', category: 'kacamata', tier: 'Klasik', shape: 'heart', primary: '#FF4B4B', secondary: '#FCA5A5', accent: '#FFFFFF' },
  { id: 'eye-star-gold', name: 'Kacamata Bintang', category: 'kacamata', tier: 'Legendaris', shape: 'star', primary: '#FFC800', secondary: '#FEF08A', accent: '#D97706' },
  { id: 'eye-monocle', name: 'Monokel Detektif', category: 'kacamata', tier: 'Legendaris', shape: 'monocle', primary: '#D9AA00', secondary: '#E0F2FE', accent: '#FDE047' },
  { id: 'eye-pixel', name: 'Kacamata Pixel', category: 'kacamata', tier: 'Klasik', shape: 'pixel', primary: '#0F172A', secondary: '#334155', accent: '#FFFFFF' },
  { id: 'eye-square-blue', name: 'Frame Kotak Biru', category: 'kacamata', tier: 'Klasik', shape: 'square', primary: '#0284C7', secondary: '#E0F2FE', accent: '#FFFFFF' },
  { id: 'eye-square-coral', name: 'Frame Kotak Koral', category: 'kacamata', tier: 'Klasik', shape: 'square', primary: '#F97316', secondary: '#FFEDD5', accent: '#FFFFFF' },
  { id: 'eye-vr-white', name: 'Headset VR AR', category: 'kacamata', tier: 'Teknisi', shape: 'vr', primary: '#F1F5F9', secondary: '#100F3E', accent: '#1CB0F6' },
  { id: 'eye-3d', name: 'Kacamata 3D Retro', category: 'kacamata', tier: 'Klasik', shape: 'glasses3d', primary: '#FFFFFF', secondary: '#FF4B4B', accent: '#1CB0F6' },

  // ── 3. PAKAIAN (18 items) ──────────────────────────────────────────────────
  { id: 'body-none', name: 'Tanpa Jaket', category: 'pakaian', tier: 'Klasik', shape: 'none', primary: 'transparent', secondary: 'transparent', accent: 'transparent' },
  { id: 'body-hivis-orange', name: 'Rompi High-Vis Oranye', category: 'pakaian', tier: 'Teknisi', shape: 'vest', primary: '#FF9600', secondary: '#EA580C', accent: '#FEF08A' },
  { id: 'body-hivis-lime', name: 'Rompi High-Vis Lime', category: 'pakaian', tier: 'Teknisi', shape: 'vest', primary: '#A3E635', secondary: '#65A30D', accent: '#FFFFFF' },
  { id: 'body-lab-coat', name: 'Jas Lab Insinyur', category: 'pakaian', tier: 'Teknisi', shape: 'coat', primary: '#FFFFFF', secondary: '#CBD5E1', accent: '#1CB0F6' },
  { id: 'body-hoodie-green', name: 'Hoodie Hijau Duo', category: 'pakaian', tier: 'Klasik', shape: 'hoodie', primary: '#58CC02', secondary: '#4BB200', accent: '#FFFFFF' },
  { id: 'body-hoodie-navy', name: 'Hoodie Midnight', category: 'pakaian', tier: 'Klasik', shape: 'hoodie', primary: '#100F3E', secondary: '#1E293B', accent: '#1CB0F6' },
  { id: 'body-hoodie-purple', name: 'Hoodie Violet', category: 'pakaian', tier: 'Klasik', shape: 'hoodie', primary: '#A855F7', secondary: '#7E22CE', accent: '#F3E8FF' },
  { id: 'body-tie-red', name: 'Dasi Eksekutif Merah', category: 'pakaian', tier: 'Klasik', shape: 'tie', primary: '#FF4B4B', secondary: '#B91C1C', accent: '#FFFFFF' },
  { id: 'body-tie-blue', name: 'Dasi Eksekutif Biru', category: 'pakaian', tier: 'Klasik', shape: 'tie', primary: '#1CB0F6', secondary: '#0284C7', accent: '#FFFFFF' },
  { id: 'body-bowtie-gold', name: 'Dasi Kupu Emas', category: 'pakaian', tier: 'Legendaris', shape: 'bowtie', primary: '#FFC800', secondary: '#D97706', accent: '#FEF08A' },
  { id: 'body-bowtie-pink', name: 'Dasi Kupu Rose', category: 'pakaian', tier: 'Klasik', shape: 'bowtie', primary: '#EC4899', secondary: '#BE185D', accent: '#FCE7F3' },
  { id: 'body-scarf-red', name: 'Syal Musim Dingin', category: 'pakaian', tier: 'Klasik', shape: 'scarf', primary: '#FF4B4B', secondary: '#DC2626', accent: '#FEF08A' },
  { id: 'body-scarf-sky', name: 'Syal Langit', category: 'pakaian', tier: 'Klasik', shape: 'scarf', primary: '#1CB0F6', secondary: '#0284C7', accent: '#FFFFFF' },
  { id: 'body-cape-hero', name: 'Jubah Pahlawan PLC', category: 'pakaian', tier: 'Legendaris', shape: 'cape', primary: '#FF4B4B', secondary: '#B91C1C', accent: '#FFC800' },
  { id: 'body-cape-royal', name: 'Jubah Kerajaan', category: 'pakaian', tier: 'Legendaris', shape: 'cape', primary: '#4F46E5', secondary: '#312E81', accent: '#FFC800' },
  { id: 'body-overall-denim', name: 'Overall Mekanik', category: 'pakaian', tier: 'Teknisi', shape: 'overall', primary: '#2563EB', secondary: '#1D4ED8', accent: '#FFC800' },
  { id: 'body-apron-brown', name: 'Celemek Bengkel', category: 'pakaian', tier: 'Teknisi', shape: 'overall', primary: '#B45309', secondary: '#78350F', accent: '#FDE68A' },
  { id: 'body-armor-cyber', name: 'Armor Robot Cyber', category: 'pakaian', tier: 'Legendaris', shape: 'vest', primary: '#334155', secondary: '#0F172A', accent: '#38BDF8' },

  // ── 4. WARNA CHASSIS (18 items) ────────────────────────────────────────────
  { id: 'skin-classic-white', name: 'Putih Keramik', category: 'warna', tier: 'Klasik', shape: 'skin', primary: '#FFFFFF', secondary: '#E2E8F0', accent: '#58CC02' },
  { id: 'skin-mint-fresh', name: 'Mint Segar', category: 'warna', tier: 'Klasik', shape: 'skin', primary: '#DCFCE7', secondary: '#86EFAC', accent: '#16A34A' },
  { id: 'skin-sky-cloud', name: 'Biru Awan', category: 'warna', tier: 'Klasik', shape: 'skin', primary: '#E0F2FE', secondary: '#7DD3FC', accent: '#0284C7' },
  { id: 'skin-solar-gold', name: 'Emas Surya', category: 'warna', tier: 'Legendaris', shape: 'skin', primary: '#FEF08A', secondary: '#FACC15', accent: '#B45309' },
  { id: 'skin-coral-rose', name: 'Koral Lembut', category: 'warna', tier: 'Klasik', shape: 'skin', primary: '#FFE4E6', secondary: '#FDA4AF', accent: '#E11D48' },
  { id: 'skin-lavender', name: 'Lavender Pastel', category: 'warna', tier: 'Klasik', shape: 'skin', primary: '#F3E8FF', secondary: '#D8B4FE', accent: '#9333EA' },
  { id: 'skin-peach', name: 'Peach Hangat', category: 'warna', tier: 'Klasik', shape: 'skin', primary: '#FFEDD5', secondary: '#FDBA74', accent: '#EA580C' },
  { id: 'skin-titanium', name: 'Titanium Industri', category: 'warna', tier: 'Teknisi', shape: 'skin', primary: '#E2E8F0', secondary: '#94A3B8', accent: '#1CB0F6' },
  { id: 'skin-obsidian', name: 'Hitam Matte', category: 'warna', tier: 'Legendaris', shape: 'skin', primary: '#334155', secondary: '#1E293B', accent: '#58CC02' },
  { id: 'skin-midnight', name: 'Midnight Blue', category: 'warna', tier: 'Legendaris', shape: 'skin', primary: '#1E293B', secondary: '#100F3E', accent: '#FFC800' },
  { id: 'skin-matcha', name: 'Matcha Sage', category: 'warna', tier: 'Klasik', shape: 'skin', primary: '#D9F99D', secondary: '#A3E635', accent: '#4D7C0F' },
  { id: 'skin-arctic', name: 'Es Arktik', category: 'warna', tier: 'Klasik', shape: 'skin', primary: '#ECFEFF', secondary: '#67E8F9', accent: '#0891B2' },
  { id: 'skin-copper', name: 'Tembaga Panel', category: 'warna', tier: 'Teknisi', shape: 'skin', primary: '#FED7AA', secondary: '#EA580C', accent: '#7C2D12' },
  { id: 'skin-champagne', name: 'Champagne', category: 'warna', tier: 'Legendaris', shape: 'skin', primary: '#FEF3C7', secondary: '#FCD34D', accent: '#92400E' },
  { id: 'skin-indigo', name: 'Royal Indigo', category: 'warna', tier: 'Teknisi', shape: 'skin', primary: '#E0E7FF', secondary: '#818CF8', accent: '#4338CA' },
  { id: 'skin-lime-duo', name: 'Hijau Juara', category: 'warna', tier: 'Legendaris', shape: 'skin', primary: '#BBF7D0', secondary: '#58CC02', accent: '#14532D' },
  { id: 'skin-steel-blue', name: 'Baja Biru', category: 'warna', tier: 'Teknisi', shape: 'skin', primary: '#DBEAFE', secondary: '#60A5FA', accent: '#1D4ED8' },
  { id: 'skin-rose-gold', name: 'Rose Gold', category: 'warna', tier: 'Legendaris', shape: 'skin', primary: '#FCE7F3', secondary: '#F472B6', accent: '#9D174D' },

  // ── 5. ALAT TANGAN (18 items) ──────────────────────────────────────────────
  { id: 'prop-none', name: 'Tangan Kosong', category: 'tangan', tier: 'Klasik', shape: 'none', primary: 'transparent', secondary: 'transparent', accent: 'transparent' },
  { id: 'prop-screwdriver', name: 'Obeng Presisi', category: 'tangan', tier: 'Teknisi', shape: 'screwdriver', primary: '#FF9600', secondary: '#94A3B8', accent: '#100F3E' },
  { id: 'prop-wrench', name: 'Kunci Pas Baja', category: 'tangan', tier: 'Teknisi', shape: 'wrench', primary: '#94A3B8', secondary: '#475569', accent: '#E2E8F0' },
  { id: 'prop-multimeter', name: 'Multimeter Digital', category: 'tangan', tier: 'Teknisi', shape: 'multimeter', primary: '#FFC800', secondary: '#1E293B', accent: '#58CC02' },
  { id: 'prop-tablet', name: 'Tablet SCADA', category: 'tangan', tier: 'Teknisi', shape: 'tablet', primary: '#334155', secondary: '#1CB0F6', accent: '#E0F2FE' },
  { id: 'prop-bulb', name: 'Bohlam Ide', category: 'tangan', tier: 'Klasik', shape: 'bulb', primary: '#FFC800', secondary: '#FEF08A', accent: '#64748B' },
  { id: 'prop-trophy', name: 'Piala Juara', category: 'tangan', tier: 'Legendaris', shape: 'trophy', primary: '#FFC800', secondary: '#D97706', accent: '#FFFBEB' },
  { id: 'prop-coffee', name: 'Kopi Shift Malam', category: 'tangan', tier: 'Klasik', shape: 'coffee', primary: '#FFFFFF', secondary: '#92400E', accent: '#CBD5E1' },
  { id: 'prop-flag-green', name: 'Bendera Finish', category: 'tangan', tier: 'Klasik', shape: 'flag', primary: '#58CC02', secondary: '#4BB200', accent: '#94A3B8' },
  { id: 'prop-flag-blue', name: 'Bendera PLC Pro', category: 'tangan', tier: 'Teknisi', shape: 'flag', primary: '#1CB0F6', secondary: '#0284C7', accent: '#94A3B8' },
  { id: 'prop-trumpet', name: 'Terompet Pesta', category: 'tangan', tier: 'Legendaris', shape: 'trumpet', primary: '#FFC800', secondary: '#D97706', accent: '#FF4B4B' },
  { id: 'prop-bell', name: 'Lonceng Emas', category: 'tangan', tier: 'Legendaris', shape: 'bell', primary: '#FFC800', secondary: '#D97706', accent: '#FEF08A' },
  { id: 'prop-book', name: 'Manual IEC 61131', category: 'tangan', tier: 'Teknisi', shape: 'book', primary: '#1CB0F6', secondary: '#0284C7', accent: '#FFFFFF' },
  { id: 'prop-wand', name: 'Tongkat Bintang', category: 'tangan', tier: 'Legendaris', shape: 'wand', primary: '#CE82FF', secondary: '#FFC800', accent: '#FEF08A' },
  { id: 'prop-flashlight', name: 'Senter Inspeksi', category: 'tangan', tier: 'Teknisi', shape: 'flashlight', primary: '#334155', secondary: '#FEF08A', accent: '#FF9600' },
  { id: 'prop-bolt', name: 'Baut Emas', category: 'tangan', tier: 'Klasik', shape: 'wrench', primary: '#F59E0B', secondary: '#B45309', accent: '#FEF3C7' },
  { id: 'prop-heart-balloon', name: 'Balon Hati', category: 'tangan', tier: 'Klasik', shape: 'balloon', primary: '#FF4B4B', secondary: '#FCA5A5', accent: '#94A3B8' },
  { id: 'prop-star-badge', name: 'Bintang Energi', category: 'tangan', tier: 'Legendaris', shape: 'wand', primary: '#58CC02', secondary: '#FFC800', accent: '#FFFFFF' },

  // ── 6. AURA & LATAR (18 items) ─────────────────────────────────────────────
  { id: 'bg-clean-none', name: 'Polos Bersih', category: 'latar', tier: 'Klasik', shape: 'none', primary: 'transparent', secondary: 'transparent', accent: 'transparent' },
  { id: 'bg-aura-green', name: 'Aura Hijau Energi', category: 'latar', tier: 'Klasik', shape: 'glow', primary: '#DCFCE7', secondary: '#58CC02', accent: '#BBF7D0' },
  { id: 'bg-aura-blue', name: 'Aura Biru Fokus', category: 'latar', tier: 'Klasik', shape: 'glow', primary: '#E0F2FE', secondary: '#1CB0F6', accent: '#BAE6FD' },
  { id: 'bg-aura-gold', name: 'Aura Emas Juara', category: 'latar', tier: 'Legendaris', shape: 'glow', primary: '#FEF9C3', secondary: '#FFC800', accent: '#FDE047' },
  { id: 'bg-aura-purple', name: 'Aura Violet', category: 'latar', tier: 'Klasik', shape: 'glow', primary: '#F3E8FF', secondary: '#CE82FF', accent: '#E9D5FF' },
  { id: 'bg-aura-coral', name: 'Aura Hangat', category: 'latar', tier: 'Klasik', shape: 'glow', primary: '#FFEDD5', secondary: '#FF9600', accent: '#FED7AA' },
  { id: 'bg-stars-gold', name: 'Bintang Berkelip', category: 'latar', tier: 'Legendaris', shape: 'stars', primary: '#FFC800', secondary: '#FDE047', accent: '#FF9600' },
  { id: 'bg-stars-cyan', name: 'Bintang Kristal', category: 'latar', tier: 'Teknisi', shape: 'stars', primary: '#1CB0F6', secondary: '#BAE6FD', accent: '#38BDF8' },
  { id: 'bg-ring-circuit', name: 'Cincin Sirkuit', category: 'latar', tier: 'Teknisi', shape: 'ring', primary: '#58CC02', secondary: '#1CB0F6', accent: '#DCFCE7' },
  { id: 'bg-ring-radar', name: 'Cincin Radar', category: 'latar', tier: 'Teknisi', shape: 'ring', primary: '#0284C7', secondary: '#38BDF8', accent: '#E0F2FE' },
  { id: 'bg-confetti', name: 'Konfeti Perayaan', category: 'latar', tier: 'Legendaris', shape: 'confetti', primary: '#FF4B4B', secondary: '#FFC800', accent: '#58CC02' },
  { id: 'bg-sparks-yellow', name: 'Percikan Listrik', category: 'latar', tier: 'Teknisi', shape: 'sparks', primary: '#FFC800', secondary: '#FF9600', accent: '#1CB0F6' },
  { id: 'bg-hearts', name: 'Hati Melayang', category: 'latar', tier: 'Klasik', shape: 'hearts', primary: '#FF4B4B', secondary: '#FDA4AF', accent: '#FFE4E6' },
  { id: 'bg-bubbles', name: 'Gelembung Biru', category: 'latar', tier: 'Klasik', shape: 'bubbles', primary: '#BAE6FD', secondary: '#38BDF8', accent: '#E0F2FE' },
  { id: 'bg-sunburst', name: 'Sinar Mentari', category: 'latar', tier: 'Legendaris', shape: 'sunburst', primary: '#FEF08A', secondary: '#FACC15', accent: '#FFFFFF' },
  { id: 'bg-grid', name: 'Grid Blueprint', category: 'latar', tier: 'Teknisi', shape: 'grid', primary: '#E0F2FE', secondary: '#7DD3FC', accent: '#0284C7' },
  { id: 'bg-orbit', name: 'Orbit Atom', category: 'latar', tier: 'Legendaris', shape: 'orbit', primary: '#1CB0F6', secondary: '#58CC02', accent: '#FFC800' },
  { id: 'bg-sakura', name: 'Kelopak Sakura', category: 'latar', tier: 'Klasik', shape: 'bubbles', primary: '#FBCFE8', secondary: '#F472B6', accent: '#FCE7F3' },
];

export const MASCOT_ITEMS_BY_ID: Record<string, MascotItem> = Object.fromEntries(
  MASCOT_WARDROBE.map((item) => [item.id, item])
);

export function getRandomLoadout(): MascotLoadout {
  const pick = (cat: MascotCategory) => {
    const pool = MASCOT_WARDROBE.filter((i) => i.category === cat);
    return pool[Math.floor(Math.random() * pool.length)].id;
  };
  return {
    topi: pick('topi'),
    kacamata: pick('kacamata'),
    pakaian: pick('pakaian'),
    warna: pick('warna'),
    tangan: pick('tangan'),
    latar: pick('latar'),
  };
}
