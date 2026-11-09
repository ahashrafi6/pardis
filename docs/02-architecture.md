# معماری و پشته فنی

## پشته

| لایه       | انتخاب                                              | توضیح                                   |
| ---------- | --------------------------------------------------- | --------------------------------------- |
| فریم‌ورک   | Next.js (App Router) + React 19 + TypeScript        | نسخه پایدار هنگام مرحله ۰ پین می‌شود    |
| استایل     | Tailwind CSS v4 + توکن‌های CSS                      | جایگزین CDN فعلی؛ همان رنگ‌ها و سایه‌ها |
| فونت       | Vazirmatn لوکال با `next/font/local`                | حذف وابستگی به fonts.googleapis.com     |
| آیکون      | `lucide-react`                                      | جایگزین اسکریپت CDN و `data-lucide`     |
| دیتابیس    | MySQL 8 در پروداکشن / MariaDB 10.4 در XAMPP         | سازگاری کامل با Prisma                  |
| ORM        | Prisma                                              | migration + seed + type-safe queries    |
| احراز هویت | Auth.js (Credentials + JWT)                         | رمز هش‌شده با bcrypt/argon2             |
| ادیتور     | Tiptap                                              | خروجی HTML، sanitize سرور               |
| اعتبارسنجی | Zod                                                 | فرم‌ها، Server Actions، env             |
| تاریخ شمسی | `Intl.DateTimeFormat('fa-IR')` یا `date-fns-jalali` | بدون وابستگی سنگین در کلاینت            |
| استقرار    | Docker Compose (app + db) یا PM2 + Nginx            | هر دو مستند می‌شوند                     |

## اصول

1. **Server-first**: کامپوننت‌ها به‌صورت پیش‌فرض Server Component؛ `use client` فقط برای Tiptap، منو، اسلایدر و فرم‌های تعاملی.
2. **دسترسی داده فقط در سرور**: هیچ کوئری Prisma در کلاینت. Server Actions برای نوشتن.
3. **کش‌گذاری تگ‌محور**: صفحات عمومی با `unstable_cache`/`cacheTag` و ابطال با `revalidateTag` پس از انتشار محتوا.
4. **HTML امن**: خروجی Tiptap همیشه در سرور با allowlist پاک‌سازی می‌شود؛ ذخیره HTML خام از کاربر اعتماد نمی‌گیرد.
5. **SEO-first**: هر صفحه metadata مستقل، canonical، OG، JSON-LD و لینک داخلی دارد.
6. **بدون وابستگی CDN در runtime**: فونت، آیکون و استایل همه build-time یا لوکال.

## ساختار پوشه‌ها

```text
app/
  layout.tsx                 # html lang=fa dir=rtl، فونت، JSON-LD سراسری
  globals.css
  (site)/
    layout.tsx               # Header/Footer/BackToTop
    page.tsx                 # صفحه اصلی
    services/page.tsx
    services/[slug]/page.tsx
    blog/page.tsx
    blog/category/[slug]/page.tsx
    blog/[slug]/page.tsx
    contact/page.tsx
    [slug]/page.tsx          # صفحات ثابت قابل ویرایش: about, terms, privacy
    not-found.tsx
  admin/
    layout.tsx               # محافظت‌شده
    page.tsx                 # داشبورد
    login/page.tsx
    posts/page.tsx
    posts/new/page.tsx
    posts/[id]/page.tsx
    categories/page.tsx
    services/page.tsx
    services/[id]/page.tsx
    pages/page.tsx
    pages/[id]/page.tsx
    media/page.tsx
    leads/page.tsx
    settings/page.tsx
  api/
    auth/[...nextauth]/route.ts
    upload/route.ts
  sitemap.ts
  robots.ts
  rss.xml/route.ts
components/
  site/                      # Header, Footer, ServiceCard, PostCard, ...
  admin/                     # Sidebar, DataTable, TiptapEditor, MediaPicker, ...
  ui/                        # Button, Input, Badge, Dialog, ...
lib/
  db.ts                      # Prisma singleton
  auth.ts                    # Auth.js config
  queries/                   # توابع خواندن با cache tag
  actions/                   # Server Actions با Zod + auth check
  seo.ts                     # سازنده metadata و JSON-LD
  sanitize.ts                # allowlist HTML
  utils.ts
prisma/
  schema.prisma
  migrations/
  seed.ts
storage/uploads/             # آپلودها (در پروداکشن volume)
docs/
  reference/legacy-index.html
```

## نقشه مسیرها

| مسیر                    | نوع                   | رندر             |
| ----------------------- | --------------------- | ---------------- |
| `/`                     | عمومی                 | ISR              |
| `/services`             | عمومی                 | ISR              |
| `/services/[slug]`      | عمومی                 | SSG + ISR        |
| `/blog`                 | عمومی                 | ISR + pagination |
| `/blog/category/[slug]` | عمومی                 | ISR              |
| `/blog/[slug]`          | عمومی                 | SSG + ISR        |
| `/contact`              | عمومی                 | Dynamic (فرم)    |
| `/[slug]`               | صفحه ثابت قابل ویرایش | SSG + ISR        |
| `/admin/**`             | محافظت‌شده            | Dynamic          |
| `/api/auth/*`           | Auth.js               | Dynamic          |
| `/api/upload`           | محافظت‌شده            | Dynamic          |
| `/sitemap.xml`          | SEO                   | Dynamic/cached   |
| `/robots.txt`           | SEO                   | Static           |
| `/rss.xml`              | SEO                   | Cached           |

## جریان انتشار محتوا

1. ادمین در `/admin` مقاله را ایجاد/ویرایش می‌کند (پیش‌نویس).
2. پیش‌نمایش با همان کامپوننت رندر صفحه عمومی.
3. «انتشار» → `status=PUBLISHED`، `publishedAt` ست می‌شود.
4. Server Action تگ‌های مربوطه (`posts`, `post:<slug>`, `sitemap`) را `revalidateTag` می‌کند.
5. صفحه عمومی در اولین درخواست بعدی نسخه تازه را می‌سازد و کش می‌کند.

## محیط‌ها

- **لوکال**: XAMPP MariaDB، `npm run dev`، آپلود در `storage/uploads`.
- **پروداکشن**: Docker Compose (Next standalone + MySQL 8 + volume آپلود) پشت Nginx با TLS؛ گزینه PM2 + Nginx نیز مستند می‌شود.
