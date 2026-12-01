# Signing and publishing macOS builds on GitHub

[한국어](MAC-SETUP.md) · [Desktop installations](README.en.md) · [Mac App Store (separate workflow)](MAC-APP-STORE.en.md)

GitHub distributes signed and notarized DMG and ZIP builds. The published packages include SHA-256 checksums and installation verification for Apple Silicon and Intel. The account owner handles Apple Developer membership, agreements, and certificate issuance.

## Prepare the signing certificate

Use a **Developer ID Application** certificate. On Windows, `npm --prefix desktop run signing:setup` can generate the certificate signing request, convert the issued `.cer` and its private key into a password-protected P12, and register the GitHub secrets. Upload only the certificate signing request when creating the certificate. Create the request and keep the private key in a local protected working folder. [Apple certificate instructions](https://developer.apple.com/help/account/certificates/create-developer-id-certificates/)

On a Mac, create the request in **Keychain Access → Certificate Assistant → Request a Certificate from a Certificate Authority** and save it to disk. Issue the Developer ID Application certificate from Apple's developer portal, import it into the same keychain, select the certificate with its matching private key, then export as **Personal Information Exchange (.p12)** with a dedicated export password.

## Configure GitHub notarization

Use **Settings → Environments → desktop-release**. Set `MAC_CSC_LINK` to the base64 P12 and `MAC_CSC_KEY_PASSWORD` to its export password. Choose one notarization method for that environment.

| Method                                             | Required secrets                                               |
| -------------------------------------------------- | -------------------------------------------------------------- |
| App Store Connect team key with App Manager access | `APPLE_API_KEY_BASE64`, `APPLE_API_KEY_ID`, `APPLE_API_ISSUER` |
| Apple account with two-factor authentication       | `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`     |

Use an app-specific password for the Apple account method. Keep the P12, private key, P8 and passwords out of the repository, command-line arguments, and logs. [Apple API keys](https://developer.apple.com/help/app-store-connect/get-started/app-store-connect-api/) · [Apple app-specific passwords](https://support.apple.com/en-us/102654)

## Verify and publish

1. In **Actions → Desktop verification and builds**, dispatch from `main` using `platform=mac`, `signed=true`, and `publish=false` to verify signing and notarization.
2. Check the installation and upgrade results for both architectures and the matching checksums. For public distribution, run with `publish=true` and the same platform and signing choices. Use the workflow's `release_run` input when publishing the verified artifacts from a specific successful run.
3. Verify the public GitHub release has the DMG and ZIP, checksums, and installation evidence. [GitHub Releases](https://github.com/jhoon-dev/pm-canvas/releases)
