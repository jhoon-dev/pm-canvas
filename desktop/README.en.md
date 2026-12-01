# PM Canvas for Windows and macOS

[한국어](README.md) · [Privacy policy](https://jhoon-dev.github.io/pm-canvas/desktop.html) · [Support](https://github.com/jhoon-dev/pm-canvas/issues) · [MIT License](../LICENSE)

PM Canvas is an offline application for managing tasks, schedules, staffing, and completion records. It supports WBS and Gantt views, baselines, progress forecasts, weekly reports, and project-file, Excel, and CSV exchange. Imported projects are independent copies. Shared team workspaces are available in the self-hosted web edition.

## Windows installation and migration

Use the Microsoft Store build when it is available. Open the Store Library to check for updates. [Windows Store distribution guide](WINDOWS-STORE.en.md)

Before migrating from an existing EXE installation, save any open project and close the app. Start the Store version and verify your projects and settings before removing the EXE. The Store version copies the legacy profile on its first run when a Store profile does not yet exist. User-selected project files stay at their existing paths. The Store profile is under `%USERPROFILE%\PM Canvas\Profile` and remains after uninstalling.

## macOS distribution through GitHub

Install a signed and notarized DMG or ZIP for your Mac from the repository's releases. Choose Apple Silicon (`arm64`) or Intel (`x64`) according to your Mac's processor. Before upgrading, save projects outside the installation folder and quit the app. The GitHub build checks for updates from its application settings. [GitHub Releases](https://github.com/jhoon-dev/pm-canvas/releases)

Maintainers use the `Desktop verification and builds` workflow on `main`. Its public release path verifies the signed and notarized DMG and ZIP, publishes SHA-256 checksums, and attaches installation validation records. Configure the Developer ID signing and notarization credentials in the `desktop-release` environment before requesting a signed build. [Developer ID signing and publication](MAC-SETUP.en.md)

The Mac App Store build uses the Store update path and has its own signing and review workflow. [Mac App Store distribution guide](MAC-APP-STORE.en.md)

## Language and data

PM Canvas uses the operating system's preferred Korean or English language on first launch. If neither is available, the app uses English. In application settings, choose Korean, English, or System default. You can change the interface language independently of the business time zone.

The app keeps projects and recovery files on your device. Use the privacy policy for details about local storage and optional external services.
