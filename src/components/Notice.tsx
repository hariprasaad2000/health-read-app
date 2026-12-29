import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { health } from '../health';
import { colors } from '../theme';

/** A message to the user, with an optional button that opens the health settings. */
export function Notice(props: { title: string; body: string; showSettings?: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{props.title}</Text>
      <Text style={styles.body}>{props.body}</Text>
      {props.showSettings && (
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          onPress={() => health.openSettings().catch(() => setFailed(true))}
        >
          <Text style={styles.buttonText}>Open settings</Text>
        </Pressable>
      )}
      {failed && (
        <Text style={styles.body}>Could not open the settings. Please open them yourself.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 20, padding: 20, gap: 8 },
  title: { fontSize: 20, fontWeight: '700', color: colors.ink },
  body: { fontSize: 16, lineHeight: 23, color: colors.muted },
  button: {
    backgroundColor: colors.green,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 8,
  },
  pressed: { opacity: 0.8 },
  buttonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' },
});
