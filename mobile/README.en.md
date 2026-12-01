# PM Canvas for iPhone, iPad, and Android

[한국어](README.md) · [Privacy policy](https://jhoon-dev.github.io/pm-canvas/mobile.html) · [Support](https://github.com/jhoon-dev/pm-canvas/issues) · [MIT License](../LICENSE)

PM Canvas manages projects, schedules, checklists, staffing, and progress offline. Projects are stored on the device. Export project files to keep copies or import them into the web or desktop edition. Importing a file creates a separate copy. Export files you want to keep before uninstalling.

The app displays Korean or English based on the device language preferences exposed by the WebView. English is used if no preference matches. Set a language from the project list or project settings, or choose System default to follow the device again. The privacy summary is available inside the app offline.

## Android package and verification

The Android workflow verifies the APK on a supported emulator. To prepare a local development APK from `mobile/`, install the project dependencies and run `npm run android:apk` with Android SDK and JDK configured. The resulting development build can be used for testing. [Android build and verification details (Korean)](README.md#android)

## iOS App Store and TestFlight

The `iOS App Store` workflow verifies project creation and relaunch on phone and tablet simulators and captures screenshots. After verification, start the submission workflow from `main`.

```sh
gh workflow run ios-app-store.yml --ref main -f upload=true
```

The workflow uses the Apple Distribution and upload credentials in `desktop-mac-store` and the `IOS_PROVISION_PROFILE_BASE64` secret. It verifies the bundle ID, version, build number, signing, entitlements, provisioning and privacy manifest before uploading. The `PMCanvas-iOS-App-Store-submission` artifact contains the IPA, checksum, manifest and upload result.

After processing, attach the exact build number to the existing PM Canvas Release QA internal group.

```sh
gh workflow run ios-testflight.yml --ref main -f platform=ios -f build_number=41.1
```

Replace `41.1` with the uploaded build number. Confirm that the Apple device account has access and install the build from TestFlight. If you previously used a release with a different bundle ID, export projects from that copy and import them into the new app before removing the old one.

For review, prepare Korean and English metadata, screenshots, support and privacy URLs, and review contact details. Attach recordings and QA results from real supported devices as needed, then choose the processed build and submit it in App Store Connect. [App Review preparation](../docs/app-store-review/README.en.md) · [Apple screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/)
