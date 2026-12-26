# 💎 Zomorod Ava

### A premium Emerald + Gold subscription experience for PasarGuard with `Zomorod · Special` controls

<p align="center">
  <img alt="Zomorod" src="https://img.shields.io/badge/Zomorod-Special-065f46?style=for-the-badge&labelColor=0b2f26">
  <img alt="PasarGuard" src="https://img.shields.io/badge/PasarGuard-Compatible-b8860b?style=for-the-badge&labelColor=3a2d09">
  <img alt="CI" src="https://github.com/soheil819/zomorod-pasarguard-ava/actions/workflows/ci.yml/badge.svg">
</p>

<p align="center">
  <a href="README.md">فارسی — Primary documentation</a> ·
  <a href="docs/ARCHITECTURE.md">Architecture</a>
</p>

Zomorod keeps the original subscription UI as the primary experience and adds a separate, persistent integration layer for PasarGuard. The dashboard integration provides a native-looking **Zomorod · Special** settings tab without introducing another management database.

## Ava 4.12.0-ava.3 Preview

This is a fork of [the original Zomorod template by PEDIHS](https://github.com/PEDIHS/zomorod-template). Credit for the original project and design remains with its upstream authors.

Four layouts: Original, Neon, Atlas and Glass, independent of reseller colors and light/dark mode. Detailed usage charts for 24 hours, 7, 30 and 90 days, time/node breakdowns and real account activity. PasarGuard 5.6.0's subscription API does not expose a live per-device roster. See [design and validation](docs/AVA-LAYOUTS.md).

### Quick install from the Ava fork

```bash
tmp=$(mktemp) && curl -fsSL https://raw.githubusercontent.com/soheil819/zomorod-pasarguard-ava/v4.12.0-ava.3-preview/install.sh -o "$tmp" && sudo bash "$tmp" --version v4.12.0-ava.3-preview --no-restart
```

Restart-free by default. This preview reports active only after template, dashboard loader and protected admin API checks pass. On a fresh install, pending_restart means the files are staged but native settings are not verified; restart PasarGuard at a suitable time (or explicitly replace `--no-restart` with `--restart` if a stack restart is acceptable), then run `sudo zomorod status`. Partial means staging did not finish. Tested with local fixtures, not a production deployment.

### Four final layouts — desktop

| Original | Neon |
| --- | --- |
| [![Original dark](screenshots/gallery/original-desktop-dark.png)](screenshots/gallery/original-desktop-dark.png) | [![Neon dark](screenshots/gallery/neon-desktop-dark.png)](screenshots/gallery/neon-desktop-dark.png) |

| Atlas | Glass |
| --- | --- |
| [![Atlas dark](screenshots/gallery/atlas-desktop-dark.png)](screenshots/gallery/atlas-desktop-dark.png) | [![Glass dark](screenshots/gallery/glass-desktop-dark.png)](screenshots/gallery/glass-desktop-dark.png) |

### Mobile previews

<p align="center">
<a href="screenshots/gallery/original-mobile-dark.png"><img src="screenshots/gallery/original-mobile-dark.png" alt="Original mobile" width="23%"></a>
<a href="screenshots/gallery/neon-mobile-dark.png"><img src="screenshots/gallery/neon-mobile-dark.png" alt="Neon mobile" width="23%"></a>
<a href="screenshots/gallery/atlas-mobile-dark.png"><img src="screenshots/gallery/atlas-mobile-dark.png" alt="Atlas mobile" width="23%"></a>
<a href="screenshots/gallery/glass-mobile-dark.png"><img src="screenshots/gallery/glass-mobile-dark.png" alt="Glass mobile" width="23%"></a>
</p>

Captured from the actual final build using synthetic accounts and traffic. Open the [full design gallery](docs/GALLERY.md) for full-size screenshots and light-mode variants.

## Upstream Pro 4.11 base

A redesigned subscription workspace with a desktop overview/connection split, mobile-first onboarding, searchable protocol filters, and explicit refresh/offline states. Custom reseller colors and light/dark modes remain supported.

Fixes include aggregation of multi-series traffic, UTF-8 VMess names, truthful account status, acknowledged clipboard actions, byte-safe QR limits, WireGuard newline injection, stale settings writes, reseller support-header inheritance, subscription-link visibility and custom-path PWA launches. Random synthetic latency values are removed; latency must be measured inside the VPN client.

**Compatibility target: official PasarGuard 5.6.0.** Automated tests inspect its API call contracts. This does not assert that every deployment, proxy or database combination has been integration-tested. The admin tab includes a read-only API contract report.

Validation: Node 24+, `bun install --frozen-lockfile`, `bun run test`, `bun run lint`, `bun run build`. Backend contract tests: `PASARGUARD_SOURCE=/path/to/panel-v5.6.0 python3 -m unittest discover -s tests -p 'test_backend.py' -v`.

Optional browser QA: install Python `jinja2`, run `bunx playwright install chromium`, `python3 tests/render_preview.py`, then `node tests/browser.mjs`. Screenshots are generated from synthetic data only. Runtime clients do not need Node.js or Python installed.

---


## 🛡️ Subscription dashboard

The main page focuses on the information users need immediately:

- account/service status
- total, used and remaining traffic
- usage percentage and remaining time
- quick connect action
- manual refresh
- responsive mobile-first layout
- independent Light / Dark / System theme support

---

## 📊 Usage, account details and announcements

Zomorod presents usage and account data in dedicated readable cards:

- remaining traffic visualizer
- used and total traffic
- expiration date and last connection
- usage chart with multiple time ranges
- native PasarGuard announcement
- optional Zomorod Special announcement treatment
- always-on or scheduled announcement windows

### Special announcement behavior

The Special announcement style is only applied when an actual PasarGuard announcement exists. In scheduled mode it is only visible inside the configured time windows. The Emerald + Gold highlight uses a subtle animated sweep/glow, and animation is automatically disabled for users with `prefers-reduced-motion`.

---

## 🔗 Subscription link and configurations

The connection section keeps the original template structure while allowing Zomorod to control visibility safely:

- dedicated subscription-link card
- copy and QR actions
- Copy All
- per-config protocol detection
- no fabricated latency measurements
- names, flags and server labels
- independent control for normal configuration visibility

### Real WireGuard rows only

Zomorod does not create a fake WireGuard card. WireGuard is displayed only when the user's actual subscription contains a `WireGuard / WG` link. That real WG item appears alongside VLESS and other protocols.

The base template already supports preparing and downloading a WireGuard `.conf` payload for real WG links. If no WG link exists in the subscription, nothing synthetic is shown.

---

## 📲 Recommended applications

Applications are read from PasarGuard's native subscription settings, so administrators do not need to hard-code app cards into the HTML.

- PasarGuard-defined applications
- native import URLs
- device-aware presentation
- independent Zomorod visibility control

---

## ⚙️ `Zomorod · Special`

Installation adds an English **Zomorod** tab with a small **Special** badge to PasarGuard Settings. It renders inside the normal Settings content area; it is not a popup or overlay.

There is no global "Runtime" master switch. Each feature is controlled independently.

### Zomorod controls

- store name
- normal configuration visibility
- WireGuard visibility
- ping visibility
- Applications visibility
- Special announcement visibility
- `Always / Scheduled` announcement mode
- multiple daily display times
- duration for each scheduled window

### Shared native PasarGuard settings

Zomorod reads and writes the existing `/api/settings` resource for native values such as:

```text
subscription.announce
subscription.announce_url
subscription.applications
subscription.allow_browser_config
subscription.manual_sub_request.links
subscription.manual_sub_request.wireguard
```

Zomorod-specific UI flags are stored as namespaced entries in `subscription.response_headers`, including:

```text
x-zomorod-store-name-b64
x-zomorod-show-configs
x-zomorod-show-wireguard
x-zomorod-show-ping
x-zomorod-show-apps
x-zomorod-show-announcement
x-zomorod-announcement-mode
x-zomorod-announcement-times
x-zomorod-announcement-duration
```

The UTF-8 store name is encoded as Base64 so it remains compatible with PasarGuard's response-header validation.

### Current defaults for new installs

| Feature | Default |
| --- | --- |
| Ping | ✅ On |
| Applications | ✅ On |
| Normal configurations | ⛔ Off |
| WireGuard | ⛔ Off |
| Special announcement | ⛔ Off |

Special features are intentionally opt-in, while normal non-invasive template behavior remains available by default.

---

## 🌗 Theme isolation from the PasarGuard dashboard

The subscription page and the PasarGuard admin dashboard can share the same origin, so using the generic `localStorage` key `theme` in both places can cause one UI to overwrite the other.

Zomorod now isolates subscription theme persistence under:

```text
zomorod-theme
```

The PasarGuard dashboard keeps using its own theme key. As a result, switching the subscription page to Light/Dark no longer resets the admin dashboard theme. The source build uses the scoped key directly, and the installer also isolates the repository prebuilt template before deployment.

---

## 🚀 Quick install

Run on an existing PasarGuard server:

```bash
tmp=$(mktemp) && curl -fsSL https://raw.githubusercontent.com/soheil819/zomorod-pasarguard-ava/v4.12.0-ava.3-preview/install.sh -o "$tmp" && sudo bash "$tmp" --version v4.12.0-ava.3-preview --no-restart
```

The installer resolves one immutable fork commit and stops if the revision cannot be verified. The multilingual prebuilt supports `--lang fa|en|ru|zh` to set the initial language without overriding a returning user's selection. Updates use the same fork: `sudo zomorod update`.

### Restart-free installation

No service restart is requested by default. On supported Docker deployments the subscription template and loader are hot-applied. New Python routes activate at the next appropriate panel restart. The explicit `--restart` option invokes PasarGuard's official CLI and may restart the entire stack; plan maintenance before using it.

Key paths:

```text
/opt/zomorod/
/opt/zomorod/plugin/zomorod-special.js
/opt/zomorod/plugin/zomorod-runtime.js
/opt/zomorod/plugin/integrate-dashboard.sh
/var/lib/pasarguard/templates/subscription/index.html
```

Existing template and `.env` files are backed up before replacement.

---

## 🔄 Update resilience

PasarGuard currently does not expose a formal third-party dashboard plugin API. Zomorod therefore uses a small self-healing loader for the Settings tab.

- integration files live outside the PasarGuard source tree under `/opt/zomorod`
- a systemd path watcher and timer re-check the generated dashboard build
- integration is idempotent
- no service restart/recreate is required
- major future PasarGuard DOM/router changes may still require a compatibility update

Manual reintegration:

```bash
sudo /opt/zomorod/plugin/integrate-dashboard.sh
```

Inspect watchers:

```bash
systemctl status zomorod-integrator.path
systemctl status zomorod-integrator.timer
```

---

## 🗑️ Uninstall

```bash
sudo zomorod uninstall
# Non-interactive automation (explicit consent required):
sudo zomorod uninstall --yes
```

The CLI requires explicit confirmation. It removes only Zomorod integration, watchers, and injected assets; it preserves PasarGuard accounts and databases as well as Zomorod user data and timestamped recovery backups. PasarGuard is restarted using its official CLI to unload the old routes.

---

## 🧪 Development

```bash
git clone https://github.com/soheil819/zomorod-pasarguard-ava.git
cd zomorod-pasarguard-ava
bun install --frozen-lockfile
bun run build
```

Syntax checks:

```bash
node --check plugin/zomorod-special.js
node --check plugin/zomorod-runtime.js
bash -n install.sh uninstall.sh plugin/integrate-dashboard.sh
```

## Project layout

```text
zomorod-pasarguard-ava/
├── src/                         # Subscription UI
├── plugin/
│   ├── zomorod-special.js       # PasarGuard Settings integration
│   ├── zomorod-runtime.js       # Subscription feature controls
│   └── integrate-dashboard.sh   # Self-healing loader
├── systemd/
├── prebuilt/
├── screenshots/                 # Documentation-ready Light/Dark previews
├── install.sh
├── uninstall.sh
├── README.md                    # Primary Persian documentation
└── README.en.md
```

## Security model

- no external Zomorod control server
- no second management database
- dashboard token is only reused for same-origin native `/api/settings` requests
- PasarGuard API permissions remain authoritative
- Zomorod-specific values are UI behavior flags, not a second credential store

## Brand palette

| Role | Color |
| --- | --- |
| Emerald Deep | `#065F46` |
| Emerald | `#047857` |
| Gold Accent | `#B8860B` |
| Dark Surface | `#0B1814` |

**Zomorod Template · Built for PasarGuard**
