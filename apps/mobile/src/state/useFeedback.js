import { useCallback } from 'react';
import { Platform, Vibration } from 'react-native';
import { useAudioPlayer } from 'expo-audio';
import { feedbackClip, normalizeFeedback, vibrationPatterns } from '@algokivu/game/feedback-policy';
import { sounds } from '@algokivu/media/native';

const preferences = normalizeFeedback(null);
export function useFeedback() {
  const player = useAudioPlayer(null);
  return useCallback(
    (event) => {
      const clip = feedbackClip(event, preferences);
      if (clip && sounds[clip]) {
        try {
          player.replace(sounds[clip]);
          player.play();
        } catch {
          /* The visual result is always available if playback is interrupted. */
        }
      }
      if (preferences.haptics && Object.hasOwn(vibrationPatterns, event)) {
        // iOS Vibration ignores custom durations; use one pulse for completion.
        if (Platform.OS === 'android') {
          const pattern = vibrationPatterns[event];
          Vibration.vibrate(Array.isArray(pattern) ? [0, ...pattern] : pattern);
        } else if (event === 'finish') Vibration.vibrate();
      }
    },
    [player],
  );
}
