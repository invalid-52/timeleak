# TIMELEAK · RHLIVERSE — Antigravity redevelopment kit

This kit accompanies the original Time Waste Calculator project archive. It contains an implementation directive, original editable SVG assets, selected PNG raster previews, and desktop/mobile concept images. It is not a built web application and contains no upstream source code. The visuals show illustrative sample data, not real user usage.

## Use with Antigravity
1. Extract the original `time-waste-calculator-main.zip` into a working project directory. Avoid carrying `node_modules` into a new source repository; install dependencies from the manifest/lockfile.
2. Extract this kit beside or inside the working project as `timeleak-kit/`. Open the project in Antigravity and grant access to both folders.
3. Paste the contents of `ANTIGRAVITY-MASTER-PROMPT.md`, or ask Antigravity to read and execute it in full. Point it at the visual references and asset manifest.
4. Ask the agent to implement P0 first, then P1, test and inspect the actual site. P2 is optional. Do not treat the supplied design images as working UI.

## Files
- `assets/`: original vector artwork; SVGs are preferred runtime assets, PNGs supplied for previews/OG use.
- `reference/`: desktop and mobile static visual concepts, SVG sources + PNG previews.
- `ASSET-MANIFEST.json`: intended placements, sizes and usage rules.
- `DESIGN-TOKENS.json`: proposed palette and UI tokens.

Artwork is procedurally drawn original SVG geometry. No stock images or downloaded third-party artwork/font files are included. SVG references use system font fallbacks. The original archive had a creator credit and no visible LICENSE file; verify reuse rights before distributing a derivative and preserve applicable attribution. This kit only supplies new design materials and instructions.
