# Health Read

A one-screen Expo app (SDK 58) that shows today's steps and today's workouts.
It reads Health Connect on Android and Apple Health on iPhone. It only asks for read access and never writes.

## Run it

Expo Go cannot read health data, so the app needs a development build.

```bash
npm install
npx expo run:android   # Android 14 or newer, JDK 17 and the Android SDK
npx expo run:ios       # needs Xcode and an Apple developer team
```

For iPhone, set `ios.bundleIdentifier` in `app.json` to an ID your team owns and pick the team in Xcode. The HealthKit capability is added by the config plugin.

## How it is organised

| File | Job |
|---|---|
| `App.tsx` | The screen: steps, workout list, messages, pull to refresh |
| `src/components/` | The steps card, workout card, day timeline and messages |
| `src/health/index.android.ts` | Reads Health Connect |
| `src/health/index.ios.ts` | Reads Apple Health |
| `src/health/types.ts` | The data shape both readers return |
| `src/health/format.ts` | Names, times and durations |

## Good to know

- **Library versions:** `react-native-health-connect` is pinned to 5.2.0 because version 6 needs React Native 0.89 and SDK 58 uses 0.88. `expo-health-connect` is deprecated and now part of that library, so it is not installed.
- **Steps:** the app uses the system's combined total, so steps recorded by both a phone and a watch are not simply added together. On Android that total only includes apps in Health Connect's own priority list, which they join when the user allows them through the normal permission screen.
- **Today's workouts:** workouts that started since midnight, in the phone's time zone.
- **iPhone permission:** Apple does not tell apps when read access was refused. If data is missing, the app says access may be off and offers the settings button.
- **Android sources:** Health Connect gives the recording app's package name. Common apps are shown by name, others by package name.

## What has been tested

- **Android:** on an Android 15 emulator with sample data: refusing access, the settings button, allowing one or both permissions, steps, one workout and pull to refresh.
- **iPhone:** the code passes type checking and bundles, but it has not been built in Xcode or run on an iPhone yet.
