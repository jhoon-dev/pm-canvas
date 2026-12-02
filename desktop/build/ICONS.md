# PM Canvas icon source

`build/icon-source.svg` is the original PM Canvas artwork: a single canvas background,
a P project spine and two staggered schedule bars.

The generator renders the vector to the opaque 1024px `icon-source.png` master,
then derives all platform icons from it. Windows ICO, Microsoft Store tiles,
macOS, legacy Android, and web and in-app icons use transparent corners with
Font V's radius of 22% of the artwork width. The macOS icon uses an 8% inset
on each side. The iOS icon uses the opaque master for system masking, and
Android adaptive icons use the launcher mask. `build/icon-settings.json` defines
the artwork and Android adaptive background color, `#38475b`.

The Windows ICO includes 16, 20, 24, 32, 40, 48, 64, 128 and 256px PNG frames.
Store tiles use the same rounded artwork at 50, 150 and 44px and a transparent
MSIX tile background.

Run `npm run prepare:icons` at the repository root to regenerate all platforms.
Run `npm run verify:icons` to verify dimensions, opacity, background colors,
ICO frames and shared source copies. Add `-- --preview` for a comparison image.
The desktop-only generator updates desktop outputs from the same vector.

Copyright (c) 2026 PM Canvas contributors. Original project artwork.
The old Electron artwork is no longer used; historical Electron license files
remain preserved in the repository.
