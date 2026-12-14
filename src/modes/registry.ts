import type { ComponentType } from 'react';
import type { PracticeModeId, PracticeModeProps } from '../core/types';
import { TapMalaMode } from './tap-bead/TapMalaMode';

export interface RegisteredMode {
  id: PracticeModeId;
  labelEn: string;
  labelHi: string;
  phase: 1 | 2 | 3;
  enabled: boolean;
  component: ComponentType<PracticeModeProps>;
}

const ComingSoonStub: ComponentType<PracticeModeProps> = () => null;

export const MODE_REGISTRY: RegisteredMode[] = [
  {
    id: 'tap-bead',
    labelEn: 'Mala',
    labelHi: 'माला',
    phase: 1,
    enabled: true,
    component: TapMalaMode,
  },
  {
    id: 'vachika-voice',
    labelEn: 'Voice',
    labelHi: 'वाचिक',
    phase: 2,
    enabled: false,
    component: ComingSoonStub,
  },
  {
    id: 'prana-breath',
    labelEn: 'Breath',
    labelHi: 'प्राण',
    phase: 2,
    enabled: false,
    component: ComingSoonStub,
  },
  {
    id: 'likhita-ink',
    labelEn: 'Write',
    labelHi: 'लिखित',
    phase: 3,
    enabled: false,
    component: ComingSoonStub,
  },
];

export const getEnabledModes = () => MODE_REGISTRY.filter((mode) => mode.enabled);
