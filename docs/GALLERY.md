# گالری زمرد آوا | Zomorod Ava Gallery

تصاویر از نسخهٔ واقعی 4.12.0-ava.1 با اطلاعات کاملاً آزمایشی گرفته شده‌اند. هیچ حساب واقعی یا آدرس خصوصی در تصاویر نیست. رنگ‌ها برای مقایسهٔ چیدمان‌ها یکسان‌اند و همچنان از پنل قابل تغییر هستند.

These are actual renders of the current application with synthetic account, traffic and configuration data only. The palette is shared across layouts for comparison and remains configurable.

[راهنمای فارسی](../README.md) · [English guide](../README.en.md) · [Design details](AVA-LAYOUTS.md)

## Original

| Desktop dark | Desktop light | Mobile dark |
| --- | --- | --- |
| [![Original desktop dark](../screenshots/gallery/original-desktop-dark.png)](../screenshots/gallery/original-desktop-dark.png) | [![Original desktop light](../screenshots/gallery/original-desktop-light.png)](../screenshots/gallery/original-desktop-light.png) | [![Original mobile dark](../screenshots/gallery/original-mobile-dark.png)](../screenshots/gallery/original-mobile-dark.png) |

## Neon

| Desktop dark | Desktop light | Mobile dark |
| --- | --- | --- |
| [![Neon desktop dark](../screenshots/gallery/neon-desktop-dark.png)](../screenshots/gallery/neon-desktop-dark.png) | [![Neon desktop light](../screenshots/gallery/neon-desktop-light.png)](../screenshots/gallery/neon-desktop-light.png) | [![Neon mobile dark](../screenshots/gallery/neon-mobile-dark.png)](../screenshots/gallery/neon-mobile-dark.png) |

## Atlas

| Desktop dark | Desktop light | Mobile dark |
| --- | --- | --- |
| [![Atlas desktop dark](../screenshots/gallery/atlas-desktop-dark.png)](../screenshots/gallery/atlas-desktop-dark.png) | [![Atlas desktop light](../screenshots/gallery/atlas-desktop-light.png)](../screenshots/gallery/atlas-desktop-light.png) | [![Atlas mobile dark](../screenshots/gallery/atlas-mobile-dark.png)](../screenshots/gallery/atlas-mobile-dark.png) |

## Glass

| Desktop dark | Desktop light | Mobile dark |
| --- | --- | --- |
| [![Glass desktop dark](../screenshots/gallery/glass-desktop-dark.png)](../screenshots/gallery/glass-desktop-dark.png) | [![Glass desktop light](../screenshots/gallery/glass-desktop-light.png)](../screenshots/gallery/glass-desktop-light.png) | [![Glass mobile dark](../screenshots/gallery/glass-mobile-dark.png)](../screenshots/gallery/glass-mobile-dark.png) |

## بازتولید تصاویر | Reproduce screenshots

```bash
bun install --frozen-lockfile
bun run build
python3 -m pip install jinja2
bunx playwright install chromium
python3 tests/render_preview.py
node tests/capture-gallery.mjs
```
