import React from 'react';
import { noviceDrills, practicalModules } from '@algokivu/game/novices-drills';
import { revisionChapters, reviewKey, totalReviews } from '@algokivu/game/novices-review';
import { Art, Badge, Button, Card, Grid, Progress, Row, Screen, Txt } from '../../ui/Primitives';
import { ModuleCards } from '../workshop/Workshop';

export function Workbook({ player, nav }) {
  const completed = Object.keys(player.atelier.review).length;
  const practical = noviceDrills.filter((d) => player.atelier.done[d.id]).length;
  return (
    <Screen name="workbook" onBack={nav.back}>
      <Card>
        <Row>
          <Art name="novBook" size={76} />
          <Txt kind="title" style={{ flex: 1 }}>
            Cahier des novices
          </Txt>
        </Row>
        <Txt>Révise les mots utiles puis applique-les dans des programmes.</Txt>
        <Progress value={completed} total={totalReviews} label="Phrases validées" />
        <Row>
          <Badge>
            {completed}/{totalReviews} phrases
          </Badge>
          <Badge>
            {practical}/{noviceDrills.length} programmes
          </Badge>
        </Row>
      </Card>
      <Txt kind="heading">Phrases à compléter</Txt>
      <Grid>
        {revisionChapters.map((chapter) => {
          const count = chapter.items.filter(
            (_, i) => player.atelier.review[reviewKey(chapter, i)],
          ).length;
          return (
            <Card key={chapter.id}>
              <Row>
                <Art name={chapter.art} size={45} />
                <Txt kind="heading" style={{ flex: 1 }}>
                  {chapter.title}
                </Txt>
              </Row>
              <Progress value={count} total={chapter.items.length} label={chapter.title} />
              <Txt kind="meta">
                {count}/{chapter.items.length} validées
              </Txt>
              <Button
                label="Réviser"
                accessibilityLabel={'Réviser : ' + chapter.title}
                onPress={() => nav.open('review', chapter.id)}
                kind="secondary"
              />
            </Card>
          );
        })}
      </Grid>
      <Txt kind="heading">Programmes à compléter</Txt>
      <ModuleCards catalogue={practicalModules} player={player} open={nav.open} />
    </Screen>
  );
}
