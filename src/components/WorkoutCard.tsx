import { StyleSheet, Text, View } from 'react-native';

import { formatDuration, formatTime } from '../health/format';
import type { Workout } from '../health/types';
import { colors } from '../theme';

export function WorkoutCard({ workout }: { workout: Workout }) {
  return (
    <View style={styles.card} accessible>
      <Text style={styles.type}>{workout.type}</Text>
      <View style={styles.facts}>
        <Fact label="Start" value={formatTime(workout.start)} />
        <Fact label="End" value={formatTime(workout.end)} />
        <Fact label="Duration" value={formatDuration(workout.durationSeconds)} highlight />
      </View>
      <View style={styles.source}>
        <Text style={styles.label}>Recorded by</Text>
        <Text style={styles.sourceName}>{workout.source}</Text>
      </View>
    </View>
  );
}

function Fact(props: { label: string; value: string; highlight?: boolean }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.label}>{props.label}</Text>
      <Text style={[styles.value, props.highlight && styles.highlight]}>{props.value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 20, padding: 20, gap: 14 },
  type: { fontSize: 22, fontWeight: '700', color: colors.ink },
  facts: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 10 },
  fact: { flexGrow: 1, gap: 2 },
  label: { fontSize: 14, color: colors.muted },
  value: { fontSize: 18, fontWeight: '600', color: colors.ink, fontVariant: ['tabular-nums'] },
  highlight: { color: '#B9440F' },
  source: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 12, gap: 2 },
  sourceName: { fontSize: 15, lineHeight: 21, color: colors.ink },
});
