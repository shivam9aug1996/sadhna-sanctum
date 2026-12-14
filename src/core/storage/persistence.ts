import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Store } from '@reduxjs/toolkit';
import { hydrateState, type SadhanaState } from '../store/sadhanaSlice';

const STORAGE_KEY = '@sadhana_sanctum_v1';

export async function loadPersistedSadhana(store: Store<{ sadhana: SadhanaState }>) {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SadhanaState>;
      store.dispatch(hydrateState(parsed));
    }
  } catch (err) {
    console.warn('Failed to hydrate Sadhana storage:', err);
  }
}

export function subscribeToPersistence(store: Store<{ sadhana: SadhanaState }>) {
  let saveTimeout: ReturnType<typeof setTimeout> | null = null;

  return store.subscribe(() => {
    if (saveTimeout) clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      const state = store.getState().sadhana;
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
    }, 250);
  });
}
