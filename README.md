# پردیس سرویس

وب‌سایت خدمات ساختمانی؛ تبدیل‌شده از یک صفحه HTML ایستا به Next.js با بلاگ، پنل مدیریت و صفحات اختصاصی خدمات.

## پیش‌نیازها

- Node.js 20+ (پروژه با Node 24 تست شده)
- npm 10+

## اجرای محلی

```bash
npm install
# متغیرهای DATABASE_URL، NEXT_PUBLIC_SITE_URL، SESSION_PASSWORD و ADMIN_* را در .env.local تنظیم کنید
npm run dev
```

سایت روی <http://localhost:3000> بالا می‌آید.

## اجرای با Docker

پیش‌نیاز: Docker و Docker Compose. فقط فایل‌های `Dockerfile`، `docker-compose.yml` و `.env.docker.example` را روی سرور کنار هم بگذارید (یا ریپازیتوری را کلون کنید)؛ بقیه سورس داخل Dockerfile از گیت گرفته می‌شود.

```bash
cp .env.docker.example .env.docker
# رمزها، SESSION_PASSWORD و اطلاعات ادمین را در .env.docker تغییر دهید
docker compose --env-file .env.docker up -d --build
```

سورس اپلیکیشن داخل خود `Dockerfile` از ریپازیتوری عمومی <https://github.com/ahashrafi6/pardis.git> (برنچ `main`) کلون می‌شود؛ نیازی به کپی سورس روی سرور نیست. با `REPO_URL` و `REPO_REF` می‌توان مخزن/برنچ یا تگ دیگری را مشخص کرد. برای دریافت آخرین کامیت‌ها بعد از اولین build، دستور build را با `--no-cache` اجرا کنید یا `REPO_REF` را روی همان کامیت/تگ جدید بگذارید.

- `db`: MySQL 8 با دیتابیس `pardis` (utf8mb4) و حجم پایدار `mysql_data`.
- `migrate`: قبل از اپ اجرا می‌شود، `prisma migrate deploy` را اعمال می‌کند و اگر جدول کاربران خالی باشد، داده اولیه (خدمات، مقالات، دسته‌بندی‌ها و کاربر ادمین) را seed می‌کند. با `SEED_ON_EMPTY=false` می‌توانید seed خودکار را خاموش کنید.
- `app`: سرور standalone روی پورت `APP_PORT` (پیش‌فرض 3000)؛ آپلودها در حجم پایدار `uploads` ذخیره می‌شوند.

پنل مدیریت: `http://localhost:3000/6415` — توقف: `docker compose down` (حجم‌ها حفظ می‌شوند) — حذف کامل داده‌ها: `docker compose down -v`.

پشتیبان‌گیری از دیتابیس:

```bash
docker compose --env-file .env.docker exec db sh -c 'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' > backup.sql
```

## اسکریپت‌ها

| دستور                  | توضیح                 |
| ---------------------- | --------------------- |
| `npm run dev`          | اجرای محیط توسعه      |
| `npm run build`        | ساخت نسخه پروداکشن    |
| `npm run start`        | اجرای نسخه build شده  |
| `npm run lint`         | بررسی ESLint          |
| `npm run typecheck`    | بررسی TypeScript      |
| `npm run format`       | قالب‌بندی با Prettier |
| `npm run format:check` | بررسی قالب‌بندی       |

## وضعیت فازها

- [x] مرحله ۰: بوت‌استرپ Next.js و بازسازی صفحه اصلی
- [ ] مرحله ۱: دیتابیس و لایه داده
- [ ] مرحله ۲: صفحات اختصاصی خدمات
- [ ] مرحله ۳: بلاگ عمومی
- [ ] مرحله ۴: پنل مدیریت
- [ ] مرحله ۵: سئوی فنی
- [ ] مرحله ۶: استقرار

مستندات کامل در [`docs/`](./docs/README.md) است. فایل HTML مرجع در [`docs/reference/legacy-index.html`](./docs/reference/legacy-index.html) نگهداری می‌شود.

## ساختار

```text
app/          مسیرها و لایه‌بندی (App Router)
components/   کامپوننت‌های سایت و UI
lib/          تنظیمات و داده‌های مشترک
public/       تصاویر و فایل‌های استاتیک
docs/         مستندات و فایل مرجع UI
```
