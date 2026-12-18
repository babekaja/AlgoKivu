import React from 'react';
import { allDrills, modules } from '@algokivu/game/atelier-catalogue';
import { practicalModules } from '@algokivu/game/novices-drills';
import { Art, Badge, Button, Card, Grid, Progress, Row, Screen, Txt } from '../../ui/Primitives';

export function ModuleCards({ catalogue, player, open }) {
  return (
    <Grid>
      {catalogue.map((module) => (
        <Card key={module.id}>
          <Row>
            <Art name={module.art} size={56} />
            <Txt kind="heading" style={{ flex: 1 }}>
              {module.title}
            </Txt>
          </Row>
          <Txt>{module.lesson}</Txt>
          {module.drills.map((d) => (
            <Button
              key={d.id}
              kind="secondary"
              label={(player.atelier.done[d.id] ? '✓  ' : '') + d.title}
              onPress={() => open('exercise', d.id)}
            />
          ))}
        </Card>
      ))}
    </Grid>
  );
}
export function Workshop({ player, nav }) {
  const count = allDrills.filter((d) => player.atelier.done[d.id]).length;
  const resume = allDrills.find((d) => d.id === player.atelier.last);
  return (
    <Screen name="workshop" onBack={nav.back}>
      <Card>
        <Row>
          <Art name="codePlan" size={80} />
          <Txt kind="title" style={{ flex: 1 }}>
            Atelier de code
          </Txt>
        </Row>
        <Txt>Complète les cases, lance le programme et compare les résultats.</Txt>
        <Progress value={count} total={allDrills.length} label="Défis complétés" />
        <Badge>
          {count}/{allDrills.length} défis
        </Badge>
        {resume && (
          <Button
            label="Reprendre mon dernier défi"
            onPress={() => nav.open('exercise', resume.id)}
          />
        )}
        <Button label="Cahier des novices" kind="secondary" onPress={() => nav.open('workbook')} />
      </Card>
      <ModuleCards catalogue={modules} player={player} open={nav.open} />
    </Screen>
  );
}
const indexed = new Map(
  [...modules, ...practicalModules].flatMap((module) =>
    module.drills.map((drill, index) => [drill.id, { module, drill, index }]),
  ),
);
export const exerciseFor = (id) => indexed.get(id);
