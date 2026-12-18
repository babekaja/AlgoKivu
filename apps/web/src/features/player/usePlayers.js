import { useCallback, useEffect, useState } from 'react';
import {
  PLAYERS_KEY,
  LEGACY_LESSONS,
  LEGACY_ATELIER,
  MAX_PLAYERS,
  loadPlayers,
  newPlayer,
  emptyAtelier,
} from '@algokivu/game/player-progress';

const parse = (s) => {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
};
function read() {
  try {
    return loadPlayers(
      parse(localStorage.getItem(PLAYERS_KEY)),
      parse(localStorage.getItem(LEGACY_LESSONS)),
      parse(localStorage.getItem(LEGACY_ATELIER)),
    );
  } catch {
    return loadPlayers(null);
  }
}
const id = () =>
  globalThis.crypto?.randomUUID?.() ??
  'player-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
export function usePlayers() {
  const [data, S] = useState(read),
    [saved, savedState] = useState(true);
  useEffect(() => {
    try {
      const s = JSON.stringify(data);
      if (localStorage.getItem(PLAYERS_KEY) !== s) localStorage.setItem(PLAYERS_KEY, s);
      savedState(true);
    } catch {
      savedState(false);
    }
  }, [data]);
  useEffect(() => {
    const storage = (e) => {
      if (e.key === PLAYERS_KEY && e.newValue) S(loadPlayers(parse(e.newValue)));
    };
    window.addEventListener('storage', storage);
    return () => window.removeEventListener('storage', storage);
  }, []);
  const active = data.players.find((p) => p.id === data.active);
  function activate(key) {
    S((p) => (p.players.some((x) => x.id === key) ? { ...p, active: key } : p));
  }
  function create(name, avatar) {
    if (data.players.length >= MAX_PLAYERS) return false;
    const p = newPlayer(id(), name, avatar);
    if (!p) return false;
    S((old) =>
      old.players.length >= MAX_PLAYERS
        ? old
        : { ...old, active: p.id, players: [...old.players, p] },
    );
    return true;
  }
  const activeId = active?.id;
  const patch = useCallback(
    (transform) => {
      if (!activeId) return;
      S((old) => {
        const i = old.players.findIndex((p) => p.id === activeId);
        if (i < 0) return old;
        const updated = transform(old.players[i]);
        if (updated === old.players[i]) return old;
        const players = old.players.slice();
        players[i] = updated;
        return { ...old, players };
      });
    },
    [activeId],
  );
  const updateCourse = useCallback(
    (transform) =>
      patch((p) => {
        const course = transform(p.course);
        return course === p.course ? p : { ...p, course };
      }),
    [patch],
  );
  const updateAtelier = useCallback(
    (transform) =>
      patch((p) => {
        const atelier = transform(p.atelier);
        return atelier === p.atelier ? p : { ...p, atelier };
      }),
    [patch],
  );
  function reset() {
    patch((p) => ({ ...p, course: { ...p.course, completed: {} }, atelier: emptyAtelier }));
  }
  return {
    players: data.players,
    active,
    saved,
    activate,
    create,
    patch,
    updateCourse,
    updateAtelier,
    reset,
  };
}
