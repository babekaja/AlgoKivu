import React, { useState } from 'react';
import { Keyboard, TextInput } from 'react-native';
import { revisionChapters, reviewKey, matchesTerm } from '@algokivu/game/novices-review';
import { awardReview } from '@algokivu/game/player-progress';
import {
  Art,
  Badge,
  Button,
  Card,
  fieldStyle,
  Notice,
  Progress,
  Row,
  Screen,
  Txt,
} from '../../ui/Primitives';
import { palette as c } from '../../ui/theme';

export function Review({ id, player, updateAtelier, feedback, nav }) {
  const chapter = revisionChapters.find((ch) => ch.id === id);
  if (!chapter)
    return (
      <Screen name="unknown-review" onBack={nav.back}>
        <Notice>Chapitre introuvable.</Notice>
      </Screen>
    );
  return (
    <ReviewChapter
      key={id}
      chapter={chapter}
      player={player}
      updateAtelier={updateAtelier}
      feedback={feedback}
      nav={nav}
    />
  );
}
function ReviewChapter({ chapter, player, updateAtelier, feedback, nav }) {
  const first = chapter.items.findIndex((_, i) => !player.atelier.review[reviewKey(chapter, i)]);
  const [index, setIndex] = useState(Math.max(0, first)),
    [value, setValue] = useState(''),
    [state, setState] = useState('');
  const [hint, setHint] = useState(false),
    [solution, setSolution] = useState(false),
    [end, setEnd] = useState(false),
    [earned, setEarned] = useState(0);
  const question = chapter.items[index],
    key = reviewKey(chapter, index);
  const count = chapter.items.filter((_, i) => player.atelier.review[reviewKey(chapter, i)]).length;
  function go(i) {
    setIndex(i);
    setState('');
    setHint(false);
    setSolution(false);
    setValue('');
    setEarned(0);
  }
  function verify() {
    if (state === 'right') {
      if (index + 1 < chapter.items.length) go(index + 1);
      else {
        setEnd(true);
        feedback('finish');
      }
      return;
    }
    if (!value.trim()) {
      setState('empty');
      return;
    }
    const ok = matchesTerm(question, value);
    setState(ok ? 'right' : 'wrong');
    feedback(ok ? 'correct' : 'retry');
    if (ok) {
      setEarned(awardReview(player.atelier, key).earned);
      updateAtelier((old) => awardReview(old, key).atelier);
      Keyboard.dismiss();
    }
  }
  function chooseExample() {
    if (!solution)
      updateAtelier((old) => ({ ...old, reviewRevealed: { ...old.reviewRevealed, [key]: true } }));
    setSolution(!solution);
  }
  return (
    <Screen name={'review-' + chapter.id} onBack={nav.back} keyboard={!end}>
      <Card>
        <Row>
          <Art name={end ? 'novFlag' : chapter.art} size={75} />
          <Txt kind="title" style={{ flex: 1 }}>
            {chapter.title}
          </Txt>
        </Row>
        <Progress value={count} total={chapter.items.length} label="Phrases validées" />
        <Badge>
          {count}/{chapter.items.length} validées
        </Badge>
      </Card>
      {end ? (
        <Card>
          <Txt kind="heading">
            {count === chapter.items.length ? 'Chapitre validé !' : 'Fin du chapitre'}
          </Txt>
          <Button label="Retour au cahier" onPress={nav.back} />
        </Card>
      ) : (
        <>
          <Row>
            {chapter.items.map((_, i) => (
              <Button
                key={i}
                label={String(i + 1)}
                accessibilityLabel={'Question ' + (i + 1)}
                kind="ghost"
                selected={i === index}
                onPress={() => go(i)}
              />
            ))}
          </Row>
          <Card>
            <Txt kind="meta">
              QUESTION {index + 1}/{chapter.items.length}
            </Txt>
            <Txt kind="heading">Quel mot manque ?</Txt>
            <Txt>{question.before.trim()}</Txt>
            <TextInput
              accessibilityLabel="Mot manquant"
              placeholder="À compléter"
              placeholderTextColor={c.muted}
              value={value}
              maxLength={90}
              autoCorrect={false}
              spellCheck={false}
              autoCapitalize="none"
              editable={state !== 'right'}
              onChangeText={(text) => {
                setValue(text);
                setState('');
                setSolution(false);
              }}
              onSubmitEditing={verify}
              style={fieldStyle}
            />
            <Txt>{question.after.trim()}</Txt>
            <Button
              label={
                state === 'right'
                  ? index + 1 === chapter.items.length
                    ? 'Voir le bilan'
                    : 'Question suivante'
                  : 'Vérifier'
              }
              onPress={verify}
            />
            {state === 'right' ? (
              <Notice tone="good">
                Bonne réponse ! {earned ? '+' + earned + ' XP. ' : ''}
                {question.help}
              </Notice>
            ) : (
              <>
                {state === 'wrong' && (
                  <Notice tone="bad">Pas encore. Essaie un autre mot ou ouvre l’indice.</Notice>
                )}
                {state === 'empty' && <Notice tone="bad">Écris un mot avant de vérifier.</Notice>}
                <Button
                  label={hint ? 'Masquer l’indice' : 'Indice'}
                  kind="secondary"
                  onPress={() => setHint(!hint)}
                />
                {hint && (
                  <>
                    <Notice>{question.help}</Notice>
                    <Button
                      label={solution ? 'Masquer l’exemple' : 'Voir un exemple de réponse'}
                      kind="ghost"
                      onPress={chooseExample}
                    />
                    {solution && <Notice>{question.terms[0]}</Notice>}
                  </>
                )}
              </>
            )}
          </Card>
        </>
      )}
    </Screen>
  );
}
