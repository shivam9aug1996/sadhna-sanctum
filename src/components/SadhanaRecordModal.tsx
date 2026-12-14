import React from 'react';
import { Modal, View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useSelector } from 'react-redux';
import type { RootState } from '../core/store';
import type { DeityThemeConfig } from '../core/types';

interface SadhanaRecordModalProps {
  visible: boolean;
  onClose: () => void;
  theme: DeityThemeConfig;
}

export function SadhanaRecordModal({ visible, onClose, theme }: SadhanaRecordModalProps) {
  const sadhana = useSelector((state: RootState) => state.sadhana);
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayStats = sadhana.historyByDate[todayKey];

  const mantraTotals: Record<string, number> = {};
  for (const day of Object.values(sadhana.historyByDate)) {
    for (const [m, count] of Object.entries(day.byMantra)) {
      mantraTotals[m] = (mantraTotals[m] || 0) + count;
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { borderColor: theme.palette.mandalaStroke }]}>
          <View style={styles.topRow}>
            <Text style={[styles.title, { color: theme.palette.accentGold }]}>
              Sadhana Record
            </Text>
            <Pressable onPress={onClose}>
              <Text style={{ color: '#FFF', fontSize: 16 }}>✕</Text>
            </Pressable>
          </View>

          {/* Lifetime & Today Cards */}
          <View style={styles.grid}>
            <View style={styles.card}>
              <Text style={[styles.cardNum, { color: theme.palette.accentGold }]}>
                {sadhana.lifetimeBeads.toLocaleString('en-IN')}
              </Text>
              <Text style={styles.cardLabel}>Akhand Lifetime Jap</Text>
            </View>
            <View style={styles.card}>
              <Text style={[styles.cardNum, { color: '#FFF6E8' }]}>
                {todayStats ? todayStats.totalBeads : 0}
              </Text>
              <Text style={styles.cardLabel}>Today&apos;s Beads</Text>
            </View>
          </View>

          {/* Google One-Tap Sync Banner */}
          <View style={styles.syncCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.syncTitle}>
                {sadhana.userProfile.email
                  ? `Synced: ${sadhana.userProfile.email}`
                  : 'Backup Your Sadhana Across Devices'}
              </Text>
              <Text style={styles.syncSub}>
                Local counts stay safe offline. Connect Google One-Tap anytime to cloud-sync.
              </Text>
            </View>
            {!sadhana.userProfile.uid && (
              <View style={[styles.googleBtn, { borderColor: theme.palette.accentGold }]}>
                <Text style={{ color: theme.palette.accentGold, fontWeight: '700', fontSize: 12 }}>
                  Google Sync
                </Text>
              </View>
            )}
          </View>

          {/* Mantra Breakdown */}
          <Text style={styles.sectionTitle}>Mantra-Wise Total</Text>
          <ScrollView style={{ maxHeight: 180 }}>
            {Object.entries(mantraTotals).length === 0 ? (
              <Text style={styles.emptyText}>Begin your first mala to record your sadhana.</Text>
            ) : (
              Object.entries(mantraTotals).map(([mantra, total]) => (
                <View key={mantra} style={styles.mantraRow}>
                  <Text style={{ color: '#FFF6E8', fontSize: 15, fontWeight: '600' }}>{mantra}</Text>
                  <Text style={{ color: theme.palette.accentGold, fontWeight: '700' }}>
                    {total.toLocaleString('en-IN')}
                  </Text>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#140C09',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderTopWidth: 1,
    padding: 20,
    paddingBottom: 32,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    gap: 12,
  },
  card: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
  },
  cardNum: {
    fontSize: 26,
    fontWeight: '700',
  },
  cardLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 11,
    marginTop: 4,
  },
  syncCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 14,
    padding: 12,
    marginTop: 14,
    gap: 10,
  },
  syncTitle: {
    color: '#FFF6E8',
    fontSize: 13,
    fontWeight: '700',
  },
  syncSub: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 11,
    marginTop: 2,
  },
  googleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  sectionTitle: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 13,
  },
  mantraRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.07)',
  },
});
