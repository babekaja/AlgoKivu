import React, { useState } from 'react';
import { CaretUp, CaretDown, DotsSixVertical } from '@phosphor-icons/react';
import { move } from '@algokivu/game/lessons';
import { Pic } from '../../ui/Core.jsx';

export function SortList({ step, items, setItems, locked = false }) {
  const [drag, setDrag] = useState(null),
    [selected, setSelected] = useState(null),
    [status, setStatus] = useState('');
  const change = (from, to) => {
    if (locked) return;
    const next = move(items, from, to);
    if (next !== items) {
      setItems(next);
      setStatus('Étape ' + (to + 1) + ' : ' + step.items.find((it) => it.id === items[from]).text);
    }
  };
  return (
    <>
      <ol className="sort-list" aria-label="Étapes à mettre dans l’ordre">
        {items.map((id, i) => {
          const item = step.items.find((x) => x.id === id);
          return (
            <li
              key={id}
              className={(drag === i ? 'dragging ' : '') + (selected === i ? 'picked' : '')}
              onDragOver={(e) => {
                if (!locked) e.preventDefault();
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (drag !== null) change(drag, i);
                setDrag(null);
              }}
              onDragEnd={() => setDrag(null)}
            >
              <span className="sort-number">{i + 1}</span>
              <button
                type="button"
                className="sort-tile"
                draggable={!locked}
                disabled={locked}
                onDragStart={(e) => {
                  setDrag(i);
                  e.dataTransfer.setData('text/plain', id);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onClick={() => {
                  if (selected === null) {
                    setSelected(i);
                    setStatus(item.text + ' sélectionné : choisis sa nouvelle place.');
                  } else {
                    change(selected, i);
                    setSelected(null);
                  }
                }}
                aria-pressed={selected === i}
              >
                <Pic name={item.art} />
                <strong>{item.text}</strong>
                <DotsSixVertical size={22} weight="bold" aria-hidden="true" />
              </button>
              {!locked && (
                <div className="sort-arrows">
                  <button
                    type="button"
                    disabled={i === 0}
                    aria-label={'Monter : ' + item.text}
                    onClick={() => change(i, i - 1)}
                  >
                    <CaretUp size={15} weight="bold" />
                  </button>
                  <button
                    type="button"
                    disabled={i === items.length - 1}
                    aria-label={'Descendre : ' + item.text}
                    onClick={() => change(i, i + 1)}
                  >
                    <CaretDown size={15} weight="bold" />
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <span role="status" className="sr-only">
        {status}
      </span>
    </>
  );
}
