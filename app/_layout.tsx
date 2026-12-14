import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { Provider } from 'react-redux';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { store } from '../src/core/store';
import { loadPersistedSadhana, subscribeToPersistence } from '../src/core/storage/persistence';

export default function RootLayout() {
  useEffect(() => {
    loadPersistedSadhana(store);
    const unsubscribe = subscribeToPersistence(store);
    return unsubscribe;
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
      </Provider>
    </GestureHandlerRootView>
  );
}
