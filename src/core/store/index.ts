import { configureStore } from '@reduxjs/toolkit';
import sadhanaReducer from './sadhanaSlice';

export const store = configureStore({
  reducer: {
    sadhana: sadhanaReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
