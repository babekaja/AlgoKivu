import { humanVoices } from './voice-credits.js';

export const feedbackDefaults = Object.freeze({ sounds: true, voice: true, haptics: true });
export const vibrationPatterns = Object.freeze({
  correct: 25,
  retry: [32, 48, 24],
  finish: [25, 55, 25],
});
export function normalizeFeedback(raw) {
  return Object.fromEntries(
    Object.keys(feedbackDefaults).map((name) => [
      name,
      typeof raw?.[name] === 'boolean' ? raw[name] : feedbackDefaults[name],
    ]),
  );
}
export function feedbackClip(event, prefs) {
  if (!Object.hasOwn(vibrationPatterns, event)) return null;
  const key = event === 'finish' ? 'correct' : event;
  if (prefs.voice && Object.hasOwn(humanVoices, key)) return humanVoices[key].clip;
  return prefs.sounds ? event : null;
}
