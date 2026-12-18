import React, { useState } from 'react';
import { Button, Card, Notice, Txt } from '../../ui/Primitives';

const display = (value) =>
  value === undefined
    ? 'Aucun résultat'
    : Array.isArray(value)
      ? value.map((item) => JSON.stringify(item)).join(' · ') || 'Aucune'
      : JSON.stringify(value);
function ResultCase({ value, index }) {
  const [trace, setTrace] = useState(false);
  return (
    <Card>
      <Txt kind="heading">
        Cas {index + 1} : {value.ok ? 'réussi' : 'à revoir'}
      </Txt>
      <Txt>Entrée : {display(value.input)}</Txt>
      <Txt>Attendu : {display(value.output)}</Txt>
      <Txt>Obtenu : {display(value.out)}</Txt>
      {value.error && <Notice tone="bad">{value.error}</Notice>}
      {value.trace?.length > 0 && (
        <>
          <Button
            label={trace ? 'Masquer la trace' : 'Voir la trace des variables'}
            onPress={() => setTrace(!trace)}
            kind="secondary"
          />
          {trace &&
            value.trace.map((step, i) => (
              <Txt kind="code" key={i}>
                Ligne {step.line} :{' '}
                {Object.entries(step.vars)
                  .map(([k, v]) => k + ' = ' + display(v))
                  .join(' · ') || 'Aucune variable'}
              </Txt>
            ))}
        </>
      )}
    </Card>
  );
}
export function ResultCards({ results }) {
  return (
    results?.map((value, index) => <ResultCase key={index} value={value} index={index} />) ?? null
  );
}
