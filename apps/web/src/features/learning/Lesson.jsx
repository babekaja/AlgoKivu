import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, ChartBar, Check, X } from '@phosphor-icons/react';
import { complete, rightOrder } from '@algokivu/game/lessons';
import { Brand, Pic, Primary, Segments, Title } from '../../ui/Core.jsx';
import { go } from '../../navigation/routes.js';
import { SortList } from './SortList.jsx';

const icons = { right: Check, wrong: X };
function Feedback({ status, text }) {
  return (
    <div aria-live="polite" className={'coach ' + (status === 'wrong' ? 'coach-error' : '')}>
      <Pic name="bravo" />
      <p>
        <strong>
          {status === 'right'
            ? 'Bonne réponse !'
            : status === 'wrong'
              ? 'Pas encore !'
              : 'Astuce :'}
        </strong>
        <span>{text}</span>
      </p>
    </div>
  );
}
function Snippet({ lines }) {
  return (
    <div className="snippet" aria-label="Pseudo-code">
      <div className="lights" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <ol>
        {lines.map((line, i) => (
          <li key={i}>
            <code>
              {line
                .split(/(\d+)/)
                .map((part, n) => (/^\d+$/.test(part) ? <em key={n}>{part}</em> : part))}
            </code>
          </li>
        ))}
      </ol>
    </div>
  );
}
function LessonStep({ step, index, total, lesson, onBack, onNext, onAnswer, feedback }) {
  const [value, setValue] = useState(null),
    [items, setItems] = useState(step.initial || []),
    [status, setStatus] = useState(null);
  const lessonTitle =
    step.type === 'story' && lesson.id === 'bases' && index === 1 ? 'Les variables' : lesson.title;
  const isStory = step.type === 'story',
    isSort = step.type === 'order';
  const correct = isSort ? rightOrder(step.items, items) : value === step.answer;
  const [accepted, setAccepted] = useState(false);
  const heading = useRef(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  function action() {
    if (isStory || status === 'right' || (!isSort && status === 'wrong')) {
      onNext();
      return;
    }
    if (status === 'wrong' && isSort) {
      setStatus(null);
      return;
    }
    if (!isSort && value === null) return;
    feedback.emit(correct ? 'correct' : 'retry');
    setStatus(correct ? 'right' : 'wrong');
    if (!accepted) {
      onAnswer(index, correct);
      setAccepted(true);
    }
  }
  const cta = isStory
    ? 'Suivant'
    : status === 'wrong' && isSort
      ? 'Réessayer'
      : status
        ? 'Continuer'
        : 'Vérifier';
  return (
    <main
      className={'learning paper ' + (isStory ? 'story' : isSort ? 'reorder' : 'quiz')}
      id="content"
      tabIndex={-1}
    >
      <header className="lesson-bar">
        <button type="button" className="back" aria-label="Retour" onClick={onBack}>
          <ArrowLeft weight="bold" size={23} />
        </button>
        <div>
          {isStory && <strong>{lessonTitle}</strong>}
          <Segments total={total} now={index + 1} />
        </div>
        <span className="step-pill">
          {index + 1}/{total}
        </span>
      </header>
      <div className="lesson-content">
        {isStory ? (
          <>
            <Pic
              name={step.art}
              alt=""
              className={'story-art ' + (step.art === 'variables' ? 'variables-art' : '')}
            />
            <h1 tabIndex={-1} ref={heading}>
              {step.art === 'variables' ? (
                <>
                  Une variable,
                  <br />
                  c’est une boîte !
                </>
              ) : (
                step.title
              )}
            </h1>
            <p className="support">{step.body}</p>
            <div className="example">
              <strong>
                {step.art === 'variables' ? (
                  <>
                    âge ← <mark>18</mark>
                  </>
                ) : (
                  step.example
                )}
              </strong>
              <p>{step.caption}</p>
            </div>
          </>
        ) : isSort ? (
          <>
            <h1 tabIndex={-1} ref={heading}>
              À toi de jouer !
            </h1>
            <p className="support">Mets les étapes dans le bon ordre.</p>
            <SortList step={step} items={items} setItems={setItems} locked={status !== null} />
            <Feedback
              status={status}
              text={
                status === 'wrong'
                  ? 'Commence par les données, puis fais le calcul.'
                  : status === 'right'
                    ? 'Les données arrivent avant le calcul.'
                    : step.hint
              }
            />
          </>
        ) : (
          <>
            <h1 tabIndex={-1} ref={heading}>
              {step.title}
            </h1>
            <Snippet lines={step.code} />
            <fieldset className="options">
              <legend className="sr-only">Choisis une réponse</legend>
              {step.options.map((option, i) => {
                const good = status !== null && i === step.answer,
                  bad = status === 'wrong' && value === i,
                  Mark = good ? icons.right : bad ? icons.wrong : null;
                return (
                  <label
                    key={i}
                    className={
                      'option ' +
                      (good ? 'correct' : bad ? 'incorrect' : value === i ? 'selected' : '')
                    }
                  >
                    <input
                      type="radio"
                      name="answer"
                      checked={value === i}
                      disabled={status !== null}
                      onChange={() => setValue(i)}
                    />
                    <span>{option}</span>
                    {Mark && <Mark size={25} weight="bold" aria-hidden="true" />}
                  </label>
                );
              })}
            </fieldset>
            {status && <Feedback status={status} text={step.explanation} />}
          </>
        )}
      </div>
      <div className="lesson-action">
        <Primary onClick={action} disabled={!isStory && !isSort && value === null}>
          {cta}
        </Primary>
      </div>
    </main>
  );
}
function Results({ result, lesson, score }) {
  return (
    <main className="results paper" id="content" tabIndex={-1}>
      <Brand />
      <Pic className="result-robot" name="robotCelebration" />
      <Title>{score === 100 ? 'Bravo, sans faute !' : 'Leçon terminée !'}</Title>
      <p>Tu as terminé {lesson.title.toLowerCase()}.</p>
      <div className="result-row">
        <div>
          <ChartBar size={29} weight="bold" />
          <b>{score} %</b>
          <small>Bonnes réponses</small>
        </div>
        <div>
          <Pic name="star" />
          <b>+{result.earned} XP</b>
          <small>{result.repeat ? 'Déjà récompensée' : 'XP gagnés'}</small>
        </div>
      </div>
      <div className="lesson-action">
        <Primary onClick={() => go('parcours')}>Mon parcours</Primary>
      </div>
    </main>
  );
}
export function Lesson({ lesson, state, update, feedback }) {
  const [index, setIndex] = useState(0),
    [answers, setAnswers] = useState({}),
    [result, setResult] = useState(null);
  const graded = lesson.steps.filter((x) => x.type !== 'story').length;
  const correct = Object.values(answers).filter(Boolean).length;
  function next() {
    if (index + 1 < lesson.steps.length) {
      setIndex(index + 1);
      window.scrollTo(0, 0);
      return;
    }
    const r = complete(state, lesson, correct, graded);
    update(() => r.state);
    setResult(r);
    window.scrollTo(0, 0);
  }
  if (result)
    return <Results result={result} lesson={lesson} score={Math.round((100 * correct) / graded)} />;
  return (
    <LessonStep
      key={index}
      step={lesson.steps[index]}
      index={index}
      total={lesson.steps.length}
      lesson={lesson}
      feedback={feedback}
      onAnswer={(i, good) => setAnswers((a) => (Object.hasOwn(a, i) ? a : { ...a, [i]: good }))}
      onNext={next}
      onBack={() => {
        if (index === 0) {
          go('parcours');
          return;
        }
        setIndex(index - 1);
        window.scrollTo(0, 0);
      }}
    />
  );
}
