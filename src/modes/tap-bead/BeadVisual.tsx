import React from 'react';
import Svg, {
  Circle,
  Defs,
  RadialGradient,
  Stop,
  Path,
  G,
  Ellipse,
} from 'react-native-svg';
import type { MalaMaterial } from '../../core/types';

interface BeadVisualProps {
  material: MalaMaterial;
  size: number;
  seedIndex: number;
  isSumeru?: boolean;
  accentGold?: string;
}

const MATERIAL_STYLES: Record<
  MalaMaterial,
  { highlight: string; base: string; shadow: string; groove: string }
> = {
  rudraksha: {
    highlight: '#D38B5D',
    base: '#9A5634',
    shadow: '#3A190B',
    groove: '#230D04',
  },
  tulsi: {
    highlight: '#F3DEC0',
    base: '#C8A275',
    shadow: '#6E4E2E',
    groove: '#8B653D',
  },
  chandan: {
    highlight: '#F9E4B7',
    base: '#D9A760',
    shadow: '#7D5422',
    groove: '#9A6B2F',
  },
  raktachandan: {
    highlight: '#C94A4A',
    base: '#821D22',
    shadow: '#36070A',
    groove: '#4A0C10',
  },
  sphatik: {
    highlight: '#FFFFFF',
    base: '#CBD5E1',
    shadow: '#64748B',
    groove: '#94A3B8',
  },
  kamalgatta: {
    highlight: '#6B5B53',
    base: '#382D28',
    shadow: '#140F0D',
    groove: '#1F1815',
  },
};

export function BeadVisual({
  material,
  size,
  seedIndex,
  isSumeru = false,
  accentGold = '#F6B964',
}: BeadVisualProps) {
  const colors = MATERIAL_STYLES[material];
  const r = size / 2;
  const gradId = `bead-grad-${material}-${seedIndex}`;
  const rotation = ((seedIndex * 37) % 50) - 25;

  return (
    <Svg width={size} height={size + (isSumeru ? 22 : 0)} viewBox={`0 0 ${size} ${size + (isSumeru ? 22 : 0)}`}>
      <Defs>
        <RadialGradient id={gradId} cx="35%" cy="30%" r="65%">
          <Stop offset="0%" stopColor={colors.highlight} />
          <Stop offset="55%" stopColor={colors.base} />
          <Stop offset="100%" stopColor={colors.shadow} />
        </RadialGradient>
      </Defs>

      <G transform={`rotate(${rotation}, ${r}, ${r})`}>
        {/* Base Organic Bead Sphere */}
        <Ellipse cx={r} cy={r} rx={r * 0.96} ry={r * 0.91} fill={`url(#${gradId})`} />

        {/* Rudraksha 5-Mukhi Clefts & Craggy Ridges */}
        {material === 'rudraksha' && (
          <G>
            {/* Central Mukhi Cleft */}
            <Path
              d={`M ${r * 0.25} ${r * 0.92} Q ${r} ${r * 1.06} ${r * 1.75} ${r * 0.92}`}
              stroke={colors.groove}
              strokeWidth={2.4}
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d={`M ${r * 0.95} ${r * 0.14} Q ${r * 1.08} ${r} ${r * 0.95} ${r * 1.86}`}
              stroke={colors.groove}
              strokeWidth={2.2}
              strokeLinecap="round"
              fill="none"
            />
            {/* Verrucose Seed Pits */}
            <Circle cx={r * 0.62} cy={r * 0.58} r={2.2} fill={colors.groove} opacity={0.85} />
            <Circle cx={r * 1.38} cy={r * 0.62} r={2.4} fill={colors.groove} opacity={0.85} />
            <Circle cx={r * 0.58} cy={r * 1.35} r={2.3} fill={colors.groove} opacity={0.85} />
            <Circle cx={r * 1.36} cy={r * 1.32} r={2.1} fill={colors.groove} opacity={0.85} />
            <Circle cx={r * 0.78} cy={r * 0.75} r={1.8} fill={colors.highlight} opacity={0.45} />
            <Circle cx={r * 1.24} cy={r * 1.18} r={1.8} fill={colors.highlight} opacity={0.45} />
          </G>
        )}

        {/* Wood Grain / Crystal Facet Highlights for Non-Rudraksha Materials */}
        {material !== 'rudraksha' && (
          <Path
            d={`M ${r * 0.45} ${r * 0.45} Q ${r * 0.9} ${r * 0.28} ${r * 1.45} ${r * 0.52}`}
            stroke={colors.highlight}
            strokeWidth={material === 'sphatik' ? 3 : 1.5}
            strokeLinecap="round"
            opacity={0.5}
            fill="none"
          />
        )}
      </G>

      {/* 108th Sumeru Crown & Red-Gold Silk Tassel */}
      {isSumeru && (
        <G>
          <Ellipse cx={r} cy={size - 2} rx={9} ry={4} fill={accentGold} />
          <Path
            d={`M ${r - 6} ${size + 1} L ${r - 11} ${size + 20} L ${r + 11} ${size + 20} L ${r + 6} ${size + 1} Z`}
            fill="#C81E1E"
          />
        </G>
      )}
    </Svg>
  );
}
