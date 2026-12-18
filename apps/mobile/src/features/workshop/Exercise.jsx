import React, { useEffect, useRef, useState } from 'react';
import { Keyboard } from 'react-native';
import { allDrills } from '@algokivu/game/atelier-catalogue';
import { check, holes } from '@algokivu/game/atelier-engine';
import { noviceCore, noviceDrills } from '@algokivu/game/novices-drills';
import { awardExercise } from '@algokivu/game/player-progress';
import { promptFor } from '@algokivu/game/friendly-prompts';
import explanations from '@algokivu/game/feedback-explanations.json';
import { Art, Badge, Button, Card, Notice, Row, Screen, Txt } from '../../ui/Primitives';
import { exerciseFor } from './Workshop';
import { CompletionEditor } from './CompletionEditor';
import { ResultCards } from './ResultCards';

export function Exercise({ id, player, updateAtelier, nav, feedback }) {
  const found = exerciseFor(id);
  if (!found)
    return (
      <Screen name="unknown-exercise" onBack={nav.back}>
        <Notice>Exercice introuvable.</Notice>
      </Screen>
    );
  return (
    <ExerciseScreen
      key={id}
      {...found}
      player={player}
      updateAtelier={updateAtelier}
      nav={nav}
      feedback={feedback}
    />
  );
}
function ExerciseScreen({ module, drill, player, updateAtelier, nav, feedback }) {
  const { atelier } = player;
  const [answers, setAnswers] = useState(
    () => atelier.drafts[drill.id] || drill.solution.map(() => ''),
  );
  const [results, setResults] = useState(null),
    [problem, setProblem] = useState(''),
    [invalid, setInvalid] = useState(null);
  const [hint, setHint] = useState(false),
    [revealed, setRevealed] = useState(Boolean(atelier.revealed[drill.id]));
  const [confirm, setConfirm] = useState(false),
    [readHelp, setReadHelp] = useState(false),
    [earned, setEarned] = useState(0);
  const inputs = useRef([]);
  const prompt = promptFor(drill.id);
  const sequence = module.novices
    ? noviceCore.includes(drill)
      ? noviceCore
      : noviceDrills.filter((x) => !noviceCore.includes(x))
    : allDrills;
  const position = sequence.indexOf(drill),
    next = sequence[position + 1];
  useEffect(() => {
    updateAtelier((old) => (old.last === drill.id ? old : { ...old, last: drill.id }));
  }, [drill.id, updateAtelier]);
  function save(draft) {
    setAnswers(draft);
    setResults(null);
    setProblem('');
    setInvalid(null);
    setReadHelp(false);
    updateAtelier((old) => ({ ...old, drafts: { ...old.drafts, [drill.id]: draft } }));
  }
  function run() {
    setReadHelp(false);
    setEarned(0);
    const missing = holes(drill.code).find((i) => !answers[i]?.trim());
    if (missing !== undefined) {
      setProblem('Complète toutes les cases avant de lancer le programme.');
      setInvalid(missing);
      inputs.current[missing]?.focus();
      return;
    }
    Keyboard.dismiss();
    try {
      const r = check(drill, answers),
        good = r.every((t) => t.ok);
      setProblem('');
      setInvalid(null);
      setResults(r);
      if (good) {
        const award = awardExercise(atelier, drill.id);
        setEarned(award.earned);
        updateAtelier((old) => awardExercise(old, drill.id).atelier);
      }
      feedback(good ? (drill.finish ? 'finish' : 'correct') : 'retry');
    } catch (e) {
      setResults(null);
      setProblem(e.message);
      feedback('retry');
    }
  }
  function reveal() {
    save([...drill.solution]);
    setConfirm(false);
    setRevealed(true);
    updateAtelier((old) => ({ ...old, revealed: { ...old.revealed, [drill.id]: true } }));
  }
  const success = results?.every((r) => r.ok);
  return (
    <Screen name={'exercise-' + drill.id} onBack={nav.back} keyboard>
      <Row>
        <Badge>
          Défi {position + 1}/{sequence.length}
        </Badge>
        {atelier.done[drill.id] && <Badge>Réussi</Badge>}
      </Row>
      <Card>
        <Row>
          <Txt kind="title" style={{ flex: 1 }}>
            {drill.title}
          </Txt>
          <Art name={prompt?.art || module.art} size={77} />
        </Row>
        <Txt>{prompt?.context || drill.task}</Txt>
        {prompt?.steps?.map((s, i) => (
          <Txt key={i}>
            {i + 1}. {s}
          </Txt>
        ))}
        <Txt kind="meta">Leçon rapide</Txt>
        <Txt>{module.lesson}</Txt>
        <Notice>{module.sample}</Notice>
      </Card>
      <CompletionEditor
        code={drill.code}
        answers={answers}
        onChange={(i, value) => save(answers.map((a, n) => (i === n ? value : a)))}
        inputs={inputs}
        invalid={invalid}
      />
      {problem && <Notice tone="bad">{problem}</Notice>}
      <Button label="Exécuter et vérifier" onPress={run} />
      <Row>
        <Button
          label={hint ? 'Masquer l’indice' : 'Indice'}
          kind="secondary"
          onPress={() => setHint(!hint)}
        />
        <Button
          label="Effacer mes réponses"
          kind="ghost"
          onPress={() => save(drill.solution.map(() => ''))}
        />
      </Row>
      {hint && <Notice>{drill.hint}</Notice>}
      {results && (
        <>
          <Notice tone={success ? 'good' : 'bad'}>
            {success
              ? 'Tous les cas passent !' + (earned ? ' +' + earned + ' XP.' : '')
              : 'Pas encore. Compare le résultat attendu à celui de ton programme.'}
          </Notice>
          <ResultCards results={results} />
          {!success && explanations[drill.id] && (
            <>
              <Button
                label={readHelp ? 'Masquer l’explication' : 'Lire l’explication'}
                kind="secondary"
                onPress={() => setReadHelp(!readHelp)}
              />
              {readHelp && <Notice>{explanations[drill.id]}</Notice>}
            </>
          )}
        </>
      )}
      {success ? (
        <Card>
          <Txt kind="heading">Défi réussi !</Txt>
          <Txt>{drill.why}</Txt>
          <Button
            label={next ? 'Défi suivant' : 'Revenir aux missions'}
            onPress={() => (next ? nav.replace('exercise', next.id) : nav.back())}
          />
        </Card>
      ) : revealed ? (
        <Notice>{drill.why}</Notice>
      ) : confirm ? (
        <Card>
          <Txt>
            Afficher la solution annule le gain d’XP de ce défi si tu ne l’as pas déjà réussi.
          </Txt>
          <Button label="Insérer la solution" onPress={reveal} />
          <Button label="Annuler" kind="secondary" onPress={() => setConfirm(false)} />
        </Card>
      ) : (
        <Button label="Voir la correction" kind="ghost" onPress={() => setConfirm(true)} />
      )}
    </Screen>
  );
}
