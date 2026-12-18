import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { avatarFor, avatars } from '@algokivu/game/player-progress';
import { Art, Txt } from '../../ui/Primitives';
import { palette as c } from '../../ui/theme';

export function Avatar({ id, size = 60 }) {
  return <Art name={avatarFor(id).art} size={size} style={styles.portrait} />;
}
export function AvatarPicker({ value, onChange }) {
  return (
    <View style={styles.grid} accessibilityLabel="Personnages disponibles">
      {avatars.map((a) => (
        <Pressable
          key={a.id}
          accessibilityRole="radio"
          accessibilityLabel={a.name}
          accessibilityState={{ checked: a.id === value }}
          onPress={() => onChange(a.id)}
          style={[styles.option, a.id === value && styles.checked]}
        >
          <Avatar id={a.id} size={60} />
          <Txt kind="meta" style={{ color: c.text }}>
            {a.name}
          </Txt>
        </Pressable>
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  portrait: { borderRadius: 16, backgroundColor: c.amberLight },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    alignItems: 'center',
    minWidth: 83,
    minHeight: 92,
    gap: 3,
    padding: 5,
    borderColor: c.border,
    borderWidth: 2,
    borderRadius: 14,
    backgroundColor: c.card,
  },
  checked: { borderColor: c.green, backgroundColor: c.greenLight },
});
