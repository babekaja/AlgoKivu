import React, { useEffect } from 'react';
import { lessonById } from '@algokivu/game/lessons';
import { Atelier } from './features/workshop/Atelier.jsx';
import { Review, Workbook } from './features/review/Novices.jsx';
import { Onboarding } from './features/player/PlayerViews.jsx';
import { Challenges } from './features/player/Challenges.jsx';
import { Profile } from './features/player/Profile.jsx';
import { usePlayers } from './features/player/usePlayers.js';
import { Path } from './features/learning/Path.jsx';
import { Lesson } from './features/learning/Lesson.jsx';
import { Brand } from './ui/Core.jsx';
import { useFeedback } from './ui/feedback.jsx';
import { go, useRoute } from './navigation/routes.js';

export function App() {
  const location = useRoute();
  const game = usePlayers();
  const feedback = useFeedback(location.join('/') + ':' + (game.active?.id ?? ''));
  useEffect(() => {
    document.documentElement.dataset.motion = game.active?.course.preferences.reduceMotion
      ? 'reduced'
      : 'normal';
  }, [game.active?.course.preferences.reduceMotion]);
  const [page = 'accueil', id] = location;
  const onboarding = !game.active || page === 'nouveau-profil';
  const dest = ['accueil', 'nouveau-profil'].includes(page) ? 'parcours' : page;
  function onNew() {
    go('nouveau-profil');
  }
  function onFinish(name, avatar) {
    if (!game.create(name, avatar)) return false;
    go(dest, id);
    return true;
  }
  const learn = !onboarding && dest === 'lecon' && Object.hasOwn(lessonById, id) && lessonById[id];
  const progress = game.active
    ? { p: game.active.atelier, change: game.updateAtelier, saved: game.saved }
    : null;
  return (
    <>
      {feedback.element}
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector('main')?.focus();
        }}
      >
        Aller au contenu
      </a>
      {onboarding ? (
        <Onboarding
          key={page === 'nouveau-profil' ? 'new' : 'first'}
          brand={<Brand />}
          existing={!!game.active}
          creating={!!game.active}
          onFinish={onFinish}
          onCancel={() => go('profil')}
        />
      ) : (
        <React.Fragment key={game.active.id}>
          {!game.saved && (
            <div className="storage-warning" role="status">
              La sauvegarde est bloquée dans ce navigateur. Tes nouveaux progrès risquent d’être
              perdus en le fermant.
            </div>
          )}
          {learn ? (
            <Lesson
              key={learn.id}
              lesson={learn}
              state={game.active.course}
              update={game.updateCourse}
              feedback={feedback}
            />
          ) : dest === 'atelier' ? (
            <Atelier id={id} progress={progress} feedback={feedback} />
          ) : dest === 'novices' ? (
            <Workbook progress={progress} feedback={feedback} />
          ) : dest === 'revision' ? (
            <Review id={id} progress={progress} feedback={feedback} />
          ) : dest === 'defis' ? (
            <Challenges player={game.active} players={game.players} onAdd={onNew} />
          ) : dest === 'profil' ? (
            <Profile
              player={game.active}
              players={game.players}
              patch={game.patch}
              activate={game.activate}
              reset={game.reset}
              onAdd={onNew}
            />
          ) : (
            <Path state={game.active.course} player={game.active} />
          )}
        </React.Fragment>
      )}
    </>
  );
}
