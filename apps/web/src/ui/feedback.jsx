import React, { useCallback, useEffect, useRef, useState } from 'react';
import { feedbackClip, normalizeFeedback, vibrationPatterns } from '@algokivu/game/feedback-policy';
import explanations from '@algokivu/game/feedback-explanations.json';

const assets = import.meta.glob('../../../../packages/media/assets/feedback/*.mp3', {
  eager: true,
  query: '?inline',
  import: 'default',
});
const url = (name) => assets['../../../../packages/media/assets/feedback/' + name + '.mp3'];
const KEY = 'algokivu.feedback.v1';
function load() {
  try {
    return normalizeFeedback(JSON.parse(localStorage.getItem(KEY)));
  } catch {
    return normalizeFeedback(null);
  }
}
export function useFeedback(location) {
  const [prefs] = useState(load),
    audio = useRef(null);
  const stop = useCallback(() => {
    const a = audio.current;
    if (a) {
      a.pause();
      a.removeAttribute('src');
      a.dataset.clip = '';
      a.load();
    }
  }, []);
  useEffect(() => {
    stop();
    return () => {
      if (audio.current) audio.current.pause();
    };
  }, [location, stop]);
  function vibrate(pattern) {
    try {
      navigator.vibrate?.(pattern);
    } catch {}
  }
  function play(name) {
    const a = audio.current,
      source = url(name);
    if (!a || !source) return false;
    stop();
    a.src = source;
    a.dataset.clip = name;
    try {
      a.play()?.catch?.(() => {});
    } catch {}
    return true;
  }
  function emit(event) {
    if (!Object.hasOwn(vibrationPatterns, event)) return;
    if (prefs.haptics) vibrate(vibrationPatterns[event]);
    const cue = feedbackClip(event, prefs);
    if (cue) play(cue);
    else stop();
  }
  return { emit, stop, element: <audio ref={audio} preload="none" hidden aria-hidden="true" /> };
}
export function WrittenHelp({ id }) {
  if (!Object.hasOwn(explanations, id)) return null;
  return (
    <div className="at-narration">
      <details>
        <summary>Lire l’explication</summary>
        <p>{explanations[id]}</p>
      </details>
    </div>
  );
}
