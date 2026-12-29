import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

/** `steps` is null when the user has not allowed reading steps. */
export function StepsCard({ steps }: { steps: number | null }) {
  return (
    <View style={styles.card} accessible>
      <Text style={styles.label}>Steps</Text>
      {steps === null ? (
        <Text style={styles.notAllowed}>Not allowed</Text>
      ) : (
        <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
          {Math.round(steps).toLocaleString()}
        </Text>
      )}
      <Text style={styles.caption}>
        {steps === null ? 'Allow access to see your steps' : 'Since midnight'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.green, borderRadius: 24, paddingHorizontal: 24, paddingVertical: 22 },
  label: { fontSize: 17, fontWeight: '600', color: '#FFFFFF' },
  value: {
    fontSize: 72,
    lineHeight: 84,
    fontWeight: '800',
    letterSpacing: -2,
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  notAllowed: { fontSize: 34, lineHeight: 52, fontWeight: '700', color: '#FFFFFF' },
  caption: { fontSize: 15, color: colors.greenSoft },
});
