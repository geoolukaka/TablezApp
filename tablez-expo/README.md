# Tablez Pilot (Android / Expo React Native)

Offline football scouting analytics for leagues missed by major data providers.

- **Package**: `com.tablez.pilot`
- **Version**: `0.1.0` (`versionCode: 1`)
- **Orientation**: Portrait only
- **Permissions**: None beyond Expo defaults

---

## 1. Quick testing on your phone (Expo Go)

Before building an APK, you can test the app live on your Android phone:

1. Install **Expo Go** from the Google Play Store on your Android phone.
2. Make sure your computer and phone are on the same Wi-Fi network.
3. In this folder (`tablez-expo`), install dependencies and start Metro:

```bash
npm install
npx expo start
```

4. Scan the QR code shown in the terminal using the **Expo Go** app.

---

## 2. Build an installable APK using EAS (Cloud build)

`eas.json` is already configured with a `"preview"` profile that outputs an installable `.apk` (`"buildType": "apk"`, `"distribution": "internal"`).

1. Install EAS CLI globally (if not already installed) and log in to your Expo account:

```bash
npm install -g eas-cli
eas login
```

2. Initialize the project ID if prompted (only needed once), then run the preview APK build:

```bash
npm run build:apk:eas
```

Or run the exact command directly:

```bash
eas build -p android --profile preview
```

3. When the build finishes, EAS gives you a download link and QR code for the `.apk` file.

---

## 3. Build the APK locally (without EAS cloud)

### Prerequisites to install on your computer

1. **Node.js** (LTS 18 or 20+)
2. **Java Development Kit (JDK 17)** (set `JAVA_HOME`)
3. **Android Studio + Android SDK** (with Android SDK Platform 35, Build-Tools, and `ANDROID_HOME` set in your PATH)

### Local build commands

1. Install npm packages and generate the native `android/` folder:

```bash
npm install
npx expo prebuild --platform android
```

2. Build the release APK with Gradle:

- **macOS / Linux**:
  ```bash
  cd android
  ./gradlew assembleRelease
  ```
- **Windows (Command Prompt / PowerShell)**:
  ```cmd
  cd android
  gradlew.bat assembleRelease
  ```

3. Find your APK at:

```
android/app/build/outputs/apk/release/app-release.apk
```

*(Note: for sharing internally beyond debug testing, you can configure a release keystore in `android/app/build.gradle`, or let EAS manage signing automatically.)*

---

## 4. Install the `.apk` on your Android phone

1. Download the `.apk` directly on your phone (via the EAS link) or copy `app-release.apk` to your phone's `Downloads` folder over USB.
2. Open your phone's **Files** app (or tap the completed download in your browser) and tap the `.apk` file.
3. If Android asks for permission to install unknown apps, tap **Settings** and turn on **Allow from this source** for your browser or file manager, then return to continue.
4. Tap **Install**.
5. **Google Play Protect note**: Because this pilot APK is installed directly and not from the Google Play Store, Google Play Protect may display a warning such as *"Unrecognized app"* or *"Play Protect doesn't recognize this app's developer"*. Tap **More details** -> **Install anyway** (or **Scan app** then install) to finish installation.

---

## 5. Architecture notes

- `src/core/types.ts`: Extensible data types (`League`, `Club`, `Player`, `PlayerSeasonStats`, `Shortlist`, `AlertRule`, `Alert`, `Profile`). Designed so additional leagues, stats, sports, and women's divisions can be added without changing the app structure.
- `src/core/ratingEngine.ts`: Isolated placeholder 3-step league-adjusted rating engine (per-90 conversion -> within-league positional percentile -> `strength_factor` scaling).
- `src/core/seedData.ts`: 3 fictional leagues (including 1 women's league) and 60 fictional players seeded on first launch.
- `src/data/storage.ts`: Isolated offline storage repository backed by `expo-sqlite/kv-store`. Replace this module with API calls when moving to a backend.

---

## 6. What is not built yet & what to build next

### Not built yet (intentionally excluded from pilot)
- Server authentication, cloud sync, or multi-device accounts
- Live match feed / automated data ingestion pipeline
- Push notifications for background stat alerts
- Defensive/goalkeeping metrics and possession-adjusted team models
- Fantasy game, news feed, social features, payments, or other sports

### Recommended next steps
1. Connect `src/data/storage.ts` to a remote REST/GraphQL API with offline caching.
2. Replace `src/core/ratingEngine.ts` with a calibrated cross-league model using historical transfer outcomes.
3. Add defensive/passing progression stats and goalkeeper metrics using `extra_stats` in `PlayerSeasonStats`.
4. Add EAS Update (`expo-updates`) for over-the-air JavaScript updates and background alert notifications.
