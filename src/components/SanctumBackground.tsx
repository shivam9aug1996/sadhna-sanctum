import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Polygon, G } from 'react-native-svg';
import type { DeityThemeConfig } from '../core/types';

interface SanctumBackgroundProps {
  theme: DeityThemeConfig;
  currentBead: number;
  targetPerRound: number;
}

export function SanctumBackground({
  theme,
  currentBead,
  targetPerRound,
}: SanctumBackgroundProps) {
  const rotationDeg = (currentBead / Math.max(1, targetPerRound)) * 360;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[styles.glowOrb, { backgroundColor: theme.palette.auraGlow }]} />

      <View style={styles.mandalaWrap}>
        <Svg width={340} height={340} viewBox="0 0 340 340">
          <G transform={`rotate(${rotationDeg}, 170, 170)`}>
            <Circle
              cx={170}
              cy={170}
              r={156}
              stroke={theme.palette.mandalaStroke}
              strokeWidth={1.2}
              fill="none"
            />
            <Circle
              cx={170}
              cy={170}
              r={124}
              stroke={theme.palette.mandalaStroke}
              strokeWidth={1}
              strokeDasharray="4 6"
              fill="none"
            />
            <Polygon
              points="170,32 290,238 50,238"
              stroke={theme.palette.mandalaStroke}
              strokeWidth={1.1}
              fill="none"
            />
            <Polygon
              points="170,308 290,102 50,102"
              stroke={theme.palette.mandalaStroke}
              strokeWidth={1.1}
              fill="none"
            />
          </G>
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  glowOrb: {
    position: 'absolute',
    top: '22%',
    alignSelf: 'center',
    width: 320,
    height: 320,
    borderRadius: 160,
  },
  mandalaWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
