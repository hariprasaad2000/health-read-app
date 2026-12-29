import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { DayTimeline } from './src/components/DayTimeline';
import { Notice } from './src/components/Notice';
import { StepsCard } from './src/components/StepsCard';
import { WorkoutCard } from './src/components/WorkoutCard';
import { health } from './src/health';
import { formatDate } from './src/health/format';
import type { HealthResult, Workout } from './src/health/types';
import { colors } from './src/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        <TodayScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function TodayScreen() {
  const [result, setResult] = useState<HealthResult | null>(null);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const asking = useRef(true);

  const load = useCallback(async () => {
    try {
      setResult(await health.readToday());
      setError(false);
    } catch (e) {
      console.warn('Reading health data failed', e);
      setError(true);
    }
  }, []);

  // Ask once when the app opens, then read.
  useEffect(() => {
    (async () => {
      try {
        const current = await health.readToday().catch(() => null);
        const hasEverything =
          current?.status === 'ok' &&
          !current.maybeDenied &&
          current.steps !== null &&
          current.workouts !== null;
        if (!hasEverything) await health.requestAccess();
      } catch (e) {
        console.warn('Asking for health access failed', e);
        setError(true);
      }
      asking.current = false;
      await load();
    })();
  }, [load]);

  // Read again when the user comes back from the settings.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && !asking.current) load();
    });
    return () => subscription.remove();
  }, [load]);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  if (!result && !error) return <ActivityIndicator style={styles.loading} size="large" color={colors.green} />;

  const data = result?.status === 'ok' ? result : null;

  return (
    <FlatList<Workout>
      data={data?.workouts ?? []}
      keyExtractor={(workout) => workout.id}
      renderItem={({ item }) => <WorkoutCard workout={item} />}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          colors={[colors.green]}
          tintColor={colors.green}
        />
      }
      ListHeaderComponent={
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Today</Text>
            <Text style={styles.date}>{formatDate(new Date())}</Text>
          </View>
          {error && <Notice title="Could not read your health data" body="Pull down to try again." />}
          {result?.status === 'unavailable' && (
            <Notice title="Health data is not available" body={result.message} />
          )}
          {result?.status === 'denied' && (
            <Notice
              title="Health Read needs your permission"
              body={`You have not allowed this app to read your steps and workouts. ${health.settingsHint}`}
              showSettings
            />
          )}
          {data && (
            <>
              <StepsCard steps={data.steps} />
              {(data.steps === null || data.workouts === null) && (
                <Notice
                  title={data.steps === null ? 'Steps are not allowed' : 'Workouts are not allowed'}
                  body={health.settingsHint}
                  showSettings
                />
              )}
              {data.maybeDenied && (
                <Notice
                  title="Something missing?"
                  body={`If you expected more data, check that access is allowed. ${health.settingsHint}`}
                  showSettings
                />
              )}
              {data.workouts && <Text style={styles.sectionTitle}>Workouts</Text>}
              {data.workouts && data.workouts.length > 0 && <DayTimeline workouts={data.workouts} />}
            </>
          )}
        </View>
      }
      ListEmptyComponent={
        data?.workouts ? <Text style={styles.empty}>No workouts yet today. Pull down to check again.</Text> : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  loading: { flex: 1 },
  content: { padding: 20, gap: 12 },
  header: { gap: 16, marginBottom: 4 },
  title: { fontSize: 34, fontWeight: '800', letterSpacing: -0.5, color: colors.ink },
  date: { fontSize: 16, color: colors.muted },
  sectionTitle: { fontSize: 22, fontWeight: '700', color: colors.ink, marginTop: 12 },
  empty: { fontSize: 16, lineHeight: 23, color: colors.muted },
});
