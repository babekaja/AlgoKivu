import { expression } from './expression.js';
import { key, fail } from './values.js';

const id = '[\\p{L}_][\\p{L}\\p{N}_]*';
const assignment = new RegExp('^(' + id + ')(?:\\s*\\[(.+)\\])?\\s*(?:←|<-|:=)\\s*(.+)$', 'u');
const blockText = (s) => key(s.trim()).replace(/’/g, "'");
export function compile(src) {
  const rows = src
    .split(/\r?\n/)
    .map((s, i) => ({ s: s.trim(), line: i + 1 }))
    .filter((r) => r.s && !r.s.startsWith('//'));
  if (rows.length > 160) fail('Programme trop long.');
  let i = 0;
  function blocks(stop = [], depth = 0) {
    if (depth > 16) fail('Trop de blocs imbriqués.');
    const nodes = [];
    while (i < rows.length) {
      const { s, line } = rows[i],
        nk = blockText(s);
      if (stop.some((x) => (typeof x === 'string' ? nk === x : x.test(nk)))) break;
      i++;
      let m;
      const need = (...ends) => {
        const n = rows[i];
        if (!n || !ends.includes(blockText(n.s)))
          fail('Ligne ' + line + ' : ' + ends[0] + ' attendu.');
        i++;
      };
      try {
        if (/^(algorithme\b.*|debut|fin)$/.test(nk)) continue;
        if ((m = s.match(/^Selon\s+(.+?)\s+Faire$/iu))) {
          const cases = [];
          let fallback = [];
          while (i < rows.length) {
            const branch = rows[i].s.match(/^Cas\s+(.+?):$/iu);
            if (!branch) break;
            i++;
            cases.push([
              expression(branch[1]),
              blocks([/^cas\s/, /^sinon\s*:?$/, 'finselon', 'fin selon'], depth + 1),
            ]);
          }
          if (!cases.length) fail('Selon attend au moins un Cas valeur :');
          if (rows[i] && /^sinon\s*:?$/.test(blockText(rows[i].s))) {
            i++;
            fallback = blocks(['finselon', 'fin selon'], depth + 1);
          }
          need('finselon', 'fin selon');
          nodes.push({ op: 'switch', target: expression(m[1]), cases, fallback, line });
          continue;
        }
        if (/^constante\s/.test(nk)) {
          const decl = s.replace(/^Constante\s+/iu, '').match(assignment);
          if (!decl || decl[2]) fail('Écris Constante nom ← valeur.');
          nodes.push({ op: 'const', name: key(decl[1]), expr: expression(decl[3]), line });
          continue;
        }
        if ((m = s.match(/^Si\s+(.+?)\s+Alors$/iu))) {
          const yes = blocks(['sinon', 'finsi'], depth + 1);
          let no = [];
          if (rows[i] && blockText(rows[i].s) === 'sinon') {
            i++;
            no = blocks(['finsi'], depth + 1);
          }
          need('finsi');
          nodes.push({ op: 'if', test: expression(m[1]), yes, no, line });
          continue;
        }
        if ((m = s.match(/^Tant\s*que\s+(.+?)\s+Faire$/iu))) {
          const body = blocks(['fintantque', 'fin tantque', 'fin tant que'], depth + 1);
          need('fintantque', 'fin tantque', 'fin tant que');
          nodes.push({ op: 'while', test: expression(m[1]), body, line });
          continue;
        }
        if (nk === 'repeter') {
          const body = blocks([/^jusqu/], depth + 1),
            end = rows[i++]?.s;
          m = end?.match(/^Jusqu(?:['’][aà](?:\s+ce\s+que)?|[aà])\s+(.+)$/iu);
          if (!m) fail('Jusqu’à + condition attendu.');
          nodes.push({ op: 'until', test: expression(m[1]), body, line });
          continue;
        }
        if (
          (m = s.match(
            new RegExp(
              '^Pour\\s+(' + id + ')\\s+(?:allant\\s+)?de\\s+(.+?)\\s+[aà]\\s+(.+?)\\s+Faire$',
              'iu',
            ),
          ))
        ) {
          const body = blocks(['finpour', 'fin pour'], depth + 1);
          need('finpour', 'fin pour');
          nodes.push({
            op: 'for',
            name: key(m[1]),
            from: expression(m[2]),
            to: expression(m[3]),
            body,
            line,
          });
          continue;
        }
        if (
          (m = s.match(new RegExp('^(Fonction|Proc[eé]dure)\\s+(' + id + ')\\(([^)]*)\\)$', 'iu')))
        ) {
          const returns = key(m[1]) === 'fonction',
            end = returns ? 'finfonction' : 'finprocedure';
          const params = m[3].trim() ? m[3].split(',').map((p) => key(p.trim())) : [];
          if (
            params.some((p) => !new RegExp('^' + id + '$', 'u').test(p)) ||
            new Set(params).size !== params.length
          )
            fail('Vérifie la liste des paramètres.');
          const body = blocks([end], depth + 1);
          need(end);
          nodes.push({ op: 'def', name: key(m[2]), params, returns, body, line });
          continue;
        }
        if ((m = s.match(new RegExp('^Lire\\s+(?:\\(\\s*)?(' + id + ')(?:\\s*\\))?$', 'iu')))) {
          nodes.push({ op: 'read', name: key(m[1]), line });
          continue;
        }
        if ((m = s.match(/^(?:[ÉE]crire|Afficher)\s+(.+)$/iu))) {
          nodes.push({ op: 'print', expr: expression(m[1]), line });
          continue;
        }
        if ((m = s.match(/^Retourner\s+(.+)$/iu))) {
          nodes.push({ op: 'return', expr: expression(m[1]), line });
          continue;
        }
        if ((m = s.match(assignment))) {
          nodes.push({
            op: 'set',
            name: key(m[1]),
            index: m[2] ? expression(m[2]) : null,
            expr: expression(m[3]),
            line,
          });
          continue;
        }
        if ((m = s.match(/^Appeler\s+(.+)$/iu))) {
          const expr = expression(m[1]);
          if (expr[0] !== 'call') fail('Écris Appeler nom(paramètres).');
          nodes.push({ op: 'call', expr, line });
          continue;
        }
        fail('Instruction inconnue. Vérifie les mots-clés et la flèche ←.');
      } catch (e) {
        if (/^Ligne \d+ :/.test(e.message)) throw e;
        fail('Ligne ' + line + ' : ' + e.message);
      }
    }
    return nodes;
  }
  return blocks();
}
