import {
  aggregateRecord,
  ExerciseType,
  getGrantedPermissions,
  getSdkStatus,
  initialize,
  openHealthConnectSettings,
  readRecords,
  requestPermission,
  SdkAvailabilityStatus,
  type Metadata,
  type Permission,
} from 'react-native-health-connect';

import { readableName, startOfToday } from './format';
import type { HealthReader, HealthResult, Workout } from './types';

const READ_PERMISSIONS: Permission[] = [
  { accessType: 'read', recordType: 'Steps' },
  { accessType: 'read', recordType: 'ExerciseSession' },
];

// Health Connect gives the package name of the recording app, not its label.
const APP_NAMES: Record<string, string> = {
  'com.google.android.apps.fitness': 'Google Fit',
  'com.sec.android.app.shealth': 'Samsung Health',
  'com.fitbit.FitbitMobile': 'Fitbit',
  'com.garmin.android.apps.connectmobile': 'Garmin Connect',
  'com.strava': 'Strava',
  'androidx.health.connect.client.devtool': 'Health Connect Toolbox',
};

function sourceName(metadata?: Metadata): string {
  const packageName = metadata?.dataOrigin;
  const app = packageName ? (APP_NAMES[packageName] ?? packageName) : undefined;
  const device = [metadata?.device?.manufacturer, metadata?.device?.model]
    .filter(Boolean)
    .join(' ');
  if (app && device) return `${app} (${device})`;
  return app ?? (device || 'Unknown source');
}

function workoutType(exerciseType: number): string {
  const key = Object.entries(ExerciseType).find(([, id]) => id === exerciseType)?.[0];
  return readableName(key ?? 'OTHER_WORKOUT');
}

async function readSteps(startTime: string, endTime: string): Promise<number> {
  // The combined total avoids counting the same steps twice when a phone and a
  // watch both recorded them.
  const total = await aggregateRecord({
    recordType: 'Steps',
    timeRangeFilter: { operator: 'between', startTime, endTime },
  });
  return total.COUNT_TOTAL ?? 0;
}

async function readWorkouts(startTime: string, endTime: string): Promise<Workout[]> {
  const workouts: Workout[] = [];
  let pageToken: string | undefined;
  do {
    const page = await readRecords('ExerciseSession', {
      timeRangeFilter: { operator: 'between', startTime, endTime },
      ascendingOrder: false,
      pageToken,
    });
    for (const record of page.records) {
      const start = new Date(record.startTime);
      const end = new Date(record.endTime);
      workouts.push({
        id: record.metadata?.id ?? `${record.startTime}-${record.exerciseType}`,
        type: workoutType(record.exerciseType),
        start,
        end,
        durationSeconds: (end.getTime() - start.getTime()) / 1000,
        source: sourceName(record.metadata),
      });
    }
    pageToken = page.pageToken || undefined;
  } while (pageToken);
  return workouts;
}

async function isAvailable(): Promise<boolean> {
  return (
    (await getSdkStatus()) === SdkAvailabilityStatus.SDK_AVAILABLE &&
    (await initialize())
  );
}

async function readToday(): Promise<HealthResult> {
  if (!(await isAvailable())) {
    return {
      status: 'unavailable',
      message: 'Health Connect is missing or needs an update on this phone.',
    };
  }

  const granted = await getGrantedPermissions();
  const canRead = (recordType: string) =>
    granted.some(
      (p) => p.accessType === 'read' && 'recordType' in p && p.recordType === recordType,
    );
  const canReadSteps = canRead('Steps');
  const canReadWorkouts = canRead('ExerciseSession');
  if (!canReadSteps && !canReadWorkouts) return { status: 'denied' };

  const now = new Date();
  const from = startOfToday(now).toISOString();
  const to = now.toISOString();
  const [steps, workouts] = await Promise.all([
    canReadSteps ? readSteps(from, to) : null,
    canReadWorkouts ? readWorkouts(from, to) : null,
  ]);
  return { status: 'ok', steps, workouts, maybeDenied: false };
}

export const health: HealthReader = {
  async requestAccess() {
    if (await isAvailable()) await requestPermission(READ_PERMISSIONS);
  },
  readToday,
  async openSettings() {
    openHealthConnectSettings();
  },
  settingsHint: 'In Health Connect, open App permissions, choose Health Read, then allow Steps and Exercise.',
};
