import { compile } from './program.js';
import { eq, fail, finite, truth } from './values.js';

const built = {
  mod: ([a, b]) => {
    finite(a);
    finite(b);
    return finite(a % b);
  },
  ent: ([a]) => Math.trunc(finite(a)),
  longueur: ([a]) =>
    typeof a === 'string' || Array.isArray(a)
      ? a.length
      : fail('Longueur attend un texte ou un tableau.'),
  trouve: ([a, b]) =>
    typeof a === 'string' && typeof b === 'string'
      ? a.indexOf(b) + 1
      : fail('Trouve attend deux textes.'),
  gauche: ([a, b]) =>
    typeof a === 'string' ? a.slice(0, Math.max(0, finite(b))) : fail('Gauche attend un texte.'),
  droite: ([a, b]) =>
    typeof a === 'string'
      ? a.slice(Math.max(0, a.length - Math.max(0, finite(b))))
      : fail('Droite attend un texte.'),
  alea: () => Math.random(),
};
function at(arr, i) {
  if (!Array.isArray(arr) || !Number.isInteger(i) || i < 0 || i >= arr.length)
    fail('Indice hors du tableau : ' + i + '.');
  return arr[i];
}
function clone(x) {
  if (Array.isArray(x)) {
    if (x.length > 100 || x.some(Array.isArray))
      fail('Utilise un tableau simple de 100 cases au maximum.');
    return [...x];
  }
  return x;
}
export function execute(src, inputs = []) {
  if (src.length > 10000) fail('Programme trop long.');
  const code = compile(src),
    out = [],
    trace = [],
    vars = new Map(),
    defs = new Map(),
    constants = new WeakMap();
  let used = 0,
    steps = 0,
    depth = 0,
    atLine = 1;
  function tick() {
    if (++steps > 2500) fail('Exécution arrêtée : vérifie que ta boucle se termine.');
  }
  function get(scope, n) {
    if (!scope.has(n)) fail('Variable non définie : ' + n + '.');
    return scope.get(n);
  }
  function val(a, s, statement = false) {
    const [t, x, y, z] = a;
    if (t === 'lit') return x;
    if (t === 'name') return get(s, x);
    if (t === 'array') return clone(x.map((n) => val(n, s)));
    if (t === 'idx') return at(val(x, s), val(y, s));
    if (t === 'un') return x === '-' ? finite(-finite(val(y, s))) : !truth(val(y, s));
    if (t === 'op') {
      const l = val(y, s);
      if (x === 'et') return truth(l) && truth(val(z, s));
      if (x === 'ou') return truth(l) || truth(val(z, s));
      const r = val(z, s);
      if (x === '=') return eq(l, r);
      if (x === '<>') return !eq(l, r);
      if (x === '&') {
        const joined = String(l) + String(r);
        if (joined.length > 2048) fail('Texte trop long.');
        return joined;
      }
      const n = finite(l),
        m = finite(r);
      switch (x) {
        case '<':
          return n < m;
        case '>':
          return n > m;
        case '<=':
          return n <= m;
        case '>=':
          return n >= m;
        case '+':
          return finite(n + m);
        case '-':
          return finite(n - m);
        case '*':
          return finite(n * m);
        case '/':
          return finite(n / m);
        case 'mod':
          return finite(n % m);
        case 'div':
          if (!Number.isSafeInteger(n) || !Number.isSafeInteger(m) || m === 0)
            fail('DIV attend deux entiers et un diviseur non nul.');
          return Math.trunc(n / m) || 0;
        case '^':
          return finite(n ** m);
      }
    }
    if (t === 'call') {
      if (++depth > 24) fail('Trop d’appels imbriqués.');
      try {
        if (Object.hasOwn(built, x)) {
          if (statement) fail('Cette fonction doit être utilisée dans une expression.');
          const argc = { mod: 2, ent: 1, longueur: 1, trouve: 2, gauche: 2, droite: 2, alea: 0 }[x];
          if (y.length !== argc) fail('Vérifie le nombre de paramètres de ' + x + '.');
          return built[x](y.map((n) => val(n, s)));
        }
        const d = defs.get(x);
        if (!d) fail('Sous-programme inconnu : ' + x + '.');
        if (d.returns === statement)
          fail(
            d.returns
              ? 'Utilise le résultat de cette fonction.'
              : 'Une procédure s’utilise avec Appeler.',
          );
        if (y.length !== d.params.length) fail('Vérifie le nombre de paramètres.');
        const args = y.map((n) => val(n, s));
        const local = new Map(d.params.map((p, i) => [p, d.returns ? clone(args[i]) : args[i]]));
        const result = run(d.body, local, d.returns);
        if (d.returns && !result) fail('Cette fonction doit retourner une valeur.');
        return result?.value;
      } finally {
        depth--;
      }
    }
    fail('Expression inconnue.');
  }
  function writable(s, name) {
    if (constants.get(s)?.has(name)) fail('Tu ne peux pas modifier la constante ' + name + '.');
  }
  function run(nodes, s, canReturn = false) {
    for (const n of nodes) {
      tick();
      atLine = n.line;
      const v = (e) => val(e, s),
        test = () => truth(v(n.test));
      let r;
      switch (n.op) {
        case 'def':
          defs.set(n.name, n);
          break;
        case 'const': {
          writable(s, n.name);
          const x = v(n.expr);
          if (Array.isArray(x)) fail('Une constante doit contenir une valeur simple.');
          s.set(n.name, x);
          if (!constants.has(s)) constants.set(s, new Set());
          constants.get(s).add(n.name);
          break;
        }
        case 'set':
          writable(s, n.name);
          if (n.index) {
            const arr = get(s, n.name),
              i = v(n.index);
            at(arr, i);
            const value = v(n.expr);
            if (Array.isArray(value)) fail('Une case ne peut pas contenir un tableau.');
            arr[i] = value;
          } else s.set(n.name, clone(v(n.expr)));
          break;
        case 'read':
          writable(s, n.name);
          if (used >= inputs.length) fail('Il manque une valeur à lire.');
          s.set(n.name, clone(inputs[used++]));
          break;
        case 'print':
          if (out.length >= 150) fail('Trop de valeurs affichées.');
          out.push(clone(v(n.expr)));
          break;
        case 'return':
          if (!canReturn) fail('Retourner ne s’utilise que dans une fonction.');
          return { value: v(n.expr) };
        case 'call':
          val(n.expr, s, true);
          break;
        case 'switch': {
          const target = v(n.target);
          const chosen = n.cases.find(([value]) => eq(target, v(value)));
          r = run(chosen?.[1] || n.fallback, s, canReturn);
          break;
        }
        case 'if':
          r = run(test() ? n.yes : n.no, s, canReturn);
          break;
        case 'while':
          while (test()) {
            tick();
            if ((r = run(n.body, s, canReturn))) return r;
            atLine = n.line;
          }
          break;
        case 'until':
          do {
            tick();
            if ((r = run(n.body, s, canReturn))) return r;
            atLine = n.line;
          } while (!test());
          break;
        case 'for': {
          const start = v(n.from),
            end = v(n.to);
          if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end))
            fail('Les bornes doivent être des entiers.');
          for (let j = start; j <= end; j++) {
            tick();
            writable(s, n.name);
            s.set(n.name, j);
            if ((r = run(n.body, s, canReturn))) return r;
          }
          break;
        }
      }
      if (r) return r;
      if (trace.length < 100 && ['const', 'set', 'read', 'print'].includes(n.op))
        trace.push({
          line: n.line,
          vars: Object.fromEntries([...s].map(([k, v]) => [k, clone(v)])),
        });
    }
  }
  try {
    run(code, vars);
  } catch (e) {
    fail('Ligne ' + atLine + ' : ' + e.message);
  }
  return { out, trace };
}
