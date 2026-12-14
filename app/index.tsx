import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../src/core/store';
import {
  incrementBead,
  dismissRoundCelebration,
  selectDeityPreset,
  setActiveMode,
} from '../src/core/store/sadhanaSlice';
import { DEITY_THEMES, DEITY_LIST } from '../src/themes/deities.config';
import { getEnabledModes, MODE_REGISTRY } from '../src/modes/registry';
import { SanctumBackground } from '../src/components/SanctumBackground';
import { SankalpaModal } from '../src/components/SankalpaModal';
import { SadhanaRecordModal } from '../src/components/SadhanaRecordModal';
import { RoundCompleteOverlay } from '../src/components/RoundCompleteOverlay';
import { triggerBeadFeedback, triggerRoundCompleteFeedback } from '../src/core/audio/feedback';

export default function SanctuaryScreen() {
  const dispatch = useDispatch();
  const sadhana = useSelector((state: RootState) => state.sadhana);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [sankalpaOpen, setSankalpaOpen] = useState(false);
  const [recordOpen, setRecordOpen] = useState(false);

  const theme = DEITY_THEMES[sadhana.activeDeityId] || DEITY_THEMES.shiv;
  const enabledModes = useMemo(() => getEnabledModes(), []);
  const activeModeEntry = useMemo(
    () => MODE_REGISTRY.find((m) => m.id === sadhana.activeMode) || enabledModes[0],
    [sadhana.activeMode, enabledModes]
  );

  const handleBeadIncrement = useCallback(() => {
    const willComplete = sadhana.currentBead + 1 >= sadhana.targetPerRound;
    dispatch(incrementBead());
    if (willComplete) {
      triggerRoundCompleteFeedback(soundEnabled);
    } else {
      triggerBeadFeedback(soundEnabled);
    }
  }, [dispatch, sadhana.currentBead, sadhana.targetPerRound, soundEnabled]);

  const ActiveModeComponent = activeModeEntry.component;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.palette.bgBottom }]}>
      <SanctumBackground
        theme={theme}
        currentBead={sadhana.currentBead}
        targetPerRound={sadhana.targetPerRound}
      />

      {/* Top Sanctum Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => setRecordOpen(true)}
          style={[styles.iconBtn, { borderColor: theme.palette.mandalaStroke }]}
        >
          <Text style={[styles.iconText, { color: theme.palette.accentGold }]}>🪷</Text>
        </Pressable>

        <Pressable
          onPress={() => setSankalpaOpen(true)}
          style={[styles.mantraPill, { borderColor: theme.palette.mandalaStroke }]}
        >
          <Text style={[styles.mantraHi, { color: theme.palette.textPrimary }]} numberOfLines={1}>
            {sadhana.mantraHi}
          </Text>
          <Text style={[styles.mantraEn, { color: theme.palette.textMuted }]} numberOfLines={1}>
            {sadhana.mantraEn}  ✎
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setSoundEnabled((prev) => !prev)}
          style={[styles.iconBtn, { borderColor: theme.palette.mandalaStroke }]}
        >
          <Text style={[styles.iconText, { color: theme.palette.accentGold }]}>
            {soundEnabled ? '🔔' : '🔇'}
          </Text>
        </Pressable>
      </View>

      {/* Progress Readout */}
      <View style={styles.counterBlock}>
        <Text style={[styles.malaBadge, { color: theme.palette.accentGold }]}>
          MALA {sadhana.sessionMalas + 1} • LIFETIME {sadhana.lifetimeBeads.toLocaleString('en-IN')}
        </Text>
        <View style={styles.countRow}>
          <Text style={[styles.currentCount, { color: theme.palette.textPrimary }]}>
            {sadhana.currentBead}
          </Text>
          <Text style={[styles.targetCount, { color: theme.palette.textMuted }]}>
            / {sadhana.targetPerRound}
          </Text>
        </View>
      </View>

      {/* Pluggable Center Practice Stage */}
      <View style={styles.centerStage}>
        <ActiveModeComponent
          onIncrement={handleBeadIncrement}
          material={sadhana.activeMaterial}
          theme={theme}
          currentBeadInRound={sadhana.currentBead}
          targetPerRound={sadhana.targetPerRound}
          isPaused={sankalpaOpen || recordOpen || sadhana.justCompletedRound}
        />
      </View>

      {/* Bottom Dock: Mode Switcher (Auto-shows when Phase 2+ modes enabled) + Deity Presets */}
      <View style={styles.bottomDock}>
        {enabledModes.length > 1 && (
          <View style={[styles.modeSwitcher, { borderColor: theme.palette.mandalaStroke }]}>
            {enabledModes.map((mode) => {
              const isSelected = mode.id === sadhana.activeMode;
              return (
                <Pressable
                  key={mode.id}
                  onPress={() => dispatch(setActiveMode(mode.id))}
                  style={[
                    styles.modePill,
                    isSelected && { backgroundColor: theme.palette.auraGlow },
                  ]}
                >
                  <Text
                    style={[
                      styles.modeText,
                      { color: isSelected ? theme.palette.accentGold : theme.palette.textMuted },
                    ]}
                  >
                    {mode.labelHi} • {mode.labelEn}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.deityScroll}
        >
          {DEITY_LIST.map((item) => {
            const active = item.id === sadhana.activeDeityId;
            return (
              <Pressable
                key={item.id}
                onPress={() =>
                  dispatch(
                    selectDeityPreset({
                      deityId: item.id,
                      material: item.defaultMaterial,
                      mantraHi: item.defaultMantraHi,
                      mantraEn: item.defaultMantraEn,
                      targetPerRound: item.defaultTarget,
                    })
                  )
                }
                style={[
                  styles.deityPill,
                  {
                    borderColor: active ? theme.palette.accentGold : 'rgba(255,255,255,0.1)',
                    backgroundColor: active ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.35)',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.deityName,
                    { color: active ? theme.palette.accentGold : theme.palette.textMuted },
                  ]}
                >
                  {item.nameHi} • {item.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Modals & Milestone Celebration */}
      <SankalpaModal
        visible={sankalpaOpen}
        onClose={() => setSankalpaOpen(false)}
        theme={theme}
      />
      <SadhanaRecordModal
        visible={recordOpen}
        onClose={() => setRecordOpen(false)}
        theme={theme}
      />
      <RoundCompleteOverlay
        visible={sadhana.justCompletedRound}
        theme={theme}
        mantraHi={sadhana.mantraHi}
        targetPerRound={sadhana.targetPerRound}
        sessionMalas={sadhana.sessionMalas}
        onContinue={() => dispatch(dismissRoundCelebration())}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 14,
    zIndex: 10,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 18,
  },
  mantraPill: {
    flex: 1,
    marginHorizontal: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.38)',
    alignItems: 'center',
  },
  mantraHi: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  mantraEn: {
    fontSize: 11,
    marginTop: 2,
  },
  counterBlock: {
    alignItems: 'center',
    marginTop: 8,
    zIndex: 10,
  },
  malaBadge: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 2,
  },
  currentCount: {
    fontSize: 42,
    fontWeight: '300',
  },
  targetCount: {
    fontSize: 18,
    marginLeft: 6,
  },
  centerStage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 5,
  },
  bottomDock: {
    paddingBottom: 18,
    gap: 10,
    zIndex: 10,
  },
  modeSwitcher: {
    flexDirection: 'row',
    alignSelf: 'center',
    borderRadius: 20,
    borderWidth: 1,
    padding: 3,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  modePill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  modeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  deityScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  deityPill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
  },
  deityName: {
    fontSize: 13,
    fontWeight: '600',
  },
});
