import React, { useState } from 'react';
import { Alert, Switch, TextInput } from 'react-native';
import {
  MAX_PLAYERS,
  cleanName,
  learningStreak,
  pointsFor,
  validName,
} from '@algokivu/game/player-progress';
import { Avatar, AvatarPicker } from './AvatarPicker';
import { Badge, Button, Card, fieldStyle, Notice, Row, Screen, Txt } from '../../ui/Primitives';
import { palette as c } from '../../ui/theme';

export function Profile({ game, nav, footer }) {
  const { player, players, patch, updateCourse, reset, activate } = game;
  const [name, setName] = useState(player.name),
    [message, setMessage] = useState(null),
    [editingAvatar, editAvatar] = useState(false);
  function rename() {
    const cleaned = cleanName(name);
    if (!validName(cleaned)) {
      setMessage({ bad: true, text: 'Le prénom doit compter au moins deux caractères.' });
      return;
    }
    setName(cleaned);
    patch((p) => ({ ...p, name: cleaned, course: { ...p.course, name: cleaned } }));
    setMessage({ text: 'Prénom enregistré.' });
  }
  function confirmReset() {
    Alert.alert(
      'Réinitialiser la progression ?',
      'Les leçons, brouillons et XP de ce profil seront effacés. Les autres profils ne changent pas.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Réinitialiser',
          style: 'destructive',
          onPress: () => {
            reset();
            setMessage({ text: 'Progression réinitialisée.' });
          },
        },
      ],
    );
  }
  return (
    <Screen name="profile" keyboard footer={footer}>
      <Card>
        <Row>
          <Avatar id={player.avatar} size={72} />
          <Txt kind="title" style={{ flex: 1 }}>
            Mon profil
          </Txt>
        </Row>
        <Row>
          <Badge>{pointsFor(player)} XP</Badge>
          <Badge>{learningStreak(player)} jours de série</Badge>
        </Row>
      </Card>
      {game.fault && <Notice tone="bad">{game.fault}</Notice>}
      <Card>
        <Txt kind="heading">Mes réglages</Txt>
        <Txt kind="meta">Ton prénom</Txt>
        <TextInput
          accessibilityLabel="Ton prénom"
          style={fieldStyle}
          value={name}
          onChangeText={(s) => {
            setName(s);
            setMessage(null);
          }}
          maxLength={24}
          autoComplete="given-name"
          returnKeyType="done"
          onSubmitEditing={rename}
        />
        <Button label="Enregistrer" onPress={rename} />
        {message && <Notice tone={message.bad ? 'bad' : 'good'}>{message.text}</Notice>}
        <Button
          label={editingAvatar ? 'Fermer les personnages' : 'Changer de personnage'}
          kind="secondary"
          onPress={() => editAvatar(!editingAvatar)}
        />
        {editingAvatar && (
          <AvatarPicker
            value={player.avatar}
            onChange={(avatar) => patch((p) => ({ ...p, avatar }))}
          />
        )}
        <Row>
          <Txt style={{ flex: 1 }}>Réduire les animations</Txt>
          <Switch
            accessibilityLabel="Réduire les animations"
            trackColor={{ true: c.green }}
            value={player.course.preferences.reduceMotion}
            onValueChange={(reduceMotion) =>
              updateCourse((course) => ({
                ...course,
                preferences: { ...course.preferences, reduceMotion },
              }))
            }
          />
        </Row>
      </Card>
      <Card>
        <Txt kind="heading">Profils sur cet appareil</Txt>
        {players.map((p) => (
          <Row key={p.id}>
            <Avatar size={44} id={p.avatar} />
            <Button
              style={{ flex: 1 }}
              label={p.name}
              kind="secondary"
              disabled={p.id === player.id}
              selected={p.id === player.id}
              onPress={() => activate(p.id)}
            />
          </Row>
        ))}
        <Button
          label="Créer un autre profil"
          kind="secondary"
          disabled={players.length >= MAX_PLAYERS}
          onPress={() => nav.open('new-profile')}
        />
        <Button label="Réinitialiser ma progression" kind="danger" onPress={confirmReset} />
      </Card>
    </Screen>
  );
}
