import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../core/store';
import { setCustomSankalpa } from '../core/store/sadhanaSlice';
import { MALA_MATERIALS } from '../themes/deities.config';
import { transliteratePhonetic, SACRED_CHIPS } from '../core/utils/transliterate';
import type { DeityThemeConfig, MalaMaterial } from '../core/types';

interface SankalpaModalProps {
  visible: boolean;
  onClose: () => void;
  theme: DeityThemeConfig;
}

export function SankalpaModal({ visible, onClose, theme }: SankalpaModalProps) {
  const dispatch = useDispatch();
  const sadhana = useSelector((state: RootState) => state.sadhana);

  const [hiInput, setHiInput] = useState(sadhana.mantraHi);
  const [enInput, setEnInput] = useState(sadhana.mantraEn);
  const [material, setMaterial] = useState<MalaMaterial>(sadhana.activeMaterial);
  const [target, setTarget] = useState<number>(sadhana.targetPerRound);

  const phoneticPreview = transliteratePhonetic(enInput);

  const handleSave = () => {
    dispatch(
      setCustomSankalpa({
        mantraHi: hiInput.trim() || phoneticPreview || 'ॐ',
        mantraEn: enInput.trim() || hiInput.trim(),
        material,
        targetPerRound: target,
      })
    );
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { borderColor: theme.palette.mandalaStroke }]}>
          <Text style={[styles.title, { color: theme.palette.accentGold }]}>
            Sankalpa & Mantra
          </Text>

          <Text style={styles.label}>Type in English (Auto-converts to Hindi)</Text>
          <TextInput
            value={enInput}
            onChangeText={(txt) => {
              setEnInput(txt);
              setHiInput(transliteratePhonetic(txt));
            }}
            placeholder="e.g. Radhe Radhe or Om Namah Shivaya"
            placeholderTextColor="rgba(255,255,255,0.35)"
            style={styles.input}
          />

          <Text style={styles.label}>Devanagari Display (देवनागरी)</Text>
          <TextInput
            value={hiInput}
            onChangeText={setHiInput}
            style={[styles.input, { fontSize: 18, fontWeight: '700' }]}
          />

          {/* Quick Sacred Syllable Chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 8 }}>
            {SACRED_CHIPS.map((chip) => (
              <Pressable
                key={chip}
                onPress={() => setHiInput((prev) => `${prev} ${chip}`.trim())}
                style={styles.chip}
              >
                <Text style={styles.chipText}>{chip}</Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Popular Presets for Active Deity */}
          <Text style={styles.label}>Sacred Presets</Text>
          <View style={styles.presetList}>
            {theme.popularMantras.map((m) => (
              <Pressable
                key={m.hi}
                onPress={() => {
                  setHiInput(m.hi);
                  setEnInput(m.en);
                }}
                style={styles.presetBtn}
              >
                <Text style={{ color: '#FFF6E8', fontWeight: '600' }}>{m.hi}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.55)', fontSize: 11 }}>{m.en}</Text>
              </Pressable>
            ))}
          </View>

          {/* Mala Material Selector */}
          <Text style={styles.label}>Mala Bead Material</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 6 }}>
            {MALA_MATERIALS.map((mat) => {
              const active = mat.id === material;
              return (
                <Pressable
                  key={mat.id}
                  onPress={() => setMaterial(mat.id)}
                  style={[
                    styles.chip,
                    active && { borderColor: theme.palette.accentGold, backgroundColor: 'rgba(246,185,100,0.18)' },
                  ]}
                >
                  <Text style={styles.chipText}>
                    {mat.labelHi} ({mat.labelEn})
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Target Count */}
          <Text style={styles.label}>Beads Per Round</Text>
          <View style={styles.targetRow}>
            {[27, 54, 108].map((num) => (
              <Pressable
                key={num}
                onPress={() => setTarget(num)}
                style={[
                  styles.targetBtn,
                  target === num && { borderColor: theme.palette.accentGold },
                ]}
              >
                <Text style={{ color: '#FFF', fontWeight: '700' }}>{num}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.actions}>
            <Pressable onPress={onClose} style={styles.cancelBtn}>
              <Text style={{ color: 'rgba(255,255,255,0.65)' }}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              style={[styles.saveBtn, { backgroundColor: theme.palette.accentGold }]}
            >
              <Text style={{ color: '#140A04', fontWeight: '700' }}>Apply Sankalpa</Text>
            </Pressable>
          </View>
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
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 12,
  },
  label: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    marginTop: 8,
    marginBottom: 4,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#FFF',
    fontSize: 15,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    marginRight: 8,
  },
  chipText: {
    color: '#FFF6E8',
    fontSize: 13,
  },
  presetList: {
    gap: 6,
  },
  presetBtn: {
    padding: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  targetRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  targetBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    alignItems: 'center',
  },
  saveBtn: {
    flex: 2,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
  },
});
