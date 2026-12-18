import React, { useState } from 'react';
import { View } from 'react-native';
import { pointsFor, rankPlayers } from '@algokivu/game/player-progress';
import { Avatar } from './AvatarPicker';
import { Art, Badge, Button, Card, Notice, Row, Screen, Txt } from '../../ui/Primitives';

const periods = [
  ['week', 'Semaine'],
  ['month', 'Mois'],
  ['all', 'Total'],
];
export function Ranking({ player, players, footer }) {
  const [period, setPeriod] = useState('week');
  const results = rankPlayers(players, period);
  const own = results.find((p) => p.id === player.id);
  return (
    <Screen name="ranking" footer={footer}>
      <Card>
        <Row>
          <Art name="podium" size={76} />
          <Txt kind="title">Classement</Txt>
        </Row>
        <Txt>Les profils de cet appareil uniquement.</Txt>
        <Row>
          {periods.map(([id, title]) => (
            <Button
              key={id}
              kind="secondary"
              label={title}
              selected={period === id}
              onPress={() => setPeriod(id)}
            />
          ))}
        </Row>
        <Badge>
          {own ? 'Ton rang : ' + own.rank : 'Aucun rang'} · {pointsFor(player, period)} XP
        </Badge>
      </Card>
      {!results.length && <Notice>Termine une activité pour apparaître dans le classement.</Notice>}
      {results.map((p) => (
        <Card key={p.id}>
          <Row>
            <Badge>#{p.rank}</Badge>
            <Avatar id={p.avatar} size={45} />
            <View style={{ flex: 1 }}>
              <Txt kind="heading">{p.name}</Txt>
              {p.id === player.id && <Txt kind="meta">Toi</Txt>}
            </View>
            <Badge>{p.xp} XP</Badge>
          </Row>
        </Card>
      ))}
    </Screen>
  );
}
