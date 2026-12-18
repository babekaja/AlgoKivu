import React, { useState } from 'react';
import { View } from 'react-native';
import { complete, lessonById, move, rightOrder } from '@algokivu/game/lessons';
import { Art, Badge, Button, Card, Notice, Progress, Row, Screen, Txt } from '../../ui/Primitives';

function LessonStep({ step, index, total, back, next, record, feedback }) {
  const [choice, C] = useState(null);
  const [order, O] = useState(step.initial || []);
  const [selected, S] = useState(null);
  const [evaluation, E] = useState(null);
  const story = step.type === 'story';
  const ordering = step.type === 'order';
  function validate() {
    const good = ordering ? rightOrder(step.items, order) : choice === step.answer;
    E(good);
    record(good);
    feedback(good ? 'correct' : 'retry');
  }
  const explanation = ordering
    ? evaluation
      ? 'Les données arrivent avant le calcul.'
      : step.hint
    : step.explanation;
  return (
    <Screen
      name={'lesson-step-' + index}
      onBack={back}
      footer={
        story ? (
          <Button label="Suivant" onPress={() => next(null)} />
        ) : (
          <Button
            label={
              ordering && evaluation === false
                ? 'Réessayer'
                : evaluation !== null
                  ? 'Continuer'
                  : 'Vérifier'
            }
            disabled={!ordering && choice === null}
            onPress={() =>
              ordering && evaluation === false
                ? E(null)
                : evaluation !== null
                  ? next(evaluation)
                  : validate()
            }
          />
        )
      }
    >
      <Row>
        <Badge>
          Étape {index + 1}/{total}
        </Badge>
      </Row>
      <Progress value={index + 1} total={total} label="Progression de la leçon" />
      {story ? (
        <Card>
          <Art name={step.art} size={156} style={{ alignSelf: 'center' }} />
          <Txt kind="title">{step.title}</Txt>
          <Txt>{step.body}</Txt>
          <Notice>{step.example}</Notice>
          <Txt>{step.caption}</Txt>
        </Card>
      ) : (
        <Card>
          <Txt kind="title">{ordering ? 'Mets les étapes dans le bon ordre.' : step.title}</Txt>
          {ordering ? (
            order.map((id, i) => {
              const item = step.items.find((x) => x.id === id);
              return (
                <Row key={id}>
                  <Art name={item.art} size={40} />
                  <Button
                    style={{ flex: 1 }}
                    label={i + 1 + '. ' + item.text}
                    kind="secondary"
                    selected={selected === i}
                    disabled={evaluation !== null}
                    onPress={() => {
                      if (selected === null) S(i);
                      else {
                        O(move(order, selected, i));
                        S(null);
                      }
                    }}
                  />
                  <Button
                    label="↑"
                    accessibilityLabel={'Monter : ' + item.text}
                    kind="ghost"
                    disabled={i === 0 || evaluation !== null}
                    onPress={() => {
                      O(move(order, i, i - 1));
                      S(null);
                    }}
                  />
                  <Button
                    label="↓"
                    accessibilityLabel={'Descendre : ' + item.text}
                    kind="ghost"
                    disabled={i === order.length - 1 || evaluation !== null}
                    onPress={() => {
                      O(move(order, i, i + 1));
                      S(null);
                    }}
                  />
                </Row>
              );
            })
          ) : (
            <>
              <View>
                {step.code.map((line, i) => (
                  <Txt key={i} kind="code">
                    {line}
                  </Txt>
                ))}
              </View>
              {step.options.map((option, i) => (
                <Button
                  key={option}
                  label={option}
                  kind="secondary"
                  selected={choice === i || (evaluation !== null && step.answer === i)}
                  disabled={evaluation !== null}
                  onPress={() => C(i)}
                />
              ))}
            </>
          )}
          {evaluation !== null && (
            <Notice tone={evaluation ? 'good' : 'bad'}>
              {evaluation ? 'Bonne réponse ! ' : 'Pas encore. '}
              {explanation}
            </Notice>
          )}
        </Card>
      )}
    </Screen>
  );
}
export function Lesson({ id, player, updateCourse, back, finish, feedback }) {
  const lesson = lessonById[id];
  const [index, setIndex] = useState(0),
    [answers, setAnswers] = useState({}),
    [result, setResult] = useState(null);
  if (!lesson)
    return (
      <Screen name="unknown-lesson" onBack={back}>
        <Notice>Leçon introuvable.</Notice>
      </Screen>
    );
  function next(good) {
    const a =
      good === null || Object.hasOwn(answers, index) ? answers : { ...answers, [index]: good };
    setAnswers(a);
    if (index + 1 < lesson.steps.length) {
      setIndex(index + 1);
      return;
    }
    const correct = Object.values(a).filter(Boolean).length;
    const total = lesson.steps.filter((s) => s.type !== 'story').length;
    const r = complete(player.course, lesson, correct, total);
    updateCourse((old) => complete(old, lesson, correct, total).state);
    setResult({ correct, total, earned: r.earned, repeat: r.repeat });
    feedback('finish');
  }
  if (result)
    return (
      <Screen name="lesson-result" onBack={back}>
        <Card>
          <Art name="bravo" size={168} style={{ alignSelf: 'center' }} />
          <Txt kind="title">Leçon terminée !</Txt>
          <Txt>
            {result.correct}/{result.total} bonnes réponses.
          </Txt>
          <Badge>{result.repeat ? 'Déjà comptée dans tes XP' : '+' + result.earned + ' XP'}</Badge>
          <Button label="Retour au parcours" onPress={finish} />
        </Card>
      </Screen>
    );
  return (
    <LessonStep
      key={index}
      step={lesson.steps[index]}
      total={lesson.steps.length}
      index={index}
      next={next}
      record={(good) => setAnswers((a) => (Object.hasOwn(a, index) ? a : { ...a, [index]: good }))}
      back={() => (index ? setIndex(index - 1) : back())}
      feedback={feedback}
    />
  );
}
