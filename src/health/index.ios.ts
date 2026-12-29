import {
  isHealthDataAvailable,
  queryStatisticsForQuantity,
  queryWorkoutSamples,
  requestAuthorization,
  WorkoutActivityType,
} from '@kingstinct/react-native-healthkit';
import { Linking } from 'react-native';

import { readableName, startOfToday } from './format';
import type { HealthReader, HealthResult, Workout } from './types';

async function readSteps(startDate: Date, endDate: Date): Promise<number | undefined> {
  // Apple's combined total avoids counting the same steps twice when an iPhone
  // and an Apple Watch both recorded them.
  const total = await queryStatisticsForQuantity(
    'HKQuantityTypeIdentifierStepCount',
    ['cumulativeSum'],
    { filter: { date: { startDate, endDate } }, unit: 'count' },
  );
  return total.sumQuantity?.quantity;
}

async function readWorkouts(startDate: Date, endDate: Date): Promise<Workout[]> {
  const samples = await queryWorkoutSamples({
    filter: { date: { startDate, endDate, strictStartDate: true } },
    limit: 0, // 0 means no limit
    ascending: false,
  });
  return samples.map((sample) => {
    const app = sample.sourceRevision?.source.name;
    const device = sample.device?.name;
    return {
      id: sample.uuid,
      type: readableName(WorkoutActivityType[sample.workoutActivityType] ?? 'other'),
      start: sample.startDate,
      end: sample.endDate,
      // HealthKit's own duration leaves out pauses.
      durationSeconds: sample.duration.quantity,
      source: app && device && app !== device ? `${app} (${device})` : (app ?? device ?? 'Unknown source'),
    };
  });
}

async function readToday(): Promise<HealthResult> {
  if (!isHealthDataAvailable()) {
    return { status: 'unavailable', message: 'Apple Health is not available on this device.' };
  }
  const now = new Date();
  const from = startOfToday(now);
  const [steps, workouts] = await Promise.all([readSteps(from, now), readWorkouts(from, now)]);
  return {
    status: 'ok',
    steps: steps ?? 0,
    workouts,
    maybeDenied: steps === undefined || workouts.length === 0,
  };
}

export const health: HealthReader = {
  async requestAccess() {
    if (!isHealthDataAvailable()) return;
    // Only `toRead` is passed, so the app never asks to write.
    await requestAuthorization({
      toRead: ['HKQuantityTypeIdentifierStepCount', 'HKWorkoutTypeIdentifier'],
    });
  },
  readToday,
  async openSettings() {
    // Read access is managed inside the Health app.
    try {
      await Linking.openURL('x-apple-health://');
    } catch {
      await Linking.openSettings();
    }
  },
  settingsHint: 'In Health, tap your picture, then Apps, choose Health Read, and turn on Steps and Workouts.',
};
