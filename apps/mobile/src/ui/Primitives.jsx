import React, { createContext, useContext, useEffect, useRef } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { art } from '@algokivu/media/native';
import { palette as c, corner } from './theme';

export const MotionContext = createContext(false);

export function Txt({ children, kind = 'body', style, ...props }) {
  return (
    <Text
      accessibilityRole={kind === 'title' || kind === 'heading' ? 'header' : undefined}
      {...props}
      style={[styles.text, styles[kind], style]}
    >
      {children}
    </Text>
  );
}
export function Art({ name, size = 76, style }) {
  const source = art[name];
  return source ? (
    <Image
      source={source}
      contentFit="contain"
      accessible={false}
      style={[{ width: size, height: size }, style]}
    />
  ) : null;
}
export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled = false,
  selected,
  style,
  accessibilityLabel,
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[kind],
        selected && styles.selected,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text style={[styles.buttonText, kind === 'danger' && { color: c.danger }]}>{label}</Text>
    </Pressable>
  );
}
export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}
export function Row({ children, style }) {
  return <View style={[styles.row, style]}>{children}</View>;
}
export function Badge({ children }) {
  return (
    <Txt kind="meta" style={styles.badge}>
      {children}
    </Txt>
  );
}
export function Progress({ value, total, label }) {
  const percent = total ? Math.max(0, Math.min(100, (value * 100) / total)) : 0;
  return (
    <View
      style={styles.track}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(percent) }}
    >
      <View style={[styles.bar, { width: percent + '%' }]} />
    </View>
  );
}
export function Notice({ children, tone = 'info' }) {
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.notice,
        tone === 'bad' && styles.noticeBad,
        tone === 'good' && styles.noticeGood,
      ]}
    >
      <Txt
        style={
          tone === 'bad' ? { color: c.danger } : tone === 'good' ? { color: c.green } : undefined
        }
      >
        {children}
      </Txt>
    </View>
  );
}
export function Screen({ children, footer, keyboard = false, name, onBack }) {
  const reduce = useContext(MotionContext);
  const progress = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reduce) {
      progress.setValue(1);
      return;
    }
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 180,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [name, progress, reduce]);
  return (
    <KeyboardAvoidingView
      style={styles.fill}
      enabled={keyboard && Platform.OS === 'ios'}
      behavior="padding"
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        contentContainerStyle={styles.scroller}
        automaticallyAdjustKeyboardInsets={false}
      >
        <Animated.View
          style={[
            styles.content,
            {
              opacity: progress,
              transform: [
                { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [5, 0] }) },
              ],
            },
          ]}
        >
          {onBack && (
            <Button
              label="Retour"
              kind="ghost"
              onPress={onBack}
              style={{ alignSelf: 'flex-start' }}
            />
          )}
          {children}
        </Animated.View>
      </ScrollView>
      {footer && <View style={styles.footer}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}
export function Grid({ children, min = 310 }) {
  const { width } = useWindowDimensions();
  return (
    <View style={width >= min * 2 + 50 ? styles.grid : styles.stack}>
      {React.Children.map(children, (child) => (
        <View style={width >= min * 2 + 50 ? styles.gridCell : undefined}>{child}</View>
      ))}
    </View>
  );
}
export const fieldStyle = {
  minHeight: 48,
  borderWidth: 1.5,
  borderColor: c.border,
  borderRadius: corner.control,
  backgroundColor: c.paper,
  color: c.text,
  paddingHorizontal: 13,
  paddingVertical: 9,
  fontSize: 17,
};
const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroller: { flexGrow: 1, padding: 16, paddingBottom: 24, alignItems: 'center' },
  content: { width: '100%', maxWidth: 1040, gap: 14 },
  footer: {
    backgroundColor: c.page,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderColor: c.border,
  },
  text: { fontSize: 16, color: c.text, lineHeight: 23 },
  title: { fontSize: 30, fontWeight: '900', lineHeight: 36 },
  heading: { fontSize: 21, fontWeight: '900', lineHeight: 27 },
  meta: { fontSize: 14, lineHeight: 20, color: c.muted, fontWeight: '600' },
  code: { fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 15, lineHeight: 22 },
  card: {
    backgroundColor: c.card,
    padding: 15,
    borderRadius: corner.card,
    borderColor: c.border,
    borderWidth: 1,
    gap: 10,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  stack: { gap: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gridCell: { flexBasis: '48%', flexGrow: 1 },
  badge: {
    backgroundColor: c.amberLight,
    color: c.amberDark,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 50,
    alignSelf: 'flex-start',
  },
  button: {
    minHeight: 46,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: corner.control,
    borderWidth: 1,
    borderColor: c.border,
  },
  primary: { backgroundColor: c.amber, borderColor: '#C76914' },
  secondary: { backgroundColor: c.card },
  ghost: { backgroundColor: c.page },
  danger: { backgroundColor: c.dangerLight, borderColor: '#E5AE9E' },
  selected: { backgroundColor: c.greenLight, borderColor: c.green },
  pressed: { opacity: 0.72 },
  disabled: { opacity: 0.46 },
  buttonText: { fontSize: 15, fontWeight: '800', color: c.text, textAlign: 'center' },
  track: { backgroundColor: '#EAD7B5', height: 9, borderRadius: 8, overflow: 'hidden' },
  bar: { height: 9, backgroundColor: c.green },
  notice: { backgroundColor: c.amberLight, borderRadius: corner.control, padding: 12 },
  noticeGood: { backgroundColor: c.greenLight },
  noticeBad: { backgroundColor: c.dangerLight },
});
