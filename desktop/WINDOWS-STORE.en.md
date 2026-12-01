# Microsoft Store distribution for Windows

[한국어](WINDOWS-STORE.md) · [Desktop installation guide](README.en.md)

The Windows public release goes through Microsoft Partner Center as an MSIX. Microsoft signs the package after certification. CI produces a submission package and can verify a separate test package with a temporary CI certificate and test identity.

## Configure the Store product

Reserve the PM Canvas MSIX product in Partner Center. Copy the values under **Product management → Product identity** to the `desktop-store` GitHub environment variables.

| Variable                          | Partner Center value                                       |
| --------------------------------- | ---------------------------------------------------------- |
| `PM_STORE_IDENTITY_NAME`          | Package/Identity/Name                                      |
| `PM_STORE_PUBLISHER`              | Complete Package/Identity/Publisher value, including `CN=` |
| `PM_STORE_PUBLISHER_DISPLAY_NAME` | Package/Properties/PublisherDisplayName                    |
| `PM_STORE_PRODUCT_ID`             | Store product ID                                           |
| `PM_STORE_DISPLAY_NAME`           | Optional reserved display name, defaults to PM Canvas      |

For a local Windows x64 build, copy `desktop/store.env.example` to `.env.msix` and enter the assigned values. The submission build requires a valid identity and uses the three app version numbers followed by a zero. Increase the application version when submitting different package contents. The CI run number is independent of the Store package version.

## Build and submit

```sh
gh workflow run desktop-store.yml --ref main -f submission=true
```

For local verification and packaging, run the following from `desktop/`.

```sh
npm ci
npm run release:check:win
npm run dist:win
```

Download `PMCanvas-Windows-Store-submission`. It contains the `Store.msix`, its SHA-256 checksum, and `store-manifest.json` with the source commit, product identity, and verification results. The build verifies the MSIX manifest, extracted payload, ASAR provenance, and desktop launch. CI also exercises installation, migration, updates, removal, and reinstallation with a test identity.

Create a new submission in Partner Center and upload the matching package. Complete the Korean and English store listings, screenshots, supported markets, age rating, support link, and privacy link. Explain `runFullTrust` as necessary to run the offline Electron desktop app. The package uses standard MSIX virtualization and original PM Canvas icons. Include the package in the certification submission, then verify file access, project saving, Excel, and Store updates on a Store-installed copy after publication. [Microsoft publishing guide](https://learn.microsoft.com/en-us/windows/apps/publish/get-started)

Store installation, publication, and package certification are handled in Partner Center. [Support URL](https://github.com/jhoon-dev/pm-canvas/issues) · [Privacy policy URL](https://jhoon-dev.github.io/pm-canvas/desktop.html)

## Migration, updates, and data

Store settings, language preferences, and recovery data use `%USERPROFILE%\PM Canvas\Profile`. On the first launch without a Store profile, the app copies the legacy profile from `%APPDATA%\pmcanvas-desktop` or `%APPDATA%\PM Canvas Desktop`. The original is retained. Save and exit the old app before migrating, then verify your projects in the Store version. The Store and legacy profiles are independent after the initial copy.

The Store build opens the Microsoft Store Library for updates. Older EXE installations follow their existing update channel. Project files remain in the locations chosen by the user. Uninstalling the Store app leaves the profile and project files in place.
