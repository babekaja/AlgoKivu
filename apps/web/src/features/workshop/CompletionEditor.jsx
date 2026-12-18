import { focusField } from '../../ui/input-focus.js';
import React from 'react';
import { Code } from '@phosphor-icons/react';
import { holes } from '@algokivu/game/atelier-engine';

const splitSlots = /(\{\{\d+\}\})/g;
const slotMatch = /^\{\{(\d+)\}\}$/;
export function CompletionEditor({ d, answers, save, slots, active, problem }) {
  const missing = holes(d.code).filter((i) => !answers[i]?.trim());
  const focused = (i) => focusField(slots.current[i]);
  const fill = (n, value) => save(answers.map((a, k) => (k === n ? value : a)));
  const symbols = ['←', '>=', '<=', '≠', '*', '[', ']', '"', '&'];
  return (
    <>
      <div className="at-editor">
        <div className="at-editor-bar">
          <Code size={20} aria-hidden="true" />
          <strong>Pseudo-code</strong>
          <span>
            {answers.length - missing.length}/{answers.length} remplis
          </span>
        </div>
        <div className="at-slot-nav" role="group" aria-label="Aller à un champ">
          <span>À compléter</span>
          {answers.map((answer, i) => (
            <button
              key={i}
              type="button"
              onClick={() => focused(i)}
              aria-label={'Aller au trou ' + (i + 1) + (answer.trim() ? ', rempli' : ', vide')}
              className={answer.trim() ? 'slot-filled' : ''}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <ol aria-label="Éditeur de pseudo-code">
          {d.code.split('\n').map((line, i) => {
            const parts = line.split(splitSlots);
            return (
              <li
                key={i}
                className={parts.some((p) => slotMatch.test(p)) ? 'line-to-complete' : undefined}
              >
                <span className="at-number" aria-hidden="true">
                  {i + 1}
                </span>
                <div className="at-line">
                  {parts.map((chunk, j) => {
                    const h = chunk.match(slotMatch);
                    if (!h)
                      return chunk ? (
                        <span className="at-code-fragment" key={j}>
                          {chunk}
                        </span>
                      ) : null;
                    const n = Number(h[1]),
                      invalid = Boolean(problem && !answers[n]?.trim());
                    return (
                      <label key={j} className={'at-slot' + (invalid ? ' slot-invalid' : '')}>
                        <span aria-hidden="true">Trou {n + 1}</span>
                        <input
                          ref={(el) => {
                            slots.current[n] = el;
                          }}
                          aria-label={'Trou ' + (n + 1) + ' – ligne ' + (i + 1)}
                          aria-invalid={invalid || undefined}
                          maxLength={110}
                          value={answers[n] || ''}
                          placeholder="Écris ici"
                          onFocus={() => {
                            active.current = n;
                          }}
                          autoComplete="off"
                          autoCapitalize="off"
                          spellCheck={false}
                          onChange={(e) => fill(n, e.target.value)}
                        />
                      </label>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="at-keys" aria-label="Symboles du pseudo-code">
        {symbols.map((token) => (
          <button
            type="button"
            key={token}
            title={'Insérer ' + token}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              const n = active.current ?? missing[0] ?? 0,
                input = slots.current[n];
              if (!input) return;
              const a = input.selectionStart ?? 0,
                b = input.selectionEnd ?? a;
              fill(n, (answers[n].slice(0, a) + token + answers[n].slice(b)).slice(0, 110));
              focused(n);
              requestAnimationFrame(() =>
                input.setSelectionRange(a + token.length, a + token.length),
              );
            }}
          >
            {token}
          </button>
        ))}
      </div>
    </>
  );
}
