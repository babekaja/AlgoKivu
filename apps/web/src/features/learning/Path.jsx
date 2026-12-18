import React from 'react';
import { ArrowRight, Check } from '@phosphor-icons/react';
import { lessons, lessonById } from '@algokivu/game/lessons';
import { pointsFor } from '@algokivu/game/player-progress';
import { Badge, Pic, Segments, Title } from '../../ui/Core.jsx';
import { Tabs } from '../../navigation/Tabs.jsx';
import { go } from '../../navigation/routes.js';
import { Avatar, XpGuide } from '../player/PlayerViews.jsx';

export function Path({ state, player }) {
  const count = Object.keys(state.completed).length;
  const first = lessons.find((l) => !state.completed[l.id]) || lessons[0];
  return (
    <main className="path paper has-dock" id="content" tabIndex={-1}>
      <div className="greeting">
        <div className="greet-user">
          <Avatar id={player.avatar} />
          <strong>
            Salut,
            <br />
            {player.name} !
          </strong>
        </div>
        <Badge value={pointsFor(player)} />
      </div>
      <Title>Ton parcours</Title>
      <a className="at-entry" href="#/atelier">
        <Pic name="codeKeyboard" />
        <span>
          <strong>Atelier de code</strong>
          <small>29 défis à compléter, du premier calcul au tri.</small>
        </span>
        <ArrowRight size={23} weight="bold" />
      </a>
      <a className="at-entry nov-entry" href="#/novices">
        <Pic name="novBook" />
        <span>
          <strong>Cahier des novices</strong>
          <small>Révise les notions et écris tes premiers programmes.</small>
        </span>
        <ArrowRight size={23} weight="bold" />
      </a>
      <div className="path-progress">
        <Segments now={count} total={lessons.length} green />
        <b>
          {count} sur {lessons.length} leçons
        </b>
      </div>
      <div className="path-main">
        <section className="hero-card" aria-labelledby="hero-title">
          <span className="halo" aria-hidden="true" />
          <div>
            <h2 id="hero-title">{first.title}</h2>
            <p>{first.subtitle}</p>
          </div>
          <Pic name="robotTrail" className="hero-robot" />
          <button className="hero-button" onClick={() => go('lecon', first.id)} type="button">
            {count === lessons.length ? 'Réviser' : 'Continuer'}{' '}
            <ArrowRight size={23} weight="bold" aria-hidden="true" />
          </button>
        </section>
        <div className="concepts">
          {['variables', 'conditions'].map((id, i) => {
            const l = lessonById[id];
            return (
              <button
                type="button"
                onClick={() => go('lecon', id)}
                className={'concept ' + (i ? 'lime' : 'yellow')}
                key={id}
              >
                <strong>{l.title}</strong>
                <Pic name={l.art} />
                {state.completed[id] && (
                  <span className="complete-check" aria-label="Terminée">
                    <Check weight="bold" size={16} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <section className="lesson-list" aria-label="Toutes les leçons">
        <h2>Toutes les leçons</h2>
        {lessons.map((l, i) => (
          <button
            className="lesson-link"
            type="button"
            key={l.id}
            onClick={() => go('lecon', l.id)}
          >
            <Pic name={l.art} />
            <span>
              <b>
                {i + 1}. {l.title}
              </b>
              <small>{l.subtitle}</small>
            </span>
            {state.completed[l.id] ? (
              <Check weight="bold" size={22} />
            ) : (
              <ArrowRight weight="bold" size={21} />
            )}
          </button>
        ))}
      </section>
      <XpGuide compact />
      <Tabs current="parcours" />
    </main>
  );
}
