import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Trophy } from '@phosphor-icons/react';
import { art } from '../../ui/assets.js';
import {
  avatarFor,
  avatars,
  cleanName,
  MAX_PLAYERS,
  pointsFor,
  rankPlayers,
  validName,
} from '@algokivu/game/player-progress';
import './players.css';

const illustrations = [
  [
    'robotGreeting',
    'Apprends à penser comme un programmeur.',
    'Commence par de petits problèmes. Le robot te montre les étapes avant que tu essaies.',
  ],
  [
    'robotProgress',
    'Le code prend vie.',
    'Écris ce qui manque, exécute ton programme et compare sa réponse au résultat attendu.',
  ],
  [
    'robotPrize',
    'Chaque essai compte.',
    'Gagne des XP en jouant et retrouve tes progrès ici, même sans connexion.',
  ],
];
const img = (name, extra = {}) => <img src={art[name]} alt="" draggable="false" {...extra} />;
export function Avatar({ id, className = '', alt = '' }) {
  return img(avatarFor(id).art, { className, alt });
}
export function AvatarPicker({
  value,
  onChange,
  name = 'avatar',
  legend = 'Choisis ton personnage',
}) {
  return (
    <fieldset className="avatar-picker">
      <legend>{legend}</legend>
      <div className="avatar-grid">
        {avatars.map((a) => (
          <label key={a.id} className={'avatar-choice' + (value === a.id ? ' chosen' : '')}>
            <input
              type="radio"
              name={name}
              value={a.id}
              checked={value === a.id}
              onChange={() => onChange(a.id)}
            />
            {img(a.art)}
            <strong>{a.name}</strong>
            {value === a.id && (
              <span className="avatar-check" aria-hidden="true">
                <Check size={14} weight="bold" />
              </span>
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
export function Onboarding({
  brand,
  existing,
  initialName = '',
  initialAvatar = '',
  onFinish,
  onCancel,
  creating = false,
}) {
  const [stage, S] = useState(creating ? 3 : 0),
    [name, N] = useState(initialName),
    [avatar, A] = useState(initialAvatar),
    [error, E] = useState('');
  const h = useRef(null);
  useEffect(() => {
    h.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [stage]);
  const basic = stage < 3,
    naming = stage === 3;
  function back() {
    E('');
    if (creating && naming) {
      onCancel();
      return;
    }
    S(Math.max(0, stage - 1));
  }
  function next(e) {
    e.preventDefault();
    E('');
    if (naming && !validName(name)) {
      E('Écris un prénom d’au moins deux caractères.');
      return;
    }
    if (stage < 4) {
      S(stage + 1);
      return;
    }
    if (!avatar) {
      E('Choisis le personnage qui jouera avec toi.');
      return;
    }
    if (!onFinish(cleanName(name), avatar))
      E('Ce navigateur contient déjà 20 profils. Sélectionne un profil existant.');
  }
  const [asset, title, desc] = basic
    ? illustrations[stage]
    : naming
      ? [
          'nameTag',
          'Comment t’appelles-tu ?',
          'Ton prénom apparaît sur le tableau de bord et dans le classement de cet appareil.',
        ]
      : [
          'robotsTogether',
          'Choisis ton personnage',
          'Il te représente dans le jeu et dans le classement. Tu pourras le changer dans ton profil.',
        ];
  return (
    <main
      id="content"
      tabIndex={-1}
      className={'paper onboarding' + (stage === 4 ? ' onboarding-picker' : '')}
    >
      <header className="onboard-header">
        {brand}
        <p>Étape {stage + 1}/5</p>
      </header>
      <progress aria-label="Étapes de démarrage" value={stage + 1} max={5} />
      <form onSubmit={next} noValidate className="onboard-form">
        <div className={'onboard-body' + (stage === 4 ? ' compact' : '')} key={stage}>
          {img(asset, { className: 'onboard-art', fetchPriority: 'high' })}
          <div className="onboard-heading">
            <h1 ref={h} tabIndex={-1}>
              {title}
            </h1>
            <p>{desc}</p>
            {naming && (
              <label className="onboard-name" htmlFor="first-name">
                Ton prénom
                <input
                  id="first-name"
                  value={name}
                  onChange={(e) => {
                    N(e.target.value);
                    E('');
                  }}
                  placeholder="Ex. Amina"
                  maxLength={24}
                  required
                  autoComplete="given-name"
                />
              </label>
            )}
            {stage === 4 && (
              <AvatarPicker
                value={avatar}
                onChange={(v) => {
                  A(v);
                  E('');
                }}
                name="welcome-avatar"
                legend="Personnages disponibles"
              />
            )}
          </div>
        </div>
        {error && (
          <p role="alert" className="at-error">
            {error}
          </p>
        )}
        <div className="onboard-actions">
          {stage > 0 && (
            <button type="button" className="onboard-back" onClick={back}>
              <ArrowLeft size={20} />
              Retour
            </button>
          )}
          {stage === 0 && existing && (
            <button type="button" className="onboard-back" onClick={onCancel}>
              <ArrowLeft size={20} />
              Retour au jeu
            </button>
          )}
          <button className="primary" type="submit">
            <span>{stage === 4 ? 'Entrer dans le jeu' : 'Suivant'}</span>
            <ArrowRight size={24} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </form>
    </main>
  );
}
const periodLabels = { week: 'Semaine', month: 'Mois', all: 'Total' };
const fr = new Intl.NumberFormat('fr');
export function RankingContent({ players, current, onAdd }) {
  const [period, S] = useState('week');
  const rows = rankPlayers(players, period),
    me = rows.find((row) => row.id === current.id);
  const top = rows.slice(0, 3),
    value = pointsFor(current, period);
  return (
    <>
      <p className="ranking-local">
        Classement local : seuls les profils créés dans ce navigateur sont affichés.
      </p>
      <div className="switch ranking-switch" role="group" aria-label="Période du classement">
        {Object.entries(periodLabels).map(([id, label]) => (
          <button
            type="button"
            key={id}
            className={period === id ? 'active' : ''}
            aria-pressed={period === id}
            onClick={() => S(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {top.length > 0 ? (
        <div className="ranking-podium">
          {img('stageBlocks', { className: 'podium26-brand' })}
          <div className="podium26" aria-label="Podium">
            {top.map((p, i) => (
              <div className={'podium26-player podium26-place-' + (i + 1)} key={p.id}>
                <span className="podium26-rank" aria-label={'Rang ' + p.rank}>
                  {p.rank}
                </span>
                <Avatar id={p.avatar} />
                <strong>{p.name}</strong>
                <small>{fr.format(p.xp)} XP</small>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="ranking-empty">
          {img('friendsReading')}
          <div>
            <h2>À toi d’ouvrir le classement</h2>
            <p>Gagne tes premiers XP pour apparaître ici.</p>
          </div>
        </div>
      )}
      {rows.length > 3 && (
        <ol className="ranking-rest" start={4}>
          {rows.slice(3).map((p) => (
            <li key={p.id}>
              <b>{p.rank}</b>
              <Avatar id={p.avatar} />
              <span>{p.name}</span>
              <strong>{fr.format(p.xp)} XP</strong>
            </li>
          ))}
        </ol>
      )}
      <div className="my-rank">
        <Avatar id={current.avatar} />
        <div>
          <b>{current.name}</b>
          <small>{me ? 'Ton rang : ' + me.rank : 'Pas encore classé sur cette période'}</small>
        </div>
        <span className="xp">{fr.format(value)} XP</span>
      </div>
      {players.length < MAX_PLAYERS && (
        <button className="text-button ranking-add" onClick={onAdd}>
          Ajouter un autre profil sur cet appareil
        </button>
      )}
      <p className="small-note">
        Semaine à partir du lundi. Le total inclut aussi tes anciens XP qui n’ont pas de date.
      </p>
    </>
  );
}
export function XpGuide({ compact = false }) {
  return (
    <details className={'xp-guide' + (compact ? ' compact' : '')}>
      <summary>
        <Trophy size={17} aria-hidden="true" /> Comment gagner des XP ?
      </summary>
      {img(compact ? 'learningPath' : 'growthMedal', { className: 'xp-illustration' })}
      <ul>
        <li>+15 XP au premier défi de code réussi sans ouvrir la correction.</li>
        <li>+3 XP au premier mot de révision trouvé sans afficher la réponse.</li>
        <li>
          Les leçons rapportent des XP en fonction de ton score au premier bilan. Rejouer ne les
          compte pas deux fois.
        </li>
        <li>Ouvrir un indice ne coûte pas d’XP.</li>
      </ul>
    </details>
  );
}
