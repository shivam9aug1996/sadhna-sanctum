import React from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import type { DeityThemeConfig } from '../core/types';

interface RoundCompleteOverlayProps {
  visible: boolean;
  theme: DeityThemeConfig;
  mantraHi: string;
  targetPerRound: number;
  sessionMalas: number;
  onContinue: () => void;
}

export function RoundCompleteOverlay({
  visible,
  theme,
  mantraHi,
  targetPerRound,
  sessionMalas,
  onContinue,
}: RoundCompleteOverlayProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={[styles.card, { borderColor: theme.palette.accentGold }]}>
          <Text style={styles.lotus}>🪷</Text>
          <Text style={[styles.heading, { color: theme.palette.accentGold }]}>
            Sumeru Reached • Mala {sessionMalas}
          </Text>
          <Text style={styles.sub}>{targetPerRound} Repetitions Completed</Text>
          <Text style={styles.mantra}>{mantraHi}</Text>

          <Pressable
            onPress={onContinue}
            style={[styles.btn, { backgroundColor: theme.palette.accentGold }]}
          >
            <Text style={styles.btnText}>Turn Mala & Continue</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#160D09',
    borderRadius: 26,
    borderWidth: 1.2,
    padding: 26,
    alignItems: 'center',
  },
  lotus: {
    fontSize: 44,
    marginBottom: 10,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
  },
  sub: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
    marginTop: 4,
  },
  mantra: {
    color: '#FFF6E8',
    fontSize: 22,
    fontWeight: '700',
    marginVertical: 18,
  },
  btn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  btnText: {
    color: '#140A04',
    fontWeight: '700',
    fontSize: 15,
  },
});
