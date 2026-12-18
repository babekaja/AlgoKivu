import React from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRoutes } from './navigation/useRoutes';
import { usePlayers } from './state/usePlayers';
import { useFeedback } from './state/useFeedback';
import { useReducedMotion } from './state/useReducedMotion';
import { MotionContext, Button, Notice, Row, Screen } from './ui/Primitives';
import { palette as c } from './ui/theme';
import { Onboarding } from './features/onboarding/Onboarding';
import { LearningHome } from './features/learning/LearningHome';
import { Lesson } from './features/learning/Lesson';
import { Workshop } from './features/workshop/Workshop';
import { Exercise } from './features/workshop/Exercise';
import { Workbook } from './features/review/Workbook';
import { Review } from './features/review/Review';
import { Ranking } from './features/player/Ranking';
import { Profile } from './features/player/Profile';

const tabs = [
  ['home', 'Apprendre'],
  ['ranking', 'Classement'],
  ['profile', 'Profil'],
];
function TabBar({ nav }) {
  return (
    <Row style={styles.tabs}>
      {tabs.map(([name, label]) => (
        <Button
          key={name}
          label={label}
          kind="secondary"
          style={{ flex: 1 }}
          selected={nav.route.name === name}
          onPress={() => nav.tab(name)}
        />
      ))}
    </Row>
  );
}
function Game() {
  const game = usePlayers(),
    nav = useRoutes(),
    feedback = useFeedback();
  const { player } = game;
  const reduce = useReducedMotion(player?.course.preferences.reduceMotion);
  const { name, id } = nav.route;
  if (!game.ready)
    return (
      <Screen name="loading">
        {game.fault ? (
          <>
            <Notice tone="bad">{game.fault}</Notice>
            <Button label="Réessayer" onPress={game.retry} />
          </>
        ) : (
          <ActivityIndicator
            size="large"
            accessibilityLabel="Chargement des profils"
            color={c.green}
          />
        )}
      </Screen>
    );
  const footer = <TabBar nav={nav} />;
  let content;
  if (!player || name === 'new-profile')
    content = (
      <Onboarding
        key={name}
        existing={Boolean(player)}
        create={game.create}
        finish={() => nav.tab('home')}
        cancel={nav.back}
      />
    );
  else {
    const common = { player, nav, feedback };
    const screenKey = player.id + ':' + name + ':' + (id || '');
    switch (name) {
      case 'lesson':
        content = (
          <Lesson
            key={screenKey}
            {...common}
            id={id}
            updateCourse={game.updateCourse}
            back={nav.back}
            finish={() => nav.tab('home')}
          />
        );
        break;
      case 'workshop':
        content = <Workshop key={screenKey} {...common} />;
        break;
      case 'exercise':
        content = (
          <Exercise key={screenKey} {...common} id={id} updateAtelier={game.updateAtelier} />
        );
        break;
      case 'workbook':
        content = <Workbook key={screenKey} {...common} />;
        break;
      case 'review':
        content = <Review key={screenKey} {...common} id={id} updateAtelier={game.updateAtelier} />;
        break;
      case 'ranking':
        content = <Ranking key={screenKey} {...common} players={game.players} footer={footer} />;
        break;
      case 'profile':
        content = <Profile key={player.id} game={game} nav={nav} footer={footer} />;
        break;
      default:
        content = <LearningHome key={screenKey} {...common} footer={footer} />;
    }
  }
  return (
    <MotionContext.Provider value={reduce}>
      {game.fault && name !== 'profile' && (
        <View style={styles.warning}>
          <Notice tone="bad">{game.fault}</Notice>
        </View>
      )}
      {content}
    </MotionContext.Provider>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe} edges={['top', 'right', 'bottom', 'left']}>
        <StatusBar style="dark" />
        <Game />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: c.page },
  warning: { padding: 8 },
  tabs: {
    flexWrap: 'nowrap',
    maxWidth: 720,
    alignSelf: 'center',
    width: '100%',
    paddingBottom: Platform.OS === 'ios' ? 1 : 0,
  },
});
