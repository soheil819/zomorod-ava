# Ava layout styles

The existing Zomorod design remains the default. In PasarGuard Settings →
Zomorod → Theme Studio, the new layout selector offers Original, Neon,
Atlas and Glass. Select a layout and optionally choose either of the
existing palette colors or presets, then save. Layout and palette
are independent; the user's existing light/dark/system setting is unchanged.
The setting is per administrator, using the existing authenticated appearance
profile and subscription response header. Old clients can save their two
colors without resetting the chosen layout. Missing or invalid style headers
fall back to Original. No new runtime dependency or database migration.
The original prebuilt subscription HTML stays valid because the new style layer
is supplied by the existing runtime plugin; no new install-time file is needed.

Neon uses a restrained instrument grid and panoramic hero; Atlas uses flat
modular cards and a square gauge; Glass uses layered matte surfaces and
an opaque reduced-transparency fallback. All use Zomorod's existing palette
tokens. The visual pass uses Gemini Neon High and Unslop by Damir Sokolovsky
(https://github.com/heydamir/unslop), with synthetic screenshots for review.

## Local validation

- `node --experimental-strip-types --test tests/*.test.ts`
- `python3 -m unittest discover -s tests -p 'test_*.py' -v`
- Render synthetic fixture: `python3 tests/render_preview.py` after building
  or decompressing the existing prebuilt template into dist/index.html.
- `node tests/browser.mjs`: 4 layout styles × 2 modes × 6 palettes,
  320/390 px mobile, desktop layout geometry, RTL/LTR rendering, contrast,
  existing config/QR/share behavior and invalid-layout fallback.
- `node tests/appearance-browser.mjs`: synthetic Theme Studio preview,
  exact palette/layout save payload and reload, independent preset selection.

These tests do not alter any live PasarGuard installation.
