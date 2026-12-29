import { StyleSheet, Text, View } from 'react-native';

import { formatTime, startOfToday } from '../health/format';
import type { Workout } from '../health/types';
import { colors } from '../theme';

const DAY_MS = 24 * 60 * 60 * 1000;

/** The day from midnight to midnight, with each workout marked where it happened. */
export function DayTimeline({ workouts }: { workouts: Workout[] }) {
  const midnight = startOfToday(new Date()).getTime();
  const position = (date: Date) =>
    Math.min(100, Math.max(0, ((date.getTime() - midnight) / DAY_MS) * 100));

  const summary = workouts
    .map((w) => `${w.type} from ${formatTime(w.start)} to ${formatTime(w.end)}`)
    .join(', ');

  return (
    <View accessible accessibilityLabel={`Workouts through the day: ${summary}`}>
      <View style={styles.track}>
        <View style={[styles.elapsed, { width: `${position(new Date())}%` }]} />
        {workouts.map((workout) => (
          <View
            key={workout.id}
            style={[
              styles.workout,
              {
                left: `${position(workout.start)}%`,
                width: `${position(workout.end) - position(workout.start)}%`,
              },
            ]}
          />
        ))}
      </View>
      <View style={styles.labels}>
        <Text style={styles.label}>Midnight</Text>
        <Text style={styles.label}>Noon</Text>
        <Text style={styles.label}>Midnight</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 14, borderRadius: 7, backgroundColor: colors.line, overflow: 'hidden' },
  elapsed: { position: 'absolute', top: 0, bottom: 0, left: 0, backgroundColor: colors.greenSoft },
  // Short workouts would otherwise be too thin to see.
  workout: { position: 'absolute', top: 0, bottom: 0, minWidth: 5, backgroundColor: colors.accent },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  label: { fontSize: 13, color: colors.muted },
});
