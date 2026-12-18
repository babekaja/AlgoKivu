import { key, fail, finite } from './values.js';

const lex =
  /"(?:[^"\\]|\\["\\nt])*"|\d+(?:\.\d+)?|[\p{L}_][\p{L}\p{N}_]*|<=|>=|<>|≠|[+\-*/^&=<>(),\[\]]/uy;
const priority = {
  ou: 1,
  et: 2,
  '=': 3,
  '<>': 3,
  '<': 3,
  '>': 3,
  '<=': 3,
  '>=': 3,
  '&': 4,
  '+': 5,
  '-': 5,
  '*': 6,
  '/': 6,
  mod: 6,
  div: 6,
  '^': 7,
};
export function expression(src) {
  if (src.length > 320) fail('Expression trop longue.');
  let ts = [],
    i = 0;
  while (i < src.length) {
    if (/\s/.test(src[i])) {
      i++;
      continue;
    }
    lex.lastIndex = i;
    const m = lex.exec(src);
    if (!m) fail('Caractère inattendu : ' + src[i]);
    ts.push(m[0].startsWith('"') ? { str: JSON.parse(m[0]) } : m[0] === '≠' ? '<>' : key(m[0]));
    i = lex.lastIndex;
  }
  let k = 0;
  function require(t) {
    if (ts[k++] !== t) fail('Symbole attendu : ' + t);
  }
  function list(end) {
    const a = [];
    if (ts[k] !== end) {
      a.push(parse(0));
      while (ts[k] === ',') {
        k++;
        a.push(parse(0));
      }
    }
    require(end);
    return a;
  }
  function parse(min) {
    const t = ts[k++];
    let a;
    if (t == null) fail('Expression incomplète.');
    if (typeof t === 'object') a = ['lit', t.str];
    else if (/^\d/.test(t)) a = ['lit', finite(Number(t))];
    else if (t === 'vrai' || t === 'faux') a = ['lit', t === 'vrai'];
    else if (t === '(') {
      a = parse(0);
      require(')');
    } else if (t === '[') a = ['array', list(']')];
    else if (t === '-' || t === 'non') a = ['un', t, parse(t === 'non' ? 3 : 7)];
    else if (/^[\p{L}_][\p{L}\p{N}_]*$/u.test(t)) {
      if (ts[k] === '(') {
        k++;
        a = ['call', t, list(')')];
      } else a = ['name', t];
    } else fail('Symbole inattendu : ' + t);
    while (ts[k] === '[') {
      k++;
      a = ['idx', a, parse(0)];
      require(']');
    }
    while (Object.hasOwn(priority, ts[k]) && priority[ts[k]] >= min) {
      const op = ts[k++];
      a = ['op', op, a, parse(priority[op] + (op === '^' ? 0 : 1))];
    }
    return a;
  }
  const a = parse(0);
  if (k !== ts.length) fail('Il reste quelque chose après cette expression.');
  return a;
}
