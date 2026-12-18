import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  PLAYERS_KEY,
  MAX_PLAYERS,
  emptyAtelier,
  loadPlayers,
  newPlayer,
} from '@algokivu/game/player-progress';

export function usePlayers() {
  const [data, setData] = useState(() => loadPlayers(null));
  const [ready, setReady] = useState(false);
  const [fault, setFault] = useState('');
  const [reload, setReload] = useState(0);
  const writable = useRef(false);
  const writes = useRef(Promise.resolve());
  useEffect(() => {
    let live = true;
    writable.current = false;
    AsyncStorage.getItem(PLAYERS_KEY)
      .then((raw) => {
        if (!live) return;
        setData(loadPlayers(raw ? JSON.parse(raw) : null));
        setFault('');
        writable.current = true;
        setReady(true);
      })
      .catch(() => {
        if (live) setFault('Impossible de lire tes profils. Aucune donnée n’a été écrasée.');
      });
    return () => {
      live = false;
    };
  }, [reload]);
  useEffect(() => {
    if (!ready || !writable.current) return;
    const record = JSON.stringify(data);
    // Serialize the writes so an older draft cannot replace a newer one.
    writes.current = writes.current
      .catch(() => {})
      .then(() => AsyncStorage.setItem(PLAYERS_KEY, record));
    let live = true;
    writes.current
      .then(() => {
        if (live) setFault('');
      })
      .catch(() => {
        if (live)
          setFault('Sauvegarde impossible. Tes changements restent en mémoire pour cette session.');
      });
    return () => {
      live = false;
    };
  }, [data, ready]);
  const player = data.players.find((p) => p.id === data.active);
  const activeId = player?.id;
  const patch = useCallback(
    (transform) => {
      if (!activeId) return;
      setData((old) => {
        const next = old.players.map((p) => (p.id === activeId ? transform(p) : p));
        return next.every((p, i) => p === old.players[i]) ? old : { ...old, players: next };
      });
    },
    [activeId],
  );
  const updateAtelier = useCallback(
    (transform) =>
      patch((p) => {
        const atelier = transform(p.atelier);
        return atelier === p.atelier ? p : { ...p, atelier };
      }),
    [patch],
  );
  const updateCourse = useCallback(
    (transform) =>
      patch((p) => {
        const course = transform(p.course);
        return course === p.course ? p : { ...p, course };
      }),
    [patch],
  );
  function create(name, avatar) {
    if (data.players.length >= MAX_PLAYERS) return false;
    const id = 'joueur-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 11);
    const p = newPlayer(id, name, avatar);
    if (!p) return false;
    setData((old) =>
      old.players.length >= MAX_PLAYERS
        ? old
        : { ...old, players: [...old.players, p], active: id },
    );
    return true;
  }
  return {
    ready,
    fault,
    player,
    players: data.players,
    create,
    patch,
    updateAtelier,
    updateCourse,
    retry: () => {
      setFault('');
      setReload((n) => n + 1);
    },
    activate: (id) =>
      setData((old) => (old.players.some((p) => p.id === id) ? { ...old, active: id } : old)),
    reset: () =>
      patch((p) => ({ ...p, course: { ...p.course, completed: {} }, atelier: emptyAtelier })),
  };
}
