# Ava layout styles & usage-first subscription dashboard

The existing Zomorod design remains the default (`original`). In PasarGuard
Settings → Zomorod → Theme Studio, the layout selector offers Original, Neon,
Atlas and Glass. Select a layout and optionally choose either of the existing
palette colors or presets, then save. Layout and palette are independent; the
user's existing light/dark/system setting and all 4 languages (Persian RTL,
English, Russian, Chinese) remain preserved.

The setting is per administrator, using the existing authenticated appearance
profile and `x-zomorod-theme-layout` subscription response header. Old clients
can save their two colors without resetting the chosen layout. Missing or
invalid style headers fall back to Original.

## Usage-first dashboard hierarchy

The subscription dashboard prioritizes real account telemetry on both mobile
and desktop:

- **Account overview & meter:** Remaining quota, used/quota progress bar,
  usage percentage dial, expiry countdown, and status badge.
- **4-metric usage summary:** Current cycle usage, plan quota with reset
  strategy (`no_reset`, `day`, `week`, `month`, `year`), expiry date/countdown,
  and lifetime cumulative usage (with prior-cycle delta when applicable).
- **Traffic history & detailed breakdown (`/usage`):** Time filters (`24h`,
  `7d`, `30d`, `90d`), full-width responsive chart, separate detailed totals
  strip (selected period total, active average, peak interval, active
  intervals), plus interval breakdown and per-node share when `/usage` returns
  multiple node series.
- **Devices & session status (PasarGuard v5.6.0 capability audit):**
  - PasarGuard v5.6.0's public subscription-token endpoints (`/{token}/info`,
    `/{token}/raw`, `/{token}/usage`, `/{token}/apps`) expose account-level
    `online_at` only; they do **not** return individual connected devices,
    active VPN tunnel counts, or registered HWID rosters.
  - Zomorod never fabricates devices, never conflates HTTP subscription fetches
    (`User-Agent`) with active VPN sessions, never uses raw IP addresses as
    device identity, and performs no device fingerprinting or extra telemetry.
  - The Devices & Sessions section therefore displays the authoritative
    account-level last activity (`online_at`) alongside an explicit, localized
    notice that per-device live session lists are unavailable from this
    PasarGuard subscription endpoint. If a future authoritative backend returns
    a privacy-minimized `devices` list on `/info`, only validated non-IP /
    non-UA registered entries are rendered and labeled strictly as registered
    devices.

## Ava layout architectures

All three Ava styles consume only Zomorod's existing palette tokens:

- **Neon:** Precision telemetry console — subtle 24px technical grid canvas,
  crisp `4px` corners, single restrained `--primary` edge accent (no glows),
  Hero + 2×2 KPI matrix top row, wide traffic chart + breakdown beside devices
  and details, and a 2-column compact server configuration grid on desktop.
- **Atlas:** Flat modular Swiss dossier — zero shadows, seamless hairline-joined
  4-column KPI ribbon across the top, `360px` account dossier rail (with
  rounded-square gauge, devices, details) aligned to a wide usage chart +
  flat borderless divider-line configuration directory.
- **Glass:** Calm layered frosted material — stepped tonal backdrop, smoked
  frosted hero + 2×2 frosted metrics paired directly beside the frosted traffic
  chart above the fold, true `backdrop-filter: blur(22px) saturate(140%)` with
  top specular highlight, nested radii (`28px` / `20px` / `14px` / `10px`), and
  an opaque `@media (prefers-reduced-transparency: reduce)` fallback.

Visual design pass guided by Unslop by Damir Sokolovsky
(https://github.com/heydamir/unslop).

## Local validation

- `npm run build && npm run lint` (and refresh `prebuilt/` from `dist/index.html`)
- `node --experimental-strip-types --test tests/*.test.ts`
- `python3 -m unittest discover -s tests -p 'test_*.py' -v`
- Render synthetic fixture: `python3 tests/render_preview.py`
- `node tests/browser.mjs`: 4 layout styles × 2 modes × 6 palettes, 320/390 px
  mobile, desktop 4-geometry layout & non-overlap verification, WCAG contrast,
  time filters & usage breakdown, truthful device-unavailable state, RTL/LTR
  rendering, existing config/QR/share behavior and invalid-layout fallback.
- `node tests/appearance-browser.mjs`: synthetic Theme Studio preview, exact
  palette/layout save payload and reload, independent preset selection.

These tests use synthetic data only and do not alter any live PasarGuard
installation.
