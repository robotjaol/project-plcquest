export type MascotCategory =
  | 'topi'
  | 'kacamata'
  | 'pakaian'
  | 'warna'
  | 'tangan'
  | 'latar';

export type MascotTier = 'Klasik' | 'Teknisi' | 'Legendaris';

export interface MascotItem {
  id: string;
  name: string;
  category: MascotCategory;
  tier: MascotTier;
  shape: string;
  primary: string;
  secondary: string;
  accent: string;
}

export interface MascotLoadout {
  topi: string;
  kacamata: string;
  pakaian: string;
  warna: string;
  tangan: string;
  latar: string;
}

export const DEFAULT_MASCOT_LOADOUT: MascotLoadout = {
  topi: 'hat-hardhat-yellow',
  kacamata: 'eye-none',
  pakaian: 'body-hivis-orange',
  warna: 'skin-classic-white',
  tangan: 'prop-screwdriver',
  latar: 'bg-clean-none',
};
