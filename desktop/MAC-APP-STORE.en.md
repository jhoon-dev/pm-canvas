# Mac App Store distribution

[한국어](MAC-APP-STORE.md) · [Desktop installation guide](README.en.md)

The `Mac App Store` workflow produces a universal PM Canvas app for Apple Silicon and Intel. The Store uses the registered bundle ID `app.toolmoa.pmcanvas` and Apple app ID `6829387538`. Use the registered seller and team information in App Store Connect. The developer is **jhoon-dev** and the app display name is **PM Canvas**.

## Set up distribution credentials

The account owner manages the Apple Developer and App Store Connect agreements. Use an Apple Distribution app signing certificate, a Mac Installer Distribution package signing certificate, and a Mac App Store distribution provisioning profile bound to the app and team. Prepare an App Store Connect team API key with upload access. Keep the Store signing credentials in the `desktop-mac-store` GitHub environment separately from the Developer ID credentials for GitHub releases.

| Setting                                                    | Contents                                      |
| ---------------------------------------------------------- | --------------------------------------------- |
| `PM_MAS_TEAM_ID`                                           | Apple developer team ID                       |
| `MAS_CSC_LINK`, `MAS_CSC_KEY_PASSWORD`                     | Base64 app signing P12 and its password       |
| `MAS_INSTALLER_CSC_LINK`, `MAS_INSTALLER_CSC_KEY_PASSWORD` | Base64 installer signing P12 and its password |
| `MAS_PROVISION_PROFILE_BASE64`                             | Base64 distribution provisioning profile      |
| `ASC_KEY_BASE64`, `ASC_KEY_ID`, `ASC_ISSUER_ID`            | Base64 API P8, key ID, and issuer ID          |

## Build, upload, and test

- Push and PR runs build an unsigned verification artifact and check the package structure, architectures, and icons.
- On `main`, dispatch `desktop-mac-store.yml` with `submission=true` and `upload=false` to build and sign the submission PKG. Download `PMCanvas-Mac-App-Store-submission` for the verified package and checksums.
- Set `upload=true` to validate and upload the package to App Store Connect. Each new build for the same marketing version needs a higher `CFBundleVersion`. Start a new workflow run to obtain a new run number.
- After Apple processes the build, dispatch `ios-testflight.yml` on `main` with `platform=macos` and the uploaded build number. The workflow attaches the matching build to the existing **PM Canvas Release QA** internal group.

For local packaging from a clean commit, use `npm run release:check:mas` and `npm run dist:mas` in `desktop/`. The local variable names and profile requirements are listed in the Korean guide.

## Review and publish

Before submitting, verify the signed sandboxed app on a registered Mac with an appropriate development profile or use the processed TestFlight build. Check new, open, save, save as, relaunch recovery, cancellation and permission revocation, Excel and CSV exchange, Korean and English, privacy links, and the Store update path. The app stores file-access bookmarks in its container. The first safe save may ask the user to select the target file's parent folder.

In App Store Connect, fill in both Korean and English metadata, age rating, screenshots, privacy details, and review contact information. Select the processed build and submit it to App Review. Set pricing, availability, and release timing with the account owner's details. [Support URL](https://github.com/jhoon-dev/pm-canvas/issues) · [Privacy policy URL](https://jhoon-dev.github.io/pm-canvas/desktop.html) · [Apple upload guide](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/)
