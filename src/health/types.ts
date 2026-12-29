export type Workout = {
  id: string;
  type: string;
  start: Date;
  end: Date;
  durationSeconds: number;
  /** The app or watch that recorded the workout. */
  source: string;
};

export type HealthResult =
  /** The phone has no usable health store. */
  | { status: 'unavailable'; message: string }
  /** The user said no to everything. */
  | { status: 'denied' }
  /**
   * `null` means the user did not allow that one item.
   * `maybeDenied` is only used on iPhone: Apple never tells an app that reading
   * was refused, so "no data" and "not allowed" look the same.
   */
  | {
      status: 'ok';
      steps: number | null;
      workouts: Workout[] | null;
      maybeDenied: boolean;
    };

export type HealthReader = {
  /** Shows the system permission dialog. Read access only. */
  requestAccess(): Promise<void>;
  /** Reads today's data. Never shows a dialog. */
  readToday(): Promise<HealthResult>;
  openSettings(): Promise<void>;
  /** Tells the user where to go after pressing the settings button. */
  settingsHint: string;
};
