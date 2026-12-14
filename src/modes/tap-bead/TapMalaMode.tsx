import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import type { PracticeModeProps } from '../../core/types';
import { BeadVisual } from './BeadVisual';

const BEAD_SPACING = 88;

export function TapMalaMode({
  onIncrement,
  material,
  theme,
  currentBeadInRound,
  targetPerRound,
  isPaused,
}: PracticeModeProps) {
  const dragY = useSharedValue(0);
  const hasTriggeredInGesture = useSharedValue(false);

  const triggerAdvance = () => {
    if (!isPaused) {
      onIncrement();
    }
  };

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      if (isPaused) return;
      const clamped = Math.max(-24, Math.min(110, e.translationY));
      dragY.value = clamped;

      if (clamped > 52 && !hasTriggeredInGesture.value) {
        hasTriggeredInGesture.value = true;
        runOnJS(triggerAdvance)();
      }
    })
    .onEnd(() => {
      dragY.value = withSpring(0, { damping: 14, stiffness: 180 });
      hasTriggeredInGesture.value = false;
    });

  const tapGesture = Gesture.Tap().onEnd(() => {
    if (isPaused) return;
    dragY.value = withSpring(26, { damping: 12, stiffness: 260 }, () => {
      dragY.value = withSpring(0, { damping: 14, stiffness: 180 });
    });
    runOnJS(triggerAdvance)();
  });

  const composedGesture = Gesture.Race(panGesture, tapGesture);

  const strandAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: dragY.value * 0.72 }],
  }));

  const isNextSumeru = currentBeadInRound + 1 >= targetPerRound;

  return (
    <GestureDetector gesture={composedGesture}>
      <View style={styles.touchArea}>
        {/* Focal Sanctuary Halo around Active Bead */}
        <View
          style={[
            styles.focalHalo,
            {
              borderColor: theme.palette.accentGold,
              backgroundColor: theme.palette.auraGlow,
            },
          ]}
        />

        {/* Continuous Silk Thread */}
        <View style={styles.silkThread} />

        {/* Spring-Physics Bead Strand */}
        <Animated.View style={[styles.strand, strandAnimatedStyle]}>
          {[-2, -1, 0, 1, 2].map((offset) => {
            const beadNumber = currentBeadInRound + offset;
            const isCenter = offset === 0;
            const isSumeru = isCenter && isNextSumeru;
            const size = isCenter ? 68 : 48;

            return (
              <View
                key={offset}
                style={[
                  styles.beadSlot,
                  {
                    height: BEAD_SPACING,
                    opacity: Math.abs(offset) === 2 ? 0.45 : isCenter ? 1 : 0.85,
                  },
                ]}
              >
                {/* Woven White Brahma Granthi Knot */}
                <View style={styles.brahmaKnot} />
                <BeadVisual
                  material={material}
                  size={size}
                  seedIndex={Math.abs(beadNumber) + 1}
                  isSumeru={isSumeru}
                  accentGold={theme.palette.accentGold}
                />
              </View>
            );
          })}
        </Animated.View>

        <Text style={[styles.hintText, { color: theme.palette.textMuted }]}>
          Tap or pull bead downward
        </Text>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  touchArea: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  focalHalo: {
    position: 'absolute',
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 1.5,
  },
  silkThread: {
    position: 'absolute',
    width: 3,
    height: '86%',
    backgroundColor: 'rgba(245, 240, 230, 0.55)',
    borderRadius: 2,
  },
  strand: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  beadSlot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  brahmaKnot: {
    width: 11,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#F4EFE6',
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#C9BFA9',
  },
  hintText: {
    position: 'absolute',
    bottom: 14,
    fontSize: 12,
    letterSpacing: 0.4,
  },
});
