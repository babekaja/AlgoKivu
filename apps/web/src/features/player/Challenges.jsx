import React from 'react';
import { Title, Primary } from '../../ui/Core.jsx';
import { Tabs } from '../../navigation/Tabs.jsx';
import { go } from '../../navigation/routes.js';
import { RankingContent } from './PlayerViews.jsx';

export function Challenges({ player, players, onAdd }) {
  return (
    <main className="ranking paper has-dock" id="content" tabIndex={-1}>
      <Title icon="rankingMedal">Classement</Title>
      <RankingContent players={players} current={player} onAdd={onAdd} />
      <div className="challenge-action">
        <Primary onClick={() => go('atelier', 'panier')}>Jouer la mission de code</Primary>
      </div>
      <Tabs current="defis" />
    </main>
  );
}
