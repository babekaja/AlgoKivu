import { focusField } from '../../ui/input-focus.js';
import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Code, Lightbulb } from '@phosphor-icons/react';
import { art } from '../../ui/assets.js';
import { noviceCore, practicalModules } from '@algokivu/game/novices-drills';
import {
  matchesTerm,
  revisionChapters,
  reviewKey,
  totalReviews,
} from '@algokivu/game/novices-review';
import { awardReview } from '@algokivu/game/player-progress';
import './novices.css';

const learnLink = (id) => '#/revision/' + id;
const drillLink = (id) => '#/atelier/' + id;
const Img = ({ name, ...props }) => <img alt="" draggable="false" src={art[name]} {...props} />;
const Chip = ({ done }) =>
  done ? (
    <span className="at-checked">
      <Check size={16} weight="bold" />
      <span className="sr-only">Terminé</span>
    </span>
  ) : (
    <ArrowRight size={18} aria-hidden="true" />
  );
function Head({ href, label, children }) {
  return (
    <header className="at-header">
      <a href={href}>
        <ArrowLeft size={21} weight="bold" />
        {label}
      </a>
      <span>
        <BookOpen size={19} aria-hidden="true" />
        {children}
      </span>
    </header>
  );
}
function Progress({ current, total, label }) {
  return (
    <div className="nov-progress">
      <strong>
        {current}/{total} {label}
      </strong>
      <progress value={current} max={total} aria-label={label} />
    </div>
  );
}
export function Workbook({ progress: { p, saved } }) {
  const answered = Object.keys(p.review).length,
    checked = noviceCore.filter((d) => p.done[d.id]).length;
  const first = noviceCore.find((d) => !p.done[d.id]);
  const next = first ? drillLink(first.id) : '#/atelier/nov-fibonacci';
  return (
    <main className="paper at-page nov-page" id="content" tabIndex={-1}>
      <Head href="#/atelier" label="Atelier">
        AlgoKivu
      </Head>
      <section className="at-hero nov-hero">
        <div>
          <p className="at-kicker">ALGORITHMIQUE · PREMIERS PAS</p>
          <h1>Cahier des novices</h1>
          <p>
            Complète une idée, puis fais tourner le code. Pars d’un message de présentation et
            avance jusqu’à Fibonacci.
          </p>
          <a className="at-primary" href={next}>
            <Code weight="bold" size={19} />
            {!first
              ? 'Rejouer Fibonacci'
              : checked
                ? 'Reprendre la pratique'
                : 'Commencer la pratique'}
          </a>
        </div>
        <Img name="novBook" fetchPriority="high" />
      </section>
      <div className="at-progress nov-progress-row">
        <Progress current={answered} total={totalReviews} label="phrases validées" />
        <Progress current={checked} total={noviceCore.length} label="programmes réussis" />
      </div>
      {!saved && (
        <p className="at-error" role="status">
          La sauvegarde locale est indisponible dans ce navigateur.
        </p>
      )}
      <section className="nov-section">
        <div className="nov-section-heading">
          <Img name="novReview" />
          <div>
            <p className="at-kicker">RÉVISION · EN QUELQUES MOTS</p>
            <h2>Complète les phrases</h2>
          </div>
        </div>
        <div className="nov-review-list">
          {revisionChapters.map((ch) => {
            const count = ch.items.filter((_, i) => p.review[reviewKey(ch, i)]).length;
            return (
              <a className="nov-review-card" href={learnLink(ch.id)} key={ch.id}>
                <Img name={ch.art} loading="lazy" />
                <span>
                  <strong>{ch.title}</strong>
                  <small>
                    {count}/{ch.items.length} validées
                  </small>
                </span>
                <Chip done={count === ch.items.length} />
              </a>
            );
          })}
        </div>
      </section>
      <section className="nov-section">
        <div className="nov-section-heading">
          <Img name="novFlag" />
          <div>
            <p className="at-kicker">PRATIQUE · PSEUDO-CODE</p>
            <h2>Complète et exécute</h2>
          </div>
        </div>
        <div className="at-modules">
          {practicalModules.map((m, i) => (
            <section className="at-module nov-module" key={m.id}>
              <div className="at-module-title">
                <Img name={m.art} loading="lazy" />
                <div>
                  <p className="at-kicker">
                    {i === 3 ? 'POUR ALLER PLUS LOIN' : 'PARCOURS ' + (i + 1)}
                  </p>
                  <h3>{m.title}</h3>
                </div>
                <span>
                  {m.drills.filter((d) => p.done[d.id]).length}/{m.drills.length}
                </span>
              </div>
              {m.drills.map((d) => (
                <a key={d.id} href={drillLink(d.id)} className="at-link">
                  <span>{d.title}</span>
                  <Chip done={!!p.done[d.id]} />
                </a>
              ))}
            </section>
          ))}
        </div>
      </section>
      <p className="at-source">
        Adapté de <em>Exercice pour novices</em>, parties I à VII. Les 13 programmes suivent l’ordre
        du document ; les deux bonus appliquent aussi DIV et Selon… Cas.
      </p>
    </main>
  );
}
function Words({ chapter, progress: { p, change }, feedback }) {
  const start = chapter.items.findIndex((_, i) => !p.review[reviewKey(chapter, i)]);
  const [i, I] = useState(start < 0 ? 0 : start),
    [value, V] = useState(''),
    [status, S] = useState(null),
    [hint, H] = useState(false),
    [solution, Sol] = useState(false),
    [end, E] = useState(false),
    [earned, earnedSet] = useState(0);
  const input = useRef(null),
    title = useRef(null),
    ex = chapter.items[i];
  const done = chapter.items.filter((_, n) => p.review[reviewKey(chapter, n)]).length;
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, [chapter.id, end]);
  function go(n, focus = true) {
    I(n);
    V('');
    S(null);
    H(false);
    Sol(false);
    earnedSet(0);
    if (focus) requestAnimationFrame(() => focusField(input.current));
  }
  function submit(e) {
    e.preventDefault();
    if (status === 'right') {
      if (i + 1 < chapter.items.length) go(i + 1);
      else {
        E(true);
        feedback.emit('finish');
      }
      return;
    }
    if (!value.trim()) {
      S('empty');
      focusField(input.current);
      return;
    }
    const good = matchesTerm(ex, value);
    S(good ? 'right' : 'wrong');
    feedback.emit(good ? 'correct' : 'retry');
    if (good) {
      const k = reviewKey(chapter, i);
      earnedSet(awardReview(p, k).earned);
      change((old) => awardReview(old, k).atelier);
    }
  }
  return (
    <main className="paper at-page nov-page" id="content" tabIndex={-1}>
      <Head href="#/novices" label="Cahier">
        Révision
      </Head>
      <section className="at-hero nov-hero nov-review-hero">
        <div>
          <p className="at-kicker">{end ? 'BILAN' : 'UNE IDÉE À COMPLÉTER'}</p>
          <h1 tabIndex={-1} ref={title}>
            {chapter.title}
          </h1>
          <Progress current={done} total={chapter.items.length} label="phrases validées" />
        </div>
        <Img name={end ? 'novFlag' : chapter.art} />
      </section>
      {end ? (
        <div className="nov-question">
          <h2>{done === chapter.items.length ? 'Chapitre validé !' : 'Fin du chapitre'}</h2>
          <p>
            {done}/{chapter.items.length} phrases validées. Retrouve tes progrès dans le cahier.
          </p>
          <a className="at-primary" href="#/novices">
            Retour au cahier
          </a>
        </div>
      ) : (
        <>
          <div className="nov-question-picker" role="group" aria-label="Questions du chapitre">
            {chapter.items.map((_, n) => (
              <button
                key={n}
                type="button"
                aria-label={
                  'Question ' + (n + 1) + (p.review[reviewKey(chapter, n)] ? ', validée' : '')
                }
                aria-pressed={i === n}
                onClick={() => go(n, false)}
              >
                {p.review[reviewKey(chapter, n)] ? <Check size={16} weight="bold" /> : n + 1}
              </button>
            ))}
          </div>
          <form className="nov-question" onSubmit={submit}>
            <p className="at-kicker">
              QUESTION {i + 1} SUR {chapter.items.length}
            </p>
            <h2>Quel mot manque ?</h2>
            <label className="nov-fill">
              <span>{ex.before}</span>
              <input
                ref={input}
                value={value}
                placeholder="À compléter"
                aria-label="Mot manquant"
                maxLength={90}
                autoComplete="off"
                spellCheck={false}
                readOnly={status === 'right'}
                onChange={(e) => {
                  V(e.target.value);
                  S(null);
                  Sol(false);
                }}
              />
              <span>{ex.after.trimStart().startsWith('.') ? ex.after.trim() : ex.after}</span>
            </label>
            <div className="at-actions">
              <button className="at-primary" type="submit">
                {status === 'right'
                  ? i + 1 === chapter.items.length
                    ? 'Voir le bilan'
                    : 'Question suivante'
                  : 'Vérifier'}
                <ArrowRight size={18} />
              </button>
              {status !== 'right' && (
                <button
                  className="at-secondary"
                  type="button"
                  onClick={() => H((v) => !v)}
                  aria-expanded={hint}
                >
                  <Lightbulb size={18} />
                  Indice
                </button>
              )}
            </div>
            {status && (
              <p role="status" className={status === 'right' ? 'at-success-note' : 'at-error'}>
                {status === 'right'
                  ? 'Bonne réponse ! ' + (earned ? '+' + earned + ' XP. ' : '') + ex.help
                  : status === 'empty'
                    ? 'Écris un mot ou une expression avant de vérifier.'
                    : 'Pas encore. Essaie un autre mot, ou ouvre l’indice.'}
              </p>
            )}
            {hint && status !== 'right' && (
              <div className="at-hint">
                <p>{ex.help}</p>
                <button
                  type="button"
                  className="nov-answer"
                  onClick={() => {
                    if (!solution) {
                      const k = reviewKey(chapter, i);
                      change((old) => ({
                        ...old,
                        reviewRevealed: { ...old.reviewRevealed, [k]: true },
                      }));
                    }
                    Sol(!solution);
                  }}
                  aria-expanded={solution}
                >
                  {solution ? 'Masquer un exemple' : 'Voir un exemple de réponse'}
                </button>
                {solution && (
                  <p>
                    <strong>{ex.terms[0]}</strong>
                  </p>
                )}
              </div>
            )}
          </form>
        </>
      )}
    </main>
  );
}
export function Review({ id, progress, feedback }) {
  const chapter = revisionChapters.find((c) => c.id === id);
  return chapter ? (
    <Words key={id} chapter={chapter} progress={progress} feedback={feedback} />
  ) : (
    <Workbook progress={progress} />
  );
}
