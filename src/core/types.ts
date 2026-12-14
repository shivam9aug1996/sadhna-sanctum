export type MalaMaterial =
  | 'rudraksha'
  | 'tulsi'
  | 'chandan'
  | 'raktachandan'
  | 'sphatik'
  | 'kamalgatta';

export type PracticeModeId = 'tap-bead' | 'vachika-voice' | 'prana-breath' | 'likhita-ink';

export interface DeityThemeConfig {
  id: string;
  name: string;
  nameHi: string;
  defaultMantraHi: string;
  defaultMantraEn: string;
  defaultMaterial: MalaMaterial;
  defaultTarget: number;
  palette: {
    bgTop: string;
    bgBottom: string;
    auraGlow: string;
    accentGold: string;
    mandalaStroke: string;
    textPrimary: string;
    textMuted: string;
  };
  popularMantras: Array<{ hi: string; en: string }>;
}

export interface DailyRecord {
  date: string;
  totalBeads: number;
  completedMalas: number;
  byMantra: Record<string, number>;
}

export interface PracticeModeProps {
  onIncrement: () => void;
  material: MalaMaterial;
  theme: DeityThemeConfig;
  currentBeadInRound: number;
  targetPerRound: number;
  isPaused: boolean;
}
