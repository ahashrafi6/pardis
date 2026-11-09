# نقشه اجرای مرحله‌ای

هر مرحله: کارها → معیار پذیرش → کامیت. شروع هر مرحله نیاز به تایید کاربر دارد.
تخمین‌ها نسبی‌اند و برای یک توسعه‌دهنده است.

---

## مرحله ۰ — بوت‌استرپ پروژه

**کارها**

- `git init` و ساخت `.gitignore` (node_modules، `.next`، `.env*`، uploads، لاگ‌ها)
- انتقال `index.html` به `docs/reference/legacy-index.html` به‌عنوان مرجع UI
- ساخت پروژه Next.js (App Router) + TypeScript + ESLint + Prettier
- نصب و تنظیم Tailwind CSS + توکن‌های برند از فایل فعلی (`brand.orange`, `brand.navy`, `brand.blue`, `brand.pale`, سایه‌ها)
- فونت Vazirmatn به‌صورت لوکال با `next/font/local` (بدون CDN گوگل)
- `app/layout.tsx` با `lang="fa" dir="rtl"`، متادیتای پایه، `viewport`
- ساختار پوشه‌ها طبق `02-architecture.md`
- کامپوننت‌های مشترک: Header، MobileMenu، Footer، BackToTop، SectionTitle، Container
- بازسازی کامل صفحه اصلی با همان ظاهر و محتوای فعلی، اما داده از فایل‌های mock/ثابت (هنوز DB ندارد)
- جایگزینی آیکون‌های Lucide CDN با `lucide-react`
- صفحه ۴۰۴ سفارشی

**معیار پذیرش**

- `npm run dev` بدون خطا؛ صفحه اصلی در دسکتاپ و موبایل با فایل مرجع مطابقت بصری دارد.
- HTML سمانتیک، بدون `use client` غیرضروری؛ Header/Footer سرور کامپوننت.
- Lighthouse Performance ≥ 90، Accessibility ≥ 90 در لوکال.
- هیچ درخواست CDN برای فونت/آیکون/Tailwind.

**کامیت:** `chore(phase-00): bootstrap nextjs app and replicate landing page`

---

## مرحله ۱ — دیتابیس و لایه داده

**کارها**

- نصب Prisma، اتصال به MySQL/MariaDB موجود در XAMPP (دیتابیس `pardis`)
- تعریف کامل schema طبق `03-data-model.md` و اجرای migration اولیه
- اسکریپت seed: ۸ خدمت، ۴ مقاله، دسته‌بندی‌ها، کاربر ادمین، تنظیمات سایت، ۲ صفحه ثابت
- محتوای HTML فعلی به‌صورت امن به دیتابیس منتقل شود (پاک‌سازی/نرمال‌سازی HTML)
- `lib/db.ts`، `lib/queries/*` برای خواندن داده (posts، services، settings)
- اتصال صفحه اصلی به دیتابیس: آخرین مقالات، خدمات، تنظیمات فوتر
- استراتژی کش و revalidate (ISR) + تگ‌گذاری برای ابطال بعد از انتشار
- `.env.example` و مستند راه‌اندازی دیتابیس

**معیار پذیرش**

- `npx prisma migrate dev` و `npx prisma db seed` روی نصب تازه بدون خطا.
- صفحه اصلی داده واقعی از DB نشان می‌دهد؛ حذف/انتشار مقاله در DB روی صفحه اثر دارد (پس از revalidate).
- کوئری‌ها فقط در سرور؛ هیچ credential در کلاینت نیست.
- `tsc --noEmit` و lint پاک.

**کامیت:** `feat(phase-01): add prisma schema, migrations, seed and data layer`

---

## مرحله ۲ — صفحات اختصاصی خدمات

**کارها**

- `/services` فهرست همه خدمات
- `/services/[slug]` صفحه اختصاصی هر خدمت با محتوای قابل ویرایش از DB
- بلوک‌های محتوای خدمت: خلاصه، توضیحات، مزایا، مراحل انجام، سوالات متداول، گالری تصاویر، CTA
- ناوبری و لینک‌دهی داخلی: کارت خدمات صفحه اصلی → صفحه خدمت، breadcrumb
- متادیتای اختصاصی هر خدمت + JSON-LD نوع `Service` و `FAQPage` و `BreadcrumbList`
- فرم درخواست مشاوره در صفحه خدمت (ذخیره در جدول `Lead`)
- `generateStaticParams` + ISR برای همه خدمات

**معیار پذیرش**

- هر ۸ خدمت URL مستقل و محتوای متفاوت دارد؛ title/description/canonical یکتا.
- FAQ هر خدمت در JSON-LD معتبر (تست Rich Results).
- لینک‌های شکسته صفر؛ breadcrumb درست.
- فرم مشاوره با اعتبارسنجی سرور و پیام موفق/خطا کار می‌کند.

**کامیت:** `feat(phase-02): add services listing and dynamic service pages`

---

## مرحله ۳ — بلاگ عمومی

**کارها**

- `/blog` فهرست مقالات با صفحه‌بندی (SEO-friendly pagination + canonical)
- `/blog/category/[slug]` آرشیو دسته‌بندی
- `/blog/[slug]` صفحه مقاله: تصویر کاور، زمان مطالعه، تاریخ شمسی، فهرست مطالب (TOC)، مقالات مرتبط
- جستجوی ساده مقالات (اختیاری در همین مرحله: کوئری LIKE؛ بهبود بعدی)
- صفحه نویسنده (اختیاری، فقط اگر کاربر تایید کند)
- RSS (`/rss.xml`) و JSON-LD `Article` + `BreadcrumbList`
- صفحه ۴۰۴ برای اسلاگ ناموجود

**معیار پذیرش**

- فقط مقالات `PUBLISHED` نمایش داده می‌شوند؛ پیش‌نویس‌ها ۴۰۴.
- pagination بدون محتوای تکراری؛ هر صفحه canonical خودش را دارد.
- TOC و لینک‌های داخلی درست؛ تصاویر با `next/image` و alt اجباری.
- RSS معتبر؛ Article JSON-LD شامل author/datePublished/dateModified/image.

**کامیت:** `feat(phase-03): add public blog listing, categories and article pages`

---

## مرحله ۴ — پنل مدیریت و احراز هویت

**کارها**

- Auth.js (Credentials) با bcrypt/argon2، session JWT، محدودیت تلاش ورود
- محافظت از `/admin/**` در middleware + بررسی مجدد در Server Actions
- داشبورد: آمار مقالات/خدمات/لیدها، آخرین فعالیت
- مدیریت مقالات: فهرست با فیلتر وضعیت/دسته، ایجاد، ویرایش، پیش‌نمایش، انتشار/لغو انتشار، حذف نرم
- ادیتور Tiptap: تیتر، لیست، لینک، تصویر، نقل‌قول، جدول، کد، آپلود تصویر
- فیلدهای سئو هر مقاله: slug، seoTitle، seoDescription، OG image، canonical، noindex
- مدیریت دسته‌بندی‌ها
- مدیریت صفحات خدمات: ویرایش متن/مزایا/مراحل/FAQ/تصاویر/ترتیب نمایش
- مدیریت صفحات ثابت (درباره ما، قوانین، حریم خصوصی)
- مدیریت رسانه‌ها (آپلود در `public/uploads` یا `storage/`، اعتبارسنجی نوع/حجم، alt)
- مدیریت لیدهای فرم تماس
- تنظیمات سایت: نام، توضیح، لوگو، تلفن، ایمیل، آدرس، شبکه‌های اجتماعی، پیش‌فرض‌های سئو
- ابطال کش (`revalidateTag`/`revalidatePath`) پس از هر تغییر محتوا

**معیار پذیرش**

- مسیرهای `/admin/**` بدون ورود → ریدایرکت به `/admin/login`؛ APIها ۴۰۱.
- CRUD مقاله کامل؛ تغییر وضعیت بلافاصله در سایت عمومی دیده می‌شود.
- آپلود فقط تصویر مجاز، نام فایل امن، حجم محدود، alt اجباری.
- XSS: محتوای HTML ادیتور در سرور sanitize می‌شود (allowlist تگ).
- رمز ادمین فقط هش در DB؛ هیچ رمز پیش‌فرض در کد نهایی.

**کامیت:** `feat(phase-04): add admin auth and content management panel`

---

## مرحله ۵ — سئوی فنی و کیفیت

**کارها**

- بازبینی کامل متادیتا همه مسیرها (title template، description، canonical، OG/Twitter)
- `app/sitemap.ts` داینامیک (مقالات، خدمات، دسته‌ها، صفحات) + `robots.ts`
- JSON-LD سراسری `Organization`/`LocalBusiness` از تنظیمات سایت
- Open Graph images داینامیک با `next/og`
- مدیریت ریدایرکت‌های ۳۰۱ از پنل (جدول `Redirect`)
- بهینه‌سازی تصاویر، فونت، CSS؛ حذف JS غیرضروری
- هدرهای امنیتی (CSP سازگار با Next، HSTS، X-Content-Type-Options، Referrer-Policy)
- دسترس‌پذیری: کنتراست، فوکوس، aria، ناوبری کیبورد
- `not-found.tsx` و `error.tsx` در سطح مناسب
- تست‌های دود (Playwright) برای مسیرهای اصلی + بازبینی Lighthouse
- `docs/04-seo.md` تکمیل و علامت‌گذاری موارد انجام‌شده

**معیار پذیرش**

- Lighthouse (موبایل): Performance ≥ 90، SEO = 100، Best Practices ≥ 95، A11y ≥ 95.
- sitemap فقط URLهای 200 و canonical؛ بدون noindex.
- Structured data همه صفحات کلیدی بدون خطا در Rich Results Test.
- هیچ تصویر بدون alt، هیچ لینک بدون متن معنادار.

**کامیت:** `feat(phase-05): technical seo, structured data and quality hardening`

---

## مرحله ۶ — استقرار و تحویل

**کارها**

- `Dockerfile` multi-stage (standalone) + `docker-compose.yml` (app + MySQL)
- جایگزین: PM2 + Nginx (config نمونه و دستورالعمل)
- متغیرهای محیطی پروداکشن، `NEXTAUTH_SECRET`، `DATABASE_URL`
- پشتیبان‌گیری DB و پوشه آپلود + اسکریپت cron
- `README.md` نصب، اجرا، بکاپ، بازیابی
- چک‌لیست Go-Live: HTTPS، دامنه، robots، sitemap، Search Console، Analytics اختیاری

**معیار پذیرش**

- استقرار تازه روی محیط تمیز فقط با README انجام شود.
- بکاپ و بازیابی تست‌شده.
- سایت روی HTTPS با ریدایرکت از HTTP کار می‌کند.

**کامیت:** `chore(phase-06): add deployment, backup and go-live docs`

---

## بک‌لاگ (خارج از مراحل اولیه، نیاز به تایید)

- جستجوی کامل متن (MySQL FULLTEXT یا Meilisearch)
- دیدگاه کاربران با تایید ادمین
- نقش‌های چندکاربره (ادمین/نویسنده) با مجوز تفصیلی
- پیش‌نمایش زنده پیش‌نویس با لینک امضاشده
- اتصال به Google Search Console API و گزارش سئو
- چند شهر/زیردامنه، چندزبانه (fa/en)
- صفحه نویسنده و پروفایل متخصصان
