import React, { useState } from 'react';
import { BookOpen, Fire, Trophy, Gear } from '@phosphor-icons/react';
import { lessons } from '@algokivu/game/lessons';
import {
  cleanName,
  learningStreak,
  MAX_PLAYERS,
  pointsFor,
  validName,
} from '@algokivu/game/player-progress';
import { Badge, Title } from '../../ui/Core.jsx';
import { Tabs } from '../../navigation/Tabs.jsx';
import { Avatar, AvatarPicker, XpGuide } from './PlayerViews.jsx';

export function Profile({ player, players, patch, activate, onAdd, reset }) {
  const state = player.course;
  const [name, N] = useState(player.name),
    [avatar, A] = useState(player.avatar),
    [message, M] = useState(''),
    [confirm, C] = useState(false);
  const count = Object.keys(state.completed).length;
  function save(e) {
    e.preventDefault();
    if (!validName(name)) {
      M('Écris un prénom d’au moins deux caractères.');
      return;
    }
    const value = cleanName(name);
    patch((p) => ({ ...p, name: value, avatar, course: { ...p.course, name: value } }));
    M('Profil enregistré.');
  }
  return (
    <main className="profile paper has-dock" id="content" tabIndex={-1}>
      <Title>Mon profil</Title>
      <div className="profile-hero">
        <Avatar id={player.avatar} alt="Ton personnage" />
        <h2>{player.name}</h2>
        <Badge value={pointsFor(player)} />
      </div>
      <div className="profile-stats">
        <div>
          <BookOpen size={24} />
          <b>
            {count}/{lessons.length}
          </b>
          <span>Leçons</span>
        </div>
        <div>
          <Fire size={24} />
          <b>{learningStreak(player)}</b>
          <span>Jours de suite</span>
        </div>
        <div>
          <Trophy size={24} />
          <b>{pointsFor(player)}</b>
          <span>XP</span>
        </div>
      </div>
      <form className="settings player-settings" onSubmit={save} noValidate>
        <h2>
          <Gear size={21} /> Préférences
        </h2>
        <label htmlFor="name">Ton prénom</label>
        <div className="form-line">
          <input
            id="name"
            maxLength={24}
            value={name}
            onChange={(e) => {
              N(e.target.value);
              M('');
            }}
            required
          />
          <button type="submit">Enregistrer</button>
        </div>
        <p className="saved" role="status">
          {message}
        </p>
        <details className="profile-avatars">
          <summary>Changer de personnage</summary>
          <AvatarPicker
            value={avatar}
            onChange={(v) => {
              A(v);
              M('Personnage choisi. Appuie sur Enregistrer pour le garder.');
            }}
            name="profile-avatar"
            legend="Personnages"
          />
          <button className="at-secondary" type="submit">
            Enregistrer le personnage
          </button>
        </details>
        <label className="toggle">
          <input
            type="checkbox"
            checked={state.preferences.reduceMotion}
            onChange={(e) =>
              patch((p) => ({
                ...p,
                course: { ...p.course, preferences: { reduceMotion: e.target.checked } },
              }))
            }
          />{' '}
          Réduire les animations
        </label>
      </form>
      <section className="settings profile-users">
        <h2>Profils de cet appareil</h2>
        <p>Chaque profil garde son prénom, ses réponses et ses propres XP.</p>
        <ul>
          {players.map((p) => (
            <li key={p.id}>
              <button type="button" disabled={p.id === player.id} onClick={() => activate(p.id)}>
                <Avatar id={p.avatar} />
                <span>{p.name}</span>
                <small>{p.id === player.id ? 'Actif' : pointsFor(p) + ' XP'}</small>
              </button>
            </li>
          ))}
        </ul>
        {players.length < MAX_PLAYERS && (
          <button type="button" className="at-secondary" onClick={onAdd}>
            Créer un autre profil
          </button>
        )}
      </section>
      <XpGuide />
      {!confirm ? (
        <button type="button" className="text-button subtle" onClick={() => C(true)}>
          Réinitialiser ma progression
        </button>
      ) : (
        <div className="confirm" role="group" aria-label="Confirmer la réinitialisation">
          <p>
            Effacer uniquement les réponses et les XP de {player.name} ? Les autres profils restent
            inchangés.
          </p>
          <button type="button" onClick={() => C(false)}>
            Annuler
          </button>
          <button
            type="button"
            onClick={() => {
              reset();
              C(false);
            }}
          >
            Effacer la progression
          </button>
        </div>
      )}
      <Tabs current="profil" />
    </main>
  );
}
