// Value constraints shared by the parser and the runtime.

export const key = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export const fail = (m) => {
  throw new Error(m);
};
export const finite = (x) =>
  typeof x === 'number' && Number.isFinite(x) ? x : fail('Un nombre fini est attendu.');
export const truth = (x) =>
  typeof x === 'boolean' ? x : fail('La condition doit donner Vrai ou Faux.');
export const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
