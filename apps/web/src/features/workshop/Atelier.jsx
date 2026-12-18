import { focusField } from '../../ui/input-focus.js';
import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Code, Eye, Lightbulb, Play } from '@phosphor-icons/react';
import { art } from '../../ui/assets.js';
import { modules, allDrills } from '@algokivu/game/atelier-catalogue';
import { practicalModules, noviceCore, noviceDrills } from '@algokivu/game/novices-drills';
import { atelierPoints, awardExercise } from '@algokivu/game/player-progress';
import { promptFor } from '@algokivu/game/friendly-prompts';
import { check, holes } from '@algokivu/game/atelier-engine';
import { CompletionEditor } from './CompletionEditor.jsx';
import './atelier.css';
import { WrittenHelp } from '../../ui/feedback.jsx';

const has = (o, k) => Object.hasOwn(o, k);
const nextHref = (id) => '#/atelier/' + id;
const display = (v) =>
  typeof v === 'boolean'
    ? v
      ? 'Vrai'
      : 'Faux'
    : typeof v === 'string'
      ? v
      : Array.isArray(v)
        ? '[' + v.map(display).join(', ') + ']'
        : String(v);
const series = (a) =>
  a.length
    ? a.map((v) => (typeof v === 'string' ? JSON.stringify(v) : display(v))).join(' · ')
    : 'Aucune';
function Robot({ name = 'codeKeyboard', ...props }) {
  return <img src={art[name]} alt="" draggable="false" {...props} />;
}
function Diagram() {
  return (
    <figure className="at-diagram">
      <figcaption>Lire le chemin de l’algorithme</figcaption>
      <svg
        viewBox="0 0 330 250"
        role="img"
        aria-label="Début. Lire le stock. Stock supérieur à zéro ? Vrai : disponible. Faux : épuisé. Fin."
      >
        <g stroke="#4c5946" fill="none" strokeWidth="2">
          <path d="M165 39v13m0 34v15m-61 28H75v37m151-37h29v37M75 198v13h90v8m90-21v13h-90" />
        </g>
        <g stroke="#526151" strokeWidth="1.5">
          <rect x="130" y="10" width="70" height="29" rx="15" fill="#d9efbd" />
          <path d="M112 52h117l-12 34H100z" fill="#fff0b4" />
          <path d="m165 100 61 29-61 29-61-29Z" fill="#ffe4a1" />
          <rect x="13" y="166" width="124" height="32" rx="7" fill="#ddf0c6" />
          <rect x="193" y="166" width="124" height="32" rx="7" fill="#ffe6d6" />
          <rect x="135" y="219" width="60" height="23" rx="12" fill="#d9efbd" />
        </g>
        <g textAnchor="middle" fontWeight="800" fontSize="13" fill="#263521">
          <text x="165" y="29">
            Début
          </text>
          <text x="165" y="73">
            Lire stock
          </text>
          <text x="165" y="134">
            stock &gt; 0 ?
          </text>
          <text x="60" y="152">
            Vrai
          </text>
          <text x="280" y="152">
            Faux
          </text>
          <text x="75" y="186">
            Disponible
          </text>
          <text x="255" y="186">
            Épuisé
          </text>
          <text x="165" y="235">
            Fin
          </text>
        </g>
      </svg>
    </figure>
  );
}
function Library({ p, saved }) {
  const completed = allDrills.filter((d) => has(p.done, d.id)).length;
  const first = allDrills.find((d) => !has(p.done, d.id));
  const resume =
    p.last && allDrills.some((d) => d.id === p.last) && !has(p.done, p.last) ? p.last : first?.id;
  return (
    <main id="content" tabIndex={-1} className="paper at-page at-library">
      <header className="at-header">
        <a href="#/parcours">
          <ArrowLeft size={21} weight="bold" /> Parcours
        </a>
        <span>
          <Code size={20} /> AlgoKivu
        </span>
      </header>
      <section className="at-hero">
        <div>
          <p className="at-kicker">ALGORITHMIQUE 1 · UCB</p>
          <h1>Atelier de code</h1>
          <p>
            Complète le pseudo-code, exécute-le et vois ce qu’il fait. Tu peux réessayer autant de
            fois que tu veux.
          </p>
          {resume && (
            <a className="at-primary" href={nextHref(resume)}>
              {completed || p.last ? 'Reprendre' : 'Commencer'}{' '}
              <ArrowRight size={20} weight="bold" />
            </a>
          )}
        </div>
        <Robot />
      </section>
      <section className="at-progress" aria-label="Progression de l’atelier">
        <div>
          <strong>
            {completed}/{allDrills.length} défis réussis
          </strong>
          <b>{atelierPoints(p)} XP d’atelier</b>
        </div>
        <progress value={completed} max={allDrills.length} />
        {!saved && <p role="status">La sauvegarde locale est indisponible dans ce navigateur.</p>}
      </section>
      <a className="at-entry nov-entry" href="#/novices">
        <Robot name="novBook" />
        <span>
          <strong>Cahier des novices</strong>
          <small>Phrases à compléter, programmes à tester et mission Fibonacci.</small>
        </span>
        <ArrowRight size={23} weight="bold" />
      </a>
      <h2>Tes missions</h2>
      <div className="at-modules">
        {modules.map((m, i) => (
          <section className="at-module" key={m.id}>
            <div className="at-module-title">
              <Robot name={m.art} />
              <div>
                <p className="at-kicker">MISSION {String(i + 1).padStart(2, '0')}</p>
                <h3>{m.title}</h3>
              </div>
              <span>
                {m.drills.filter((d) => has(p.done, d.id)).length}/{m.drills.length}
              </span>
            </div>
            {m.drills.map((d) => (
              <a key={d.id} href={nextHref(d.id)} className="at-link">
                <span>{d.title}</span>
                {has(p.done, d.id) ? (
                  <span className="at-checked">
                    <Check weight="bold" size={16} />
                    <span className="sr-only">Réussi</span>
                  </span>
                ) : (
                  <ArrowRight size={18} />
                )}
              </a>
            ))}
          </section>
        ))}
      </div>
      <p className="at-source">
        D’après <em>Algorithmique 1</em>, Philippe Boribo Kikunda, UCB Bukavu, 2021–2022. Exemples
        et défis rédigés pour AlgoKivu.
      </p>
    </main>
  );
}
function TestPanel({ results, problem }) {
  if (problem)
    return (
      <div className="at-error at-notice" role="status">
        <Robot name="robotPuzzle" />
        <span>{problem}</span>
      </div>
    );
  if (!results)
    return (
      <p className="at-empty">
        <Robot name="robotOrder" />
        <span>
          Lance ton code pour comparer la sortie obtenue à la sortie attendue, puis ouvre la trace
          pour suivre les variables.
        </span>
      </p>
    );
  return (
    <div className="at-testlist">
      {results.map((r, i) => (
        <details className={r.ok ? 'at-pass' : 'at-fail'} key={i} open={i === 0 || undefined}>
          <summary>
            Cas {i + 1} <span>{r.ok ? 'Réussi' : 'À corriger'}</span>
          </summary>
          <dl>
            <dt>Entrées</dt>
            <dd>{series(r.input)}</dd>
            <dt>Attendu</dt>
            <dd>{series(r.output)}</dd>
            <dt>Obtenu</dt>
            <dd>{r.error || series(r.out)}</dd>
          </dl>
          {r.trace?.length > 0 && (
            <details className="at-trace">
              <summary>
                Voir la trace des variables{' '}
                <Robot name="programTrace" className="trace-illustration" />
              </summary>
              <table>
                <thead>
                  <tr>
                    <th>Ligne</th>
                    <th>Valeurs après l’instruction</th>
                  </tr>
                </thead>
                <tbody>
                  {r.trace.map((x, j) => (
                    <tr key={j}>
                      <td>{x.line}</td>
                      <td>
                        {Object.entries(x.vars)
                          .map(([k, v]) => k + ' = ' + display(v))
                          .join(' · ') || 'Aucune variable'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {r.trace.length === 100 && (
                <small>Trace limitée aux 100 premières étapes affichables.</small>
              )}
            </details>
          )}
        </details>
      ))}
    </div>
  );
}
function Exercise({ d, m, p, change, saved, feedback }) {
  const [answers, A] = useState(() => p.drafts[d.id] || Array(d.solution.length).fill(''));
  const [results, R] = useState(null),
    [problem, P] = useState(null),
    [hint, H] = useState(false),
    [solution, S] = useState(false),
    [award, W] = useState(null);
  const heading = useRef(null),
    slots = useRef([]),
    active = useRef(null);
  const seq = m.novices
    ? noviceCore.includes(d)
      ? noviceCore
      : noviceDrills.filter((dr) => !noviceCore.includes(dr))
    : allDrills;
  const guide = promptFor(d.id);
  const idx = seq.indexOf(d),
    next = seq[idx + 1],
    home = m.novices ? '#/novices' : '#/atelier';
  const success = results?.every((r) => r.ok);
  useEffect(() => {
    change((old) => (old.last === d.id ? old : { ...old, last: d.id }));
  }, [d.id, change]);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [d.id]);
  function save(a) {
    A(a);
    R(null);
    P(null);
    S(false);
    W(null);
    change((old) => ({ ...old, drafts: { ...old.drafts, [d.id]: a } }));
  }
  function run(e) {
    e.preventDefault();
    P(null);
    W(null);
    try {
      const r = check(d, answers);
      R(r);
      if (r.every((t) => t.ok)) feedback.emit(d.id === 'panier' || d.finish ? 'finish' : 'correct');
      else feedback.emit('retry');
      if (r.every((t) => t.ok) && !has(p.done, d.id)) {
        W(awardExercise(p, d.id).earned);
        change((old) => awardExercise(old, d.id).atelier);
      }
    } catch (err) {
      feedback.stop();
      R(null);
      P(err.message);
      focusField(slots.current[holes(d.code).find((i) => !answers[i]?.trim())]);
    }
  }
  function reveal() {
    save([...d.solution]);
    S(true);
    change((old) => ({ ...old, revealed: { ...old.revealed, [d.id]: true } }));
  }
  return (
    <main id="content" tabIndex={-1} className="paper at-page at-exercise">
      <header className="at-header">
        <a href={home}>
          <ArrowLeft size={21} weight="bold" /> {m.novices ? 'Cahier' : 'Missions'}
        </a>
        <span>
          {idx + 1}/{seq.length} · {p.done[d.id] ? 'Réussi' : 'À jouer'}
        </span>
      </header>
      <div className="at-mission">
        <div>
          <p className="at-kicker">{m.title}</p>
          <h1 ref={heading} tabIndex={-1}>
            {d.title}
          </h1>
          <p>{guide?.context || d.task}</p>
        </div>
        {guide && <Robot name={guide.art} className="mission-art" />}
      </div>
      <div className="at-grid">
        <aside className="at-lesson">
          {guide && (
            <div className="mission-plan">
              <h2>
                <Robot name="studyDesk" /> Ce que ton code doit faire
              </h2>
              <ol>
                {guide.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          )}
          <div className="at-section-title">
            <Robot name={m.art} />
            <h2>Leçon rapide</h2>
          </div>
          <p>{m.lesson}</p>
          <div className="at-example">
            <strong>Exemple</strong>
            <p>{m.sample}</p>
          </div>
          {m.diagram && <Diagram />}
          <small>
            {m.novices
              ? 'Exercice pour novices · Partie VII et bonus'
              : m.pages === 'Synthèse'
                ? 'Synthèse du cours'
                : 'Syllabus Algo1 · p. ' + m.pages}
          </small>
        </aside>
        <div className="at-work">
          <form onSubmit={run} className="at-form">
            <p className="mission-editor-help">
              Écris seulement ce qui manque dans les cases numérotées, puis lance le code.
            </p>
            <CompletionEditor
              d={d}
              answers={answers}
              save={save}
              slots={slots}
              active={active}
              problem={problem}
            />
            <div className="at-actions">
              <button className="at-primary" type="submit">
                <Play size={18} weight="fill" /> Exécuter et vérifier
              </button>
              <button
                type="button"
                className="at-secondary"
                aria-expanded={hint}
                onClick={() => H(!hint)}
              >
                <Lightbulb size={19} /> Indice
              </button>
            </div>
            {hint && (
              <div className="at-hint at-notice">
                <Robot name="codeHint" />
                <span>{d.hint}</span>
              </div>
            )}
          </form>
          <section className="at-console" aria-label="Console et résultats">
            <h2>
              <Robot name="codeConsole" /> Console
            </h2>
            <p className={success ? 'at-success-note' : 'at-live'} role="status">
              {success
                ? award === 15
                  ? 'Tous les cas passent ! +15 XP.'
                  : 'Tous les cas passent !'
                : results
                  ? 'Pas encore. Compare « Attendu » et « Obtenu », puis change une case à la fois.'
                  : ''}
            </p>
            <TestPanel results={results} problem={problem} />
            {results && !success && <WrittenHelp id={d.id} />}
          </section>
          {success ? (
            <div className="at-bilan">
              <Robot name={next ? 'robotPaperPlane' : 'codeMedal'} />
              <div>
                <strong>
                  {next
                    ? 'Défi réussi !'
                    : seq.every((dr) => p.done[dr.id])
                      ? 'Toutes les missions sont réussies !'
                      : 'Mission finale réussie !'}
                </strong>
                <p>{d.why}</p>
                <a className="at-primary" href={next ? nextHref(next.id) : home}>
                  {next ? 'Défi suivant' : 'Revenir aux missions'} <ArrowRight size={19} />
                </a>
              </div>
            </div>
          ) : null}
          <div className="at-tools">
            <button type="button" onClick={() => save(Array(d.solution.length).fill(''))}>
              Effacer mes réponses
            </button>
            <details open={solution || undefined}>
              <summary>
                <Eye size={18} /> Correction
              </summary>
              <p>
                Si tu affiches la solution avant de réussir, le défi reste jouable mais ne rapporte
                pas d’XP.
              </p>
              {solution ? (
                <p>{d.why}</p>
              ) : (
                <button type="button" onClick={reveal}>
                  Insérer la solution
                </button>
              )}
            </details>
          </div>
          {!saved && (
            <p role="status" className="at-error">
              Ton navigateur bloque la sauvegarde locale.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
export function Atelier({ id, progress, feedback }) {
  const m = [...modules, ...practicalModules].find((m) => m.drills.some((d) => d.id === id));
  return m ? (
    <Exercise
      key={id}
      d={m.drills.find((d) => d.id === id)}
      m={m}
      feedback={feedback}
      {...progress}
    />
  ) : (
    <Library {...progress} />
  );
}
