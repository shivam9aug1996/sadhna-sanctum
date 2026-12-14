import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { DailyRecord, MalaMaterial, PracticeModeId } from '../types';

export interface SadhanaState {
  activeDeityId: string;
  activeMaterial: MalaMaterial;
  activeMode: PracticeModeId;
  mantraHi: string;
  mantraEn: string;
  targetPerRound: number;
  currentBead: number;
  sessionMalas: number;
  justCompletedRound: boolean;
  lifetimeBeads: number;
  lifetimeMalas: number;
  historyByDate: Record<string, DailyRecord>;
  userProfile: {
    uid: string | null;
    email: string | null;
    displayName: string | null;
  };
}

const getTodayKey = () => new Date().toISOString().slice(0, 10);

const initialState: SadhanaState = {
  activeDeityId: 'shiv',
  activeMaterial: 'rudraksha',
  activeMode: 'tap-bead',
  mantraHi: 'ॐ नमः शिवाय',
  mantraEn: 'Om Namah Shivaya',
  targetPerRound: 108,
  currentBead: 0,
  sessionMalas: 0,
  justCompletedRound: false,
  lifetimeBeads: 0,
  lifetimeMalas: 0,
  historyByDate: {},
  userProfile: {
    uid: null,
    email: null,
    displayName: null,
  },
};

export const sadhanaSlice = createSlice({
  name: 'sadhana',
  initialState,
  reducers: {
    hydrateState(_state, action: PayloadAction<Partial<SadhanaState>>) {
      return { ...initialState, ...action.payload, justCompletedRound: false };
    },
    incrementBead(state) {
      const today = getTodayKey();
      const mantraKey = state.mantraHi || state.mantraEn;
      const nextBead = state.currentBead + 1;

      state.lifetimeBeads += 1;

      if (!state.historyByDate[today]) {
        state.historyByDate[today] = {
          date: today,
          totalBeads: 0,
          completedMalas: 0,
          byMantra: {},
        };
      }

      const dayEntry = state.historyByDate[today];
      dayEntry.totalBeads += 1;
      dayEntry.byMantra[mantraKey] = (dayEntry.byMantra[mantraKey] || 0) + 1;

      if (nextBead >= state.targetPerRound) {
        state.currentBead = 0;
        state.sessionMalas += 1;
        state.lifetimeMalas += 1;
        dayEntry.completedMalas += 1;
        state.justCompletedRound = true;
      } else {
        state.currentBead = nextBead;
        state.justCompletedRound = false;
      }
    },
    dismissRoundCelebration(state) {
      state.justCompletedRound = false;
    },
    selectDeityPreset(
      state,
      action: PayloadAction<{
        deityId: string;
        material: MalaMaterial;
        mantraHi: string;
        mantraEn: string;
        targetPerRound: number;
      }>
    ) {
      state.activeDeityId = action.payload.deityId;
      state.activeMaterial = action.payload.material;
      state.mantraHi = action.payload.mantraHi;
      state.mantraEn = action.payload.mantraEn;
      state.targetPerRound = action.payload.targetPerRound;
      state.currentBead = 0;
      state.justCompletedRound = false;
    },
    setCustomSankalpa(
      state,
      action: PayloadAction<{
        mantraHi: string;
        mantraEn: string;
        material?: MalaMaterial;
        targetPerRound?: number;
      }>
    ) {
      state.mantraHi = action.payload.mantraHi;
      state.mantraEn = action.payload.mantraEn;
      if (action.payload.material) state.activeMaterial = action.payload.material;
      if (action.payload.targetPerRound) {
        state.targetPerRound = action.payload.targetPerRound;
        state.currentBead = 0;
      }
    },
    setActiveMode(state, action: PayloadAction<PracticeModeId>) {
      state.activeMode = action.payload;
    },
    mergeCloudRecords(
      state,
      action: PayloadAction<{
        userProfile: SadhanaState['userProfile'];
        remoteHistory: Record<string, DailyRecord>;
      }>
    ) {
      state.userProfile = action.payload.userProfile;

      for (const [date, remoteDay] of Object.entries(action.payload.remoteHistory)) {
        const localDay = state.historyByDate[date];
        if (!localDay) {
          state.historyByDate[date] = remoteDay;
        } else {
          localDay.totalBeads = Math.max(localDay.totalBeads, remoteDay.totalBeads);
          localDay.completedMalas = Math.max(localDay.completedMalas, remoteDay.completedMalas);
          for (const [mantra, count] of Object.entries(remoteDay.byMantra)) {
            localDay.byMantra[mantra] = Math.max(localDay.byMantra[mantra] || 0, count);
          }
        }
      }

      let totalBeads = 0;
      let totalMalas = 0;
      for (const day of Object.values(state.historyByDate)) {
        totalBeads += day.totalBeads;
        totalMalas += day.completedMalas;
      }
      state.lifetimeBeads = Math.max(state.lifetimeBeads, totalBeads);
      state.lifetimeMalas = Math.max(state.lifetimeMalas, totalMalas);
    },
  },
});

export const {
  hydrateState,
  incrementBead,
  dismissRoundCelebration,
  selectDeityPreset,
  setCustomSankalpa,
  setActiveMode,
  mergeCloudRecords,
} = sadhanaSlice.actions;

export default sadhanaSlice.reducer;
