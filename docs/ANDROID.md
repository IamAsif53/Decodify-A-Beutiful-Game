# Android APK (Capacitor)

The game ships as a Capacitor Android app: the same Vite `dist/` build runs
fullscreen in a landscape WebView.

## One-time setup

1. Install [Android Studio](https://developer.android.com/studio) and the Android SDK.
2. Set `ANDROID_HOME` to your SDK path (usually `%LOCALAPPDATA%\Android\Sdk`).

## Build a debug APK

```bash
npm run apk:debug
```

APK path:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

Copy that file to your phone and install it (enable “Install unknown apps” for
your file manager / browser).

## Sync after web changes

```bash
npm run cap:sync
```

Then rebuild the APK, or open Android Studio:

```bash
npm run cap:open
```

## Notes

- Orientation is locked to landscape.
- System bars are hidden (immersive sticky).
- Vercel web deploy is unchanged; this is an extra Android target.
