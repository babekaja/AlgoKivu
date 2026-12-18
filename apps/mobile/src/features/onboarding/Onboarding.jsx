import React, { useState } from 'react';
import { TextInput } from 'react-native';
import { validName } from '@algokivu/game/player-progress';
import { AvatarPicker } from '../player/AvatarPicker';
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

const slides = [
  {
    art: 'welcome',
    title: 'Apprends à penser comme un programmeur.',
    body: 'Un petit problème à la fois. Découvre les étapes avant de tester ton idée.',
  },
  {
    art: 'studyDesk',
    title: 'Le code prend vie.',
    body: 'Complète les cases du pseudo-code, lance ton programme et regarde le résultat.',
  },
  {
    art: 'robotPaperPlane',
    title: 'Chaque essai compte.',
    body: 'Prends un indice si tu bloques, gagne des XP et avance à ton rythme.',
  },
];
export function Onboarding({ existing, create, finish, cancel }) {
  const [stage, setStage] = useState(existing ? 3 : 0);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [error, setError] = useState('');
  const slide = slides[stage];
  const back = () => {
    setError('');
    if (existing && stage === 3) cancel();
    else setStage((n) => Math.max(0, n - 1));
  };
  function next() {
    if (stage === 3 && !validName(name)) {
      setError('Écris un prénom de deux caractères au moins.');
      return;
    }
    if (stage < 4) {
      setError('');
      setStage(stage + 1);
      return;
    }
    if (!avatar) {
      setError('Choisis un personnage pour continuer.');
      return;
    }
    if (create(name, avatar)) finish();
    else setError('Le profil n’a pas été créé. Vérifie le prénom ou le nombre de profils.');
  }
  return (
    <Screen key={stage} name={'onboarding-' + stage} keyboard={stage === 3}>
      <Row>
        <Art name="logo" size={39} />
        <Txt kind="heading">AlgoKivu</Txt>
        <Badge>Étape {stage + 1}/5</Badge>
      </Row>
      <Progress value={stage + 1} total={5} label="Démarrage" />
      <Card>
        {slide ? (
          <>
            <Art name={slide.art} size={172} style={{ alignSelf: 'center' }} />
            <Txt kind="title">{slide.title}</Txt>
            <Txt>{slide.body}</Txt>
          </>
        ) : stage === 3 ? (
          <>
            <Txt kind="title">Comment t’appelles-tu ?</Txt>
            <Txt>Ton prénom apparaît dans le classement de cet appareil.</Txt>
            <Txt kind="meta">Ton prénom</Txt>
            <TextInput
              accessibilityLabel="Ton prénom"
              value={name}
              onChangeText={(value) => {
                setName(value);
                setError('');
              }}
              style={fieldStyle}
              placeholderTextColor="#695447"
              placeholder="Ex. Amina"
              autoComplete="given-name"
              maxLength={24}
              returnKeyType="next"
              onSubmitEditing={next}
            />
          </>
        ) : (
          <>
            <Txt kind="title">Choisis ton personnage</Txt>
            <AvatarPicker
              value={avatar}
              onChange={(a) => {
                setAvatar(a);
                setError('');
              }}
            />
          </>
        )}
        {error && <Notice tone="bad">{error}</Notice>}
        <Button label={stage === 4 ? 'Entrer dans le jeu' : 'Suivant'} onPress={next} />
        {stage > 0 && (stage > 3 || !existing || stage === 3) && (
          <Button
            label={existing && stage === 3 ? 'Annuler' : 'Retour'}
            kind="secondary"
            onPress={back}
          />
        )}
      </Card>
    </Screen>
  );
}
