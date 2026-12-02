# Tablez Pilot

Tablez is an offline-first football scouting analytics pilot built for scouts, agents, academies, and smaller clubs evaluating players across under-covered leagues.

## Project structure

- `src/` — Interactive web pilot running in the browser preview (matching all 7 pilot screens, offline `localStorage` persistence, 60 fictional players, and the isolated rating engine).
- `tablez-expo/` — Complete **Expo (React Native) + TypeScript** Android app configured with `app.json` (`com.tablez.pilot`), `eas.json` (APK `preview` profile), `assets/` (navy `#0F1B2D` + green `#3DDBA0` icon and splash screen), `expo-sqlite/kv-store` offline persistence, and React Navigation bottom tabs (`Search`, `Compare`, `Shortlist`, `Alerts`).

See [`tablez-expo/README.md`](./tablez-expo/README.md) for full instructions on testing with Expo Go, building the APK (EAS cloud and local Gradle), and installing the `.apk` on Android.
