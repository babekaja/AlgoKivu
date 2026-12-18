import React, { useRef } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Button, Card, Row, Txt, fieldStyle } from '../../ui/Primitives';
import { palette as c } from '../../ui/theme';

const parts = /(\{\{\d+\}\})/g;
const slot = /^\{\{(\d+)\}\}$/;
const symbols = ['←', '>=', '<=', '≠', '*', '[', ']', '"', '&'];

export function CompletionEditor({ code, answers, onChange, inputs, invalid }) {
  const selection = useRef({}),
    active = useRef(null);
  const completed = answers.filter((a) => a.trim()).length;
  function insert(symbol) {
    const i =
      active.current ??
      Math.max(
        0,
        answers.findIndex((a) => !a.trim()),
      );
    const old = answers[i] || '';
    const { start, end } = selection.current[i] || { start: old.length, end: old.length };
    onChange(i, (old.slice(0, start) + symbol + old.slice(end)).slice(0, 110));
    const cursor = Math.min(110, start + symbol.length);
    inputs.current[i]?.focus();
    requestAnimationFrame(() =>
      inputs.current[i]?.setNativeProps({ selection: { start: cursor, end: cursor } }),
    );
  }
  return (
    <Card>
      <Txt kind="heading">Pseudo-code</Txt>
      <Txt kind="meta">
        {completed}/{answers.length} cases remplies
      </Txt>
      <Row>
        {answers.map((a, i) => (
          <Button
            key={i}
            label={String(i + 1)}
            accessibilityLabel={'Aller à la case ' + (i + 1)}
            kind="secondary"
            selected={Boolean(a.trim())}
            onPress={() => inputs.current[i]?.focus()}
          />
        ))}
      </Row>
      <Row>
        {symbols.map((s) => (
          <Button
            key={s}
            label={s}
            kind="ghost"
            accessibilityLabel={'Insérer ' + s}
            onPress={() => insert(s)}
          />
        ))}
      </Row>
      {code.split('\n').map((line, index) => (
        <View key={index} style={styles.line}>
          <Txt kind="meta" style={styles.number}>
            {index + 1}
          </Txt>
          <View style={styles.contents}>
            {line.split(parts).map((fragment, j) => {
              const match = fragment.match(slot);
              if (!match)
                return fragment ? (
                  <Txt kind="code" key={j}>
                    {fragment}
                  </Txt>
                ) : null;
              const n = Number(match[1]);
              return (
                <View key={j} style={styles.slot}>
                  <Txt kind="meta">Case {n + 1}</Txt>
                  <TextInput
                    ref={(el) => {
                      inputs.current[n] = el;
                    }}
                    accessibilityLabel={'Case ' + (n + 1) + ', ligne ' + (index + 1)}
                    style={[fieldStyle, styles.input, invalid === n && styles.invalid]}
                    autoCapitalize="none"
                    autoCorrect={false}
                    spellCheck={false}
                    maxLength={110}
                    placeholder="Écris ici"
                    placeholderTextColor={c.muted}
                    value={answers[n]}
                    onFocus={() => {
                      active.current = n;
                    }}
                    onSelectionChange={(e) => {
                      selection.current[n] = e.nativeEvent.selection;
                    }}
                    onChangeText={(value) => onChange(n, value)}
                  />
                </View>
              );
            })}
          </View>
        </View>
      ))}
    </Card>
  );
}
const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    backgroundColor: c.amberLight,
    borderRadius: 10,
    padding: 8,
  },
  number: { minWidth: 23, textAlign: 'center' },
  contents: { flex: 1, minWidth: 0, gap: 5 },
  slot: { width: '100%', maxWidth: 450 },
  input: { fontSize: 17, minHeight: 48 },
  invalid: { borderColor: c.danger, borderWidth: 2 },
});
