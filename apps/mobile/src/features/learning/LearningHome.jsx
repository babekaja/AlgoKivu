import React from 'react';
import { View } from 'react-native';
import { lessons } from '@algokivu/game/lessons';
import { learningStreak, pointsFor } from '@algokivu/game/player-progress';
import { Avatar } from '../player/AvatarPicker';
import { Art, Badge, Button, Card, Grid, Progress, Row, Screen, Txt } from '../../ui/Primitives';

export function LearningHome({ player, nav, footer }) {
  const count = Object.keys(player.course.completed).length;
  const next = lessons.find((l) => !player.course.completed[l.id]) || lessons[0];
  const series = learningStreak(player);
  return (
    <Screen name="home" footer={footer}>
      <Row>
        <Avatar id={player.avatar} />
        <View style={{ flex: 1 }}>
          <Txt kind="meta">Salut,</Txt>
          <Txt kind="heading">{player.name}</Txt>
        </View>
        <Badge>{pointsFor(player)} XP</Badge>
      </Row>
      <Txt kind="title">Ton parcours</Txt>
      <Grid>
        <Card>
          <Art name="algorithm" size={90} />
          <Txt kind="heading">{next.title}</Txt>
          <Txt>{next.subtitle}</Txt>
          <Progress value={count} total={lessons.length} label="Leçons validées" />
          <Txt kind="meta">
            {count}/{lessons.length} leçons · {series} {series === 1 ? 'jour' : 'jours'} de série
          </Txt>
          <Button
            label={count === lessons.length ? 'Rejouer' : 'Continuer'}
            onPress={() => nav.open('lesson', next.id)}
          />
        </Card>
        <Card>
          <Art name="codeKeyboard" size={76} />
          <Txt kind="heading">Atelier de code</Txt>
          <Txt>Écris et exécute tes programmes.</Txt>
          <Button label="Ouvrir l’atelier" onPress={() => nav.open('workshop')} />
          <Button
            kind="secondary"
            label="Cahier des novices"
            onPress={() => nav.open('workbook')}
          />
        </Card>
      </Grid>
      <Txt kind="heading">Toutes les leçons</Txt>
      <Grid>
        {lessons.map((l, i) => (
          <Card key={l.id}>
            <Row>
              <Art name={l.art} size={49} />
              <View style={{ flex: 1 }}>
                <Txt kind="meta">LEÇON {i + 1}</Txt>
                <Txt kind="heading">{l.title}</Txt>
              </View>
              {player.course.completed[l.id] && <Badge>Terminée</Badge>}
            </Row>
            <Txt>{l.subtitle}</Txt>
            <Button
              label={player.course.completed[l.id] ? 'Rejouer' : 'Commencer'}
              accessibilityLabel={
                l.title + ' : ' + (player.course.completed[l.id] ? 'Rejouer' : 'Commencer')
              }
              onPress={() => nav.open('lesson', l.id)}
              kind="secondary"
            />
          </Card>
        ))}
      </Grid>
    </Screen>
  );
}
