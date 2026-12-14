import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

let webAudioCtx: AudioContext | null = null;

function playWebTone(freq: number, duration: number, gainPeak: number, harmonic = 1.5) {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  if (!webAudioCtx) webAudioCtx = new AudioCtx();
  if (webAudioCtx.state === 'suspended') webAudioCtx.resume();

  const now = webAudioCtx.currentTime;
  const osc1 = webAudioCtx.createOscillator();
  const osc2 = webAudioCtx.createOscillator();
  const gain = webAudioCtx.createGain();

  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, now);

  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * harmonic, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(webAudioCtx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + duration + 0.05);
  osc2.stop(now + duration + 0.05);
}

export function triggerBeadFeedback(soundEnabled: boolean) {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  } else if (typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate(12);
  }

  if (soundEnabled && Platform.OS === 'web') {
    playWebTone(210, 0.09, 0.08, 2.4);
  }
}

export function triggerRoundCompleteFeedback(soundEnabled: boolean) {
  if (Platform.OS !== 'web') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  } else if (typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate([30, 60, 40]);
  }

  if (soundEnabled && Platform.OS === 'web') {
    playWebTone(528, 1.8, 0.14, 2.0);
  }
}
