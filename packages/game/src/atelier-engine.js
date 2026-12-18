import { execute } from './engine/runtime.js';
import { eq, fail } from './engine/values.js';
export { execute };

export const holes = (source) => [...source.matchAll(/\{\{(\d+)\}\}/g)].map((x) => Number(x[1]));
export function fill(source, answers) {
  if (holes(source).some((i) => !answers[i]?.trim()))
    fail('Complète tous les trous avant de lancer.');
  if (answers.some((x) => x != null && (x.length > 110 || /[\r\n]/.test(x))))
    fail('Un trou doit tenir sur une ligne.');
  return source.replace(/\{\{(\d+)\}\}/g, (_, i) => answers[Number(i)].trim());
}
export function check(challenge, answers) {
  const program = fill(challenge.code, answers);
  return challenge.tests.map(({ input, output }) => {
    try {
      const result = execute(program, input);
      return { ...result, input, output, ok: eq(result.out, output) };
    } catch (e) {
      return { input, output, ok: false, error: e.message };
    }
  });
}
