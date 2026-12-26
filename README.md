<div dir="rtl" align="right">

# 💎 زمرد آوا — Zomorod Ava

### تجربه اشتراک حرفه‌ای برای PasarGuard با رابط Emerald + Gold و کنترل‌های `Zomorod · Special`

<p align="center">
  <img alt="Zomorod" src="https://img.shields.io/badge/Zomorod-Special-065f46?style=for-the-badge&labelColor=0b2f26">
  <img alt="PasarGuard" src="https://img.shields.io/badge/PasarGuard-Compatible-b8860b?style=for-the-badge&labelColor=3a2d09">
  <img alt="Persian First" src="https://img.shields.io/badge/Language-فارسی-047857?style=for-the-badge">
  <img alt="CI" src="https://github.com/soheil819/zomorod-pasarguard-ava/actions/workflows/ci.yml/badge.svg">
</p>

<p align="center">
  <strong>ظاهر اصلی زمرد حفظ می‌شود؛ Integration فقط قابلیت اضافه می‌کند.</strong><br>
  صفحه اشتراک، تنظیمات Special و تنظیمات Native پاسارگارد بدون دیتابیس مدیریتی دوم کنار هم کار می‌کنند.
</p>

<p align="center">
  <a href="README.en.md">English documentation</a> ·
  <a href="docs/ARCHITECTURE.md">معماری افزونه</a>
</p>

---

## پیش‌نمایش Ava 4.12.0-ava.3

این پروژه فورک [زمرد اصلی (PEDIHS/zomorod-template)](https://github.com/PEDIHS/zomorod-template) است و اعتبار طراحی و توسعهٔ پایه متعلق به سازندگان پروژهٔ اصلی است.

- سه چیدمان Neon، Atlas و Glass در کنار Original؛ رنگ‌های انتخابی پنل و حالت روشن/تیره مستقل‌اند.
- نمودار ۲۴ ساعت، ۷، ۳۰ و ۹۰ روزه، تفکیک مصرف بر اساس بازه و سرور و جزئیات حجم واقعی.
- نمایش آخرین فعالیت حساب؛ نسخهٔ 5.6.0 پاسارگارد فهرست نشست‌های زندهٔ دستگاه‌ها را از API اشتراک ارائه نمی‌دهد.
- رابط واکنش‌گرا و اصلاح فضای خالی و تراز دایرهٔ مصرف. [جزئیات و تست‌ها](docs/AVA-LAYOUTS.md).

### نصب سریع از فورک آوا

<div dir="ltr" align="left">

```bash
tmp=$(mktemp) && curl -fsSL https://raw.githubusercontent.com/soheil819/zomorod-pasarguard-ava/v4.12.0-ava.3-preview/install.sh -o "$tmp" && sudo bash "$tmp" --version v4.12.0-ava.3-preview --no-restart
```

</div>

پیش‌فرض بدون ری‌استارت. این نسخه فقط وقتی ادغام قالب، داشبورد و APIهای محافظت‌شدهٔ ادمین را تأیید کند، نصب را فعال اعلام می‌کند. در نصب تازه، اگر وضعیت pending_restart بود، در زمان مناسب پنل پاسارگارد را ری‌استارت کنید (یا در نصب اولیه با اطلاع از قطع احتمالی، گزینهٔ `--restart` را جایگزین `--no-restart` کنید). سپس با `sudo zomorod status` بررسی کنید. اگر partial بود، نصب ناقص است؛ نسخهٔ پایدار قبلی و دادهٔ کاربران تغییر نمی‌کنند. این پیش‌نمایش روی نمونه‌های محلی تست شده، نه سرور تولید.

### پیش‌نمایش چهار طرح نهایی — دسکتاپ

| Original | Neon |
| --- | --- |
| [![Original dark](screenshots/gallery/original-desktop-dark.png)](screenshots/gallery/original-desktop-dark.png) | [![Neon dark](screenshots/gallery/neon-desktop-dark.png)](screenshots/gallery/neon-desktop-dark.png) |

| Atlas | Glass |
| --- | --- |
| [![Atlas dark](screenshots/gallery/atlas-desktop-dark.png)](screenshots/gallery/atlas-desktop-dark.png) | [![Glass dark](screenshots/gallery/glass-desktop-dark.png)](screenshots/gallery/glass-desktop-dark.png) |

### پیش‌نمایش موبایل

<p align="center">
<a href="screenshots/gallery/original-mobile-dark.png"><img src="screenshots/gallery/original-mobile-dark.png" alt="Original mobile" width="23%"></a>
<a href="screenshots/gallery/neon-mobile-dark.png"><img src="screenshots/gallery/neon-mobile-dark.png" alt="Neon mobile" width="23%"></a>
<a href="screenshots/gallery/atlas-mobile-dark.png"><img src="screenshots/gallery/atlas-mobile-dark.png" alt="Atlas mobile" width="23%"></a>
<a href="screenshots/gallery/glass-mobile-dark.png"><img src="screenshots/gallery/glass-mobile-dark.png" alt="Glass mobile" width="23%"></a>
</p>

تمام تصاویر از اجرای واقعی نسخهٔ نهایی با حساب و ترافیک نمونه گرفته شده‌اند. برای تصاویر تمام‌اندازه و حالت روشن، [گالری کامل طراحی‌ها](docs/GALLERY.md) را باز کنید.

## پایهٔ upstream: Pro 4.11.1

در اصلاح تکمیلی 4.11.1، Loader تب تنظیمات در پنل مالک و نماینده بعد از ری‌استارت و آپدیت بدون ایجاد تگ تکراری بازسازی می‌شود؛ همچنین مسیرهای SPA باعث تازه‌سازی دسترسی می‌شوند و سرویس بازبینی ادغام پس از بوت با فاصله کوتاه‌تری اجرا می‌شود. تست عملی روی نصب‌های زنده متفاوت هنوز لازم است.

این نسخه صفحهٔ اشتراک را به یک فضای کاری تازه با نمای دو ستونهٔ دسکتاپ، چیدمان اختصاصی موبایل، کارت خلاصهٔ سرویس و راهنمای سه‌مرحله‌ای اتصال تبدیل می‌کند. رنگ‌های اختصاصی فروشنده و حالت روشن/تاریک همچنان پشتیبانی می‌شوند.

- جست‌وجوی کانفیگ با نام و سرور و فیلتر پروتکل
- نمایش وضعیت واقعی حساب، زمان آخرین دریافت اطلاعات و هشدار اطلاعات قدیمی در قطع ارتباط
- جمع‌کردن تمام سری‌های مصرف، به‌جای نمایش فقط اولین سری
- کپی با تأیید واقعی، QR امن برای متن UTF-8 و رفع اشکال نام‌های فارسی VMess
- حفظ لینک اشتراک حتی وقتی نمایش کانفیگ خام غیرفعال است
- رفع ارث‌بری ناخواستهٔ لینک پشتیبانی مالک در پروفایل اختصاصی فروشنده
- گزارش قراردادهای API و نسخه‌ها در تب مدیریت زمرد
- اصلاح مسیر PWA برای Subscription Path سفارشی و جلوگیری از خروج Manifest از محدودهٔ اشتراک

**هدف سازگاری: PasarGuard 5.6.0.** قراردادهای API در برابر سورس رسمی همین نسخه بررسی می‌شوند. این بررسی جایگزین آزمون نصب روی تمام ترکیب‌های سیستم‌عامل، دیتابیس و reverse proxy نیست.

پینگ تصادفی حذف شده است. مرورگر نمی‌تواند تأخیر واقعی تونل VPN را اندازه‌گیری کند؛ به‌جای عدد ساختگی، علامت «—» و توضیح آزمایش در برنامهٔ VPN نمایش داده می‌شود.

### بررسی نسخه پیش از انتشار

<div dir="ltr" align="left">

```bash
bun install --frozen-lockfile
bun run test
bun run lint
bun run build
PASARGUARD_SOURCE=/path/to/panel-v5.6.0 python3 -m unittest discover -s tests -p 'test_backend.py' -v
```

</div>

تست مرورگر با دادهٔ ساختگی و بدون حساب واقعی اجرا می‌شود:

<div dir="ltr" align="left">

```bash
python3 -m pip install jinja2
bunx playwright install chromium
python3 tests/render_preview.py
node tests/browser.mjs
```

</div>

حداقل Node.js برای تست‌های TypeScript نسخهٔ ۲۴ است. خروجی قابل نصب همچنان یک HTML مستقل است و مرورگر کاربر به Node.js نیاز ندارد.

---


## 🛡️ داشبورد اشتراک

صفحه اصلی برای نمایش سریع وضعیت سرویس طراحی شده است؛ بدون شلوغی و با تمرکز روی اطلاعاتی که کاربر واقعاً نیاز دارد.

- وضعیت فعال، محدود، منقضی و سایر وضعیت‌های PasarGuard
- حجم کل، مصرف‌شده و باقی‌مانده
- درصد مصرف و زمان باقی‌مانده
- Quick Connect برای رفتن مستقیم به کانفیگ‌ها
- Refresh اطلاعات
- طراحی Responsive و Mobile-first
- پشتیبانی مستقل از Light / Dark / System

---

## 📊 مصرف، اطلاعات حساب و اعلان

زمرد جزئیات مصرف و وضعیت حساب را در کارت‌های جدا و خوانا نمایش می‌دهد.

- Remaining Traffic با نمایش بصری حجم باقی‌مانده
- حجم مصرف‌شده و حجم کل
- تاریخ انقضا و آخرین اتصال
- نمودار مصرف در بازه‌های زمانی مختلف
- اعلان Native پاسارگارد
- حالت اعلان Special با Accent زمردی/طلایی و انیمیشن چشمگیر
- امکان نمایش دائمی یا زمان‌بندی‌شده اعلان در چند ساعت مختلف روز

### اعلان Special

وقتی گزینه Announcement در Zomorod فعال باشد، اعلان فقط زمانی Special می‌شود که **واقعاً متن اعلان در PasarGuard وجود داشته باشد**. در حالت Scheduled نیز فقط داخل بازه‌های تعریف‌شده نمایش داده می‌شود.

انیمیشن اعلان برای کاربرانی که `prefers-reduced-motion` دارند به‌صورت خودکار غیرفعال می‌شود.

---

## 🔗 لینک اشتراک و کانفیگ‌ها

بخش Connection Links همان ساختار اصلی تمپلیت را نگه می‌دارد و قابلیت‌های زمرد روی آن به‌صورت کنترل‌شده اعمال می‌شوند.

- کارت مستقل Subscription Link
- Copy و QR Code
- Copy All
- تشخیص پروتکل هر کانفیگ
- Ping نمایشی برای هر سرور
- نمایش نام و Flag سرورها
- کنترل مستقل نمایش کانفیگ‌های معمولی

### WireGuard واقعی، نه کارت ساختگی

WireGuard فقط در صورتی نمایش داده می‌شود که داخل Subscription کاربر واقعاً یک لینک `WireGuard / WG` وجود داشته باشد. در این حالت همان کانفیگ در کنار VLESS و سایر کانفیگ‌ها قرار می‌گیرد.

Template اصلی برای WireGuard قابلیت دریافت محتوای Native و دانلود فایل `.conf` را دارد. اگر WG داخل Subscription وجود نداشته باشد، زمرد هیچ کارت یا کانفیگ مصنوعی ایجاد نمی‌کند.

---

## 📲 اپلیکیشن‌های پیشنهادی

Applications از تنظیمات خود PasarGuard خوانده می‌شوند و در صفحه اشتراک نمایش داده می‌شوند. بنابراین برای اضافه یا حذف ابزارهای Android، iOS یا Desktop نیازی به ویرایش دستی HTML نیست.

- Apps تعریف‌شده در PasarGuard
- Import URLهای Native
- نمایش متناسب با دستگاه
- امکان روشن/خاموش کردن نمایش Apps از Zomorod

---

## ⚙️ `Zomorod · Special`

بعد از نصب، یک Tab انگلیسی با Badge کوچک `Special` در صفحه Settings پاسارگارد اضافه می‌شود. این بخش **Popup یا Overlay مستقل نیست** و داخل همان ناحیه Settings کار می‌کند.

Master Toggle با نام Runtime وجود ندارد؛ هر قابلیت به‌صورت مستقل کنترل می‌شود.

### تنظیمات Zomorod

- نام فروشگاه
- نمایش کانفیگ‌های معمولی
- نمایش WireGuard
- نمایش Ping
- نمایش Applications
- نمایش Announcement Special
- حالت `Always / Scheduled` برای اعلان
- چند ساعت نمایش در روز
- مدت فعال بودن هر نوبت اعلان

### تنظیمات مشترک Native PasarGuard

- `Allow browser config`
- فرمت Native `links`
- فرمت Native `wireguard`
- متن Announcement
- Announcement URL
- Applications

این موارد در تنظیمات خود PasarGuard ذخیره می‌شوند؛ Zomorod برای آن‌ها دیتابیس دوم ایجاد نمی‌کند.

### Defaultهای فعلی

| قابلیت | پیش‌فرض |
|---|---|
| Ping | ✅ روشن |
| Applications | ✅ روشن |
| کانفیگ‌های معمولی | ✅ روشن |
| WireGuard | ⛔ خاموش |
| Announcement Special | ⛔ خاموش |

کانفیگ‌های معمولی روی نصب جدید به‌صورت پیش‌فرض نمایش داده می‌شوند؛ قابلیت‌های اختیاری مانند WireGuard و Announcement Special همچنان از تنظیمات Zomorod قابل کنترل هستند.

---

## 🌗 تم مستقل از Dashboard پاسارگارد

Zomorod دیگر Local Storage مربوط به Theme پنل PasarGuard را لمس نمی‌کند.

- Dashboard پاسارگارد کلید Theme خودش را نگه می‌دارد.
- Subscription Template از کلید مستقل `zomorod-theme` استفاده می‌کند.
- تغییر Light/Dark در صفحه اشتراک نباید Theme پنل مدیریت را Reset کند.
- Tab تنظیمات Zomorod فقط از Theme فعلی Dashboard تبعیت می‌کند و آن را تغییر نمی‌دهد.

این جداسازی هم در Build جدید Template و هم در Installer برای Prebuilt فارسی اعمال شده است.

---

## 🚀 نصب

دستور تک‌خطی نصب روی سرور دارای PasarGuard، از فورک زمرد آوا:

<div dir="ltr" align="left">

```bash
tmp=$(mktemp) && curl -fsSL https://raw.githubusercontent.com/soheil819/zomorod-pasarguard-ava/v4.12.0-ava.3-preview/install.sh -o "$tmp" && sudo bash "$tmp" --version v4.12.0-ava.3-preview --no-restart
```

</div>

این دستور ابتدا فایل را دانلود می‌کند و فقط در صورت دانلود موفق اجرا می‌کند. نصب از یک Commit ثابت فورک انجام می‌شود؛ اگر SHA مشخص نشود، نصب متوقف می‌شود.

همهٔ زبان‌ها در یک HTML مستقل موجودند؛ با افزودن `--lang en` (یا `fa`، `ru`، `zh`) زبان پیش‌فرض نصب تعیین می‌شود. انتخاب قبلی کاربر در مرورگر حفظ می‌شود.

### نصب بدون ری‌استارت

پیش‌فرض نصب و آپدیت، بدون ری‌استارت است. فایل‌ها و تنظیمات موجود پشتیبان‌گیری می‌شوند. در Docker سازگار، رابط اشتراک و Loader به‌صورت زنده اعمال می‌شوند؛ Routeهای Python جدید پس از Restart مناسب پنل در زمان نگهداری فعال می‌شوند. گزینهٔ صریح `--restart` از CLI رسمی پاسارگارد استفاده می‌کند و بسته به نسخه ممکن است کل Stack را ری‌استارت کند؛ روی سرور عملیاتی بدون برنامه‌ریزی استفاده نکنید.

---

## ♻️ بروزرسانی

بعد از اولین نصب، روش رسمی بروزرسانی این است:

<div dir="ltr" align="left">

```bash
sudo zomorod update
```

</div>

به‌روزرسان ابتدا شناسهٔ دقیق آخرین نسخه را از شاخهٔ اصلی فورک زمرد آوا دریافت می‌کند و سپس فایل‌های همان نسخه را نصب می‌کند. به این ترتیب فایل‌های چند نسخه با هم مخلوط نمی‌شوند.

برای حذف امن افزونه (بدون حذف حساب‌ها، اشتراک‌ها و اطلاعات کاربران پاسارگارد):

<div dir="ltr" align="left">

```bash
sudo zomorod uninstall
```

</div>

دستور بالا تأیید صریح می‌خواهد. فایل‌های پشتیبان و اطلاعات تنظیمات زمرد حفظ می‌شوند و فقط اجزای نصب‌شدهٔ زمرد حذف خواهند شد.

برای بررسی نسخه و وضعیت نصب:

<div dir="ltr" align="left">

```bash
zomorod version
zomorod status
```

</div>

اگر ابزار خط فرمان زمرد روی نصب قدیمی وجود ندارد، یک بار دستور بخش «نصب» را اجرا کنید. این کار ابزار خط فرمان را در مسیر زیر ایجاد می‌کند:

<div dir="ltr" align="left">

```text
/usr/local/bin/zomorod
```

</div>

---

## 📂 مسیرهای اصلی

<div dir="ltr" align="left">

```text
/opt/zomorod/
/opt/zomorod/plugin/zomorod-special.js
/opt/zomorod/plugin/zomorod-runtime.js
/opt/zomorod/plugin/integrate-dashboard.sh
/opt/zomorod/backend/zomorod_admin_subscriptions.py
/usr/local/bin/zomorod
/var/lib/pasarguard/templates/subscription/index.html
/var/lib/pasarguard/zomorod/admin-subscriptions.json
```

</div>

---

## 🧩 پایداری Integration

PasarGuard در حال حاضر Plugin API رسمی برای ثبت Tab شخص ثالث در Dashboard ندارد؛ بنابراین Zomorod از Integration محدود و self-healing استفاده می‌کند.

- Loader فقط در Settings Tab Bar فعالیت می‌کند.
- از تغییر Header و Skin عمومی Dashboard اجتناب می‌شود.
- MutationObserver به‌صورت idempotent و با `requestAnimationFrame` کنترل می‌شود.
- درخواست Settings دارای timeout است تا صفحه روی Loading بی‌نهایت نماند.
- Path/Timer بعد از Update پنل Integration را دوباره بررسی می‌کنند.
- Restart برای Routeهای جدید باید در زمان نگهداری برنامه‌ریزی شود؛ گزینهٔ صریح CLI ممکن است کل Stack را راه‌اندازی مجدد کند.

---

## 🔐 امنیت و Fail-safe

- Management Backend جدا وجود ندارد.
- درخواست تنظیمات same-origin به `/api/settings` انجام می‌شود.
- نام UTF-8 فروشگاه به‌صورت Base64 در Header اختصاصی Zomorod ذخیره می‌شود تا محدودیت Headerهای HTTP رعایت شود.
- اگر Runtime نتواند تنظیمات Subscription را دریافت کند، تغییرات Special اعمال نمی‌شوند و UI اصلی Template در اولویت می‌ماند.
- WireGuard جعلی تولید نمی‌شود؛ فقط لینک واقعی Subscription نمایش داده می‌شود.

---

## سازگاری

Zomorod برای ساختار فعلی PasarGuard طراحی و تست می‌شود. چون Dashboard هنوز API رسمی Third-party Plugin ندارد، تغییرات عمده آینده در DOM یا Router پاسارگارد ممکن است نیاز به بروزرسانی Integration داشته باشند.

</div>