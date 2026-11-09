# چک‌لیست سئوی فنی و محتوایی

وضعیت‌ها: `[ ]` انجام‌نشده، `[x]` انجام‌شده. در مرحله ۵ نهایی می‌شود.

## ۱. ایندکس و رندر

- [ ] هر صفحه عمومی HTML کامل و قابل ایندکس در سرور رندر می‌شود (SSG/ISR).
- [ ] محتوای اصلی بدون نیاز به اجرای JS در DOM اولیه است.
- [ ] `robots.txt` با `Allow: /` و `Disallow: /admin`, `/api` و ارجاع به sitemap.
- [ ] `sitemap.xml` داینامیک شامل articles، services، categories، pages؛ فقط URLهای 200 و بدون noindex.
- [ ] `lastModified` واقعی در sitemap از `updatedAt`.
- [ ] ۴۰۴ واقعی برای اسلاگ نامعتبر (status 404 نه soft-404).
- [ ] ریدایرکت ۳۰۱ برای اسلاگ‌های تغییرکرده و لینک‌های قدیمی.
- [ ] هیچ صفحه تکراری بدون canonical (pagination، فیلترها، پارامترهای UTM).
- [ ] `trailingSlash` و `www` یکسان‌سازی شود (انتخاب: بدون trailing slash، دامنه بدون www با ریدایرکت).
- [ ] `noindex` برای پیش‌نمایش پیش‌نویس‌ها و جستجوی داخلی.

## ۲. متادیتا

- [ ] هر صفحه `title` یکتا (۵۰–۶۰ کاراکتر) با template سراسری `%s | شهرخدمات`.
- [ ] `description` یکتا (۱۲۰–۱۶۰ کاراکتر) و ترغیب‌کننده.
- [ ] `canonical` مطلق با دامنه HTTPS.
- [ ] Open Graph کامل: `og:type`, `og:title`, `og:description`, `og:url`, `og:image` (1200×630), `og:locale=fa_IR`, `og:site_name`.
- [ ] Twitter Card از نوع `summary_large_image`.
- [ ] `alternates` / `lang` مناسب (fa-IR) و `dir=rtl`.
- [ ] Favicon، apple-touch-icon، manifest.
- [ ] favicon و OG از تنظیمات سایت، نه هاردکد.

## ۳. داده ساختاریافته (JSON-LD)

- [ ] `Organization` سراسری: name، url، logo، sameAs، contactPoint.
- [ ] `WebSite` + `SearchAction` در صفحه اصلی.
- [ ] `BreadcrumbList` در همه صفحات داخلی.
- [ ] `Article` در مقالات: headline، image، datePublished، dateModified، author (`Person`)، publisher.
- [ ] `Service` در صفحات خدمت: name، description، areaServed، provider، offers (در صورت وجود قیمت).
- [ ] `FAQPage` روی FAQ هر خدمت/مقاله دارای پرسش واقعی.
- [ ] `LocalBusiness` در صفحه تماس/فوتر در صورت آدرس فیزیکی واقعی.
- [ ] اعتبارسنجی با Rich Results Test و Schema Markup Validator؛ بدون خطا و بدون داده جعلی.

## ۴. ساختار و لینک داخلی

- [ ] یک `h1` در هر صفحه؛ سلسله‌مراتب h2/h3 منطقی.
- [ ] متن لینک توصیفی (نه «اینجا کلیک کنید»).
- [ ] breadcrumb بصری + ساختاریافته.
- [ ] لینک مقالات مرتبط، خدمات مرتبط، دسته‌بندی، صفحه تماس.
- [ ] محتوای یتیم (بدون لینک ورودی) صفر؛ هر خدمت از صفحه اصلی و فوتر لینک دارد.
- [ ] URL خوانا، کوتاه، پایدار و قابل ویرایش فقط توسط ادمین.

## ۵. تصاویر و رسانه

- [ ] همه تصاویر `next/image` با `width`/`height` یا `fill` + container نسبت‌دار.
- [ ] فرمت‌های مدرن (AVIF/WebP) و سایزبندهای مناسب.
- [ ] `alt` معنادار اجباری در پنل؛ تصاویر تزئینی `alt=""`.
- [ ] lazy loading پیش‌فرض؛ تصویر LCP با `priority`.
- [ ] حجم تصویر کاور < 200KB پس از بهینه‌سازی.
- [ ] نام فایل امن و بدون کاراکتر خطرناک.

## ۶. عملکرد و Core Web Vitals

- [ ] LCP < 2.5s (موبایل، 4G شبیه‌سازی‌شده).
- [ ] INP < 200ms؛ CLS < 0.1.
- [ ] فونت لوکال با `display: swap` و subset فارسی.
- [ ] هیچ CSS/JS مسدودکننده از CDN.
- [ ] استفاده از `next/font` و `next/image`؛ بدون layout shift.
- [ ] حذف کامپوننت‌های کلاینتی غیرضروری؛ بررسی bundle.
- [ ] کش HTTP مناسب برای فایل‌های استاتیک و آپلودها.
- [ ] Preconnect/DNS-prefetch فقط برای دامنه‌های لازم.

## ۷. امنیت (اثر مستقیم بر اعتماد و سئو)

- [ ] HTTPS اجباری + HSTS.
- [ ] هدرهای `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`/`frame-ancestors`, `Permissions-Policy`.
- [ ] CSP سازگار با Next (nonce در صورت نیاز).
- [ ] sanitize HTML ادیتور در سرور.
- [ ] rate limit روی فرم تماس و ورود ادمین.
- [ ] پنل مدیریت با noindex و robots disallow.

## ۸. محتوا و سئوی داخلی

- [ ] عنوان و توضیح هر خدمت شامل کلمه کلیدی محلی («در شهر شما»/نام شهر).
- [ ] هر مقاله حداقل ۶۰۰ کلمه معنادار، ساختار عنوان‌دار، فهرست مطالب.
- [ ] تاریخ انتشار و به‌روزرسانی نمایش داده و در JSON-LD باشد.
- [ ] نویسنده مشخص در مقاله (E-E-A-T).
- [ ] صفحه درباره ما با اطلاعات واقعی کسب‌وکار و راه‌های تماس.
- [ ] بدون محتوای تکراری بین خدمات؛ هر خدمت مزایا/مراحل/FAQ اختصاصی.

## ۹. پایش

- [ ] Google Search Console متصل و sitemap ثبت شود.
- [ ] Google Analytics/Plausible اختیاری از تنظیمات سایت.
- [ ] گزارش ماهانه: ایندکس، CTR، صفحات ۴۰۴، CWV.
- [ ] `noindex` staging در محیط غیرپروداکشن (env flag).

## ۱۰. چندزبانه (خارج از فاز اول)

- [ ] ساختار `hreflang` در صورت افزودن زبان دوم.
- [ ] مسیرهای `/en/...` و metadata مستقل.
