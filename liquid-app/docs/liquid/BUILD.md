# Building Liquid

Requirements: Node 24.22+, pnpm 12.16.1 (see `package.json`), JDK 17 or 21.

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
```

## Web

```bash
npx expo export --platform web      # static site in dist/
npx serve -s dist                   # any static host with SPA fallback works
```

`vercel.json` is included for Vercel. Set `LIQUID_WEB_BASE_URL` only when the
site is mounted under a sub-path.

## Android APK

Needs the Android SDK: platform `android-37.0`, build-tools `37.0.0`, NDK
`27.1.12297006`, and `ANDROID_HOME` set.

```bash
cp google-services.json.example google-services.json   # local builds only
# google-services.json must use package_name "app.liquid.social"
EAS_BUILD_PLATFORM=android npx expo prebuild --platform android --clean --no-install
cd android
echo "sdk.dir=$ANDROID_HOME" > local.properties
NODE_ENV=production ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
# output: android/app/build/outputs/apk/release/app-release.apk
```

Release builds use the debug keystore unless a release signing config is set,
which is fine for testing but not for the Play Store. Generate your own upload
key before publishing.

## Translations

Source strings were reworded for Liquid. `babel.config.js` keeps the source
message in production builds, so new or changed copy renders in English even
before the catalogs are refreshed. Refresh them with `pnpm intl:extract` and
`pnpm intl:compile` (this repository's upstream runs these in CI; run them
yourself here).

## Environment variables

Build-time service endpoints are listed in [INFRASTRUCTURE.md](INFRASTRUCTURE.md).
