import { blank, dateKey, normalize } from './lessons.js';
import { allDrills } from './atelier-catalogue.js';
import { noviceDrills } from './novices-drills.js';
import { revisionChapters, reviewKey } from './novices-review.js';

export const PLAYERS_KEY = 'algokivu.players.v2';
export const MAX_PLAYERS = 20;
export const LEGACY_LESSONS = 'algokivu.progress.v1';
export const LEGACY_ATELIER = 'algokivu.atelier.v1';
export const avatars = Object.freeze(
  [
    ['amina26', 'Amina', 'portraitAmina'],
    ['kito', 'Kito', 'portraitKito'],
    ['neema', 'Neema', 'portraitNeema'],
    ['dalmas', 'Dalmas', 'portraitDalmas'],
    ['zuri', 'Zuri', 'portraitZuri'],
    ['musa', 'Musa', 'portraitMusa'],
    ['imani', 'Imani', 'portraitImani'],
    ['safi', 'Safi', 'portraitSafi'],
    ['kivurobot', 'Kivu', 'portraitKivu'],
    ['solrobot', 'Sol', 'portraitSol'],
  ].map(([id, name, art]) => ({ id, name, art })),
);
const avatarSet = new Set(avatars.map((a) => a.id));
export const avatarFor = (id) => avatars.find((a) => a.id === id) || avatars[0];
export const cleanName = (value) =>
  typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, 24) : '';
export const validName = (value) => Array.from(cleanName(value)).length >= 2;
const validId = (id) => typeof id === 'string' && /^[a-z0-9-]{1,70}$/i.test(id);
const dayOrNull = (day) =>
  typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null;
export const emptyAtelier = Object.freeze({
  done: {},
  drafts: {},
  revealed: {},
  review: {},
  reviewAwards: {},
  reviewRevealed: {},
  last: null,
});
export function sanitizeAtelier(raw) {
  const data = {
    done: {},
    drafts: {},
    revealed: {},
    review: {},
    reviewAwards: {},
    reviewRevealed: {},
    last: null,
  };
  if (!raw || typeof raw !== 'object') return data;
  for (const { id, solution } of [...allDrills, ...noviceDrills]) {
    const r = raw.done?.[id];
    if (r && [0, 15].includes(r.xp)) data.done[id] = { xp: r.xp, day: dayOrNull(r.day) };
    if (raw.revealed?.[id] === true) data.revealed[id] = true;
    const a = raw.drafts?.[id];
    if (Array.isArray(a))
      data.drafts[id] = Array.from({ length: solution.length }, (_, i) =>
        typeof a[i] === 'string' ? a[i].slice(0, 110) : '',
      );
    if (raw.last === id) data.last = id;
  }
  for (const ch of revisionChapters)
    ch.items.forEach((_, i) => {
      const k = reviewKey(ch, i);
      if (raw.review?.[k] === true) data.review[k] = true;
      if (raw.reviewRevealed?.[k] === true) data.reviewRevealed[k] = true;
      const r = raw.reviewAwards?.[k];
      if (data.review[k] && r && [0, 3].includes(r.xp))
        data.reviewAwards[k] = { xp: r.xp, day: dayOrNull(r.day) };
    });
  return data;
}
export function newPlayer(id, name, avatar) {
  if (!validId(id) || !validName(name) || !avatarSet.has(avatar)) return null;
  return {
    id,
    name: cleanName(name),
    avatar,
    course: { ...blank, name: cleanName(name), introduced: true },
    atelier: sanitizeAtelier(null),
  };
}
export function loadPlayers(raw, legacyCourse = null, legacyAtelier = null) {
  if (raw?.version === 2 && Array.isArray(raw.players)) {
    const used = new Set(),
      players = [];
    for (const p of raw.players.slice(0, MAX_PLAYERS)) {
      if (!p || !validId(p.id) || used.has(p.id)) continue;
      const player = newPlayer(p.id, p.name, avatarSet.has(p.avatar) ? p.avatar : avatars[0].id);
      if (!player) continue;
      player.course = { ...normalize(p.course), name: player.name, introduced: true };
      player.atelier = sanitizeAtelier(p.atelier);
      used.add(player.id);
      players.push(player);
    }
    return {
      version: 2,
      players,
      active: used.has(raw.active) ? raw.active : (players[0]?.id ?? null),
    };
  }
  const c = normalize(legacyCourse),
    at = sanitizeAtelier(legacyAtelier);
  const hasHistory =
    c.introduced ||
    Object.keys(c.completed).length ||
    Object.keys(at.done).length ||
    Object.keys(at.drafts).length ||
    Object.keys(at.review).length;
  if (!hasHistory) return { version: 2, players: [], active: null };
  const p = newPlayer('legacy', validName(c.name) ? c.name : 'Apprenant', avatars[0].id);
  p.course = { ...c, name: p.name, introduced: true };
  p.atelier = at;
  return { version: 2, players: [p], active: p.id };
}
export function awardExercise(at, id, now = new Date()) {
  if (Object.hasOwn(at.done, id)) return { atelier: at, earned: 0, already: true };
  const earned = at.revealed[id] ? 0 : 15;
  return {
    atelier: { ...at, done: { ...at.done, [id]: { xp: earned, day: dateKey(now) } } },
    earned,
    already: false,
  };
}
export function awardReview(at, key, now = new Date()) {
  if (Object.hasOwn(at.review, key)) return { atelier: at, earned: 0, already: true };
  const earned = at.reviewRevealed[key] ? 0 : 3;
  return {
    atelier: {
      ...at,
      review: { ...at.review, [key]: true },
      reviewAwards: { ...at.reviewAwards, [key]: { xp: earned, day: dateKey(now) } },
    },
    earned,
    already: false,
  };
}
export const atelierPoints = (at) =>
  [...Object.values(at.done), ...Object.values(at.reviewAwards)].reduce((sum, r) => sum + r.xp, 0);
export const xpRecords = (p) => [
  ...Object.values(p.course.completed),
  ...Object.values(p.atelier.done),
  ...Object.values(p.atelier.reviewAwards),
];
export function periodStart(period, now = new Date()) {
  const t = new Date(now);
  if (period === 'week') t.setDate(t.getDate() - ((t.getDay() + 6) % 7));
  if (period === 'month') t.setDate(1);
  return dateKey(t);
}
export function pointsFor(p, period = 'all', now = new Date()) {
  const today = dateKey(now),
    start = periodStart(period, now);
  return xpRecords(p).reduce(
    (total, r) =>
      total + (period === 'all' || (r.day && r.day >= start && r.day <= today) ? r.xp : 0),
    0,
  );
}
export function rankPlayers(list, period = 'all', now = new Date()) {
  const ranked = list
    .map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, xp: pointsFor(p, period, now) }))
    .filter((p) => p.xp > 0)
    .sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name, 'fr') || a.id.localeCompare(b.id));
  return ranked.map((p) => ({ ...p, rank: ranked.findIndex((r) => r.xp === p.xp) + 1 }));
}
export function learningStreak(p, now = new Date()) {
  const dates = new Set(
    xpRecords(p)
      .map((r) => r.day)
      .filter(Boolean),
  );
  const day = new Date(now);
  if (!dates.has(dateKey(day))) day.setDate(day.getDate() - 1);
  let n = 0;
  while (dates.has(dateKey(day))) {
    day.setDate(day.getDate() - 1);
    n++;
  }
  return n;
}
