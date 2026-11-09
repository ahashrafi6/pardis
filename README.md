# پردیس سرویس

وب‌سایت خدمات ساختمانی؛ تبدیل‌شده از یک صفحه HTML ایستا به Next.js با بلاگ، پنل مدیریت و صفحات اختصاصی خدمات.

## پیش‌نیازها

- Node.js 20+ (پروژه با Node 24 تست شده)
- npm 10+

## اجرای محلی

```bash
npm install
cp .env.example .env.local
npm run dev
```

سایت روی <http://localhost:3000> بالا می‌آید.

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
