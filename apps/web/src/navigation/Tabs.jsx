import React from 'react';
import { BookOpen, Trophy, User } from '@phosphor-icons/react';
import { go } from './routes.js';

export function Tabs({ current }) {
  return (
    <nav className="dock" aria-label="Navigation principale">
      {[
        ['parcours', 'Apprendre', BookOpen],
        ['defis', 'Défis', Trophy],
        ['profil', 'Profil', User],
      ].map(([id, label, Icon]) => (
        <button
          type="button"
          key={id}
          className={current === id ? 'active' : ''}
          aria-current={current === id ? 'page' : undefined}
          onClick={() => go(id)}
        >
          <Icon size={26} weight="bold" aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
