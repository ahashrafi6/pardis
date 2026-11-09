# مدل داده (MySQL + Prisma)

پیشنهاد schema اولیه؛ در مرحله ۱ نهایی و migrate می‌شود.

## اصول

- همه جدول‌ها `id` (cuid یا autoincrement)، `createdAt`, `updatedAt` دارند.
- حذف محتوا **نرم** است (`deletedAt`) تا لینک‌های قدیمی قابل مدیریت بمانند.
- اسلاگ‌ها `unique` و در سطح اپلیکیشن نرمال‌سازی می‌شوند (trim، lowercase برای لاتین، NFC برای فارسی).
- متن‌های بلند HTML در `LongText`؛ فیلدهای SEO جدا از متن اصلی.
- `status` با enum: `DRAFT | PUBLISHED | ARCHIVED`.

## مدل‌ها

### User

| فیلد         | نوع                  | توضیح                       |
| ------------ | -------------------- | --------------------------- |
| id           | String @id           |                             |
| name         | String               |                             |
| email        | String @unique       | ورود                        |
| passwordHash | String               | bcrypt/argon2               |
| role         | Role (ADMIN, EDITOR) | پیش‌فرض ADMIN برای تک‌کاربر |
| isActive     | Boolean              | غیرفعال‌سازی                |
| lastLoginAt  | DateTime?            |                             |

### Post (مقاله)

| فیلد           | نوع                     | توضیح                   |
| -------------- | ----------------------- | ----------------------- |
| id             | String @id              |                         |
| slug           | String @unique          | URL                     |
| title          | String                  |                         |
| excerpt        | String @db.Text         | خلاصه/توضیح متا پیش‌فرض |
| contentHtml    | LongText                | خروجی sanitizeشده       |
| coverImage     | String?                 | مسیر تصویر              |
| coverAlt       | String?                 | alt اجباری در UI        |
| categoryId     | String                  | FK → Category           |
| authorId       | String                  | FK → User               |
| status         | PostStatus              |                         |
| publishedAt    | DateTime?               | زمان انتشار واقعی       |
| readingMinutes | Int                     | محاسبه خودکار           |
| views          | Int @default(0)         | اختیاری                 |
| isFeatured     | Boolean                 | نمایش ویژه              |
| seoTitle       | String?                 | پیش‌فرض title           |
| seoDescription | String?                 | پیش‌فرض excerpt         |
| ogImage        | String?                 | پیش‌فرض cover           |
| canonicalUrl   | String?                 | برای محتوای بازنشرشده   |
| noIndex        | Boolean @default(false) |                         |
| deletedAt      | DateTime?               | حذف نرم                 |
| tags           | Tag[]                   | رابطه چندبه‌چند         |

### Category

| فیلد                                                                     | نوع |
| ------------------------------------------------------------------------ | --- |
| id, slug @unique, title, description?, order, seoTitle?, seoDescription? |     |

### Tag

| فیلد                    | نوع |
| ----------------------- | --- |
| id, slug @unique, title |     |

### PostTag

کلید ترکیبی `(postId, tagId)`.

### Service (خدمت)

| فیلد                                            | نوع            | توضیح                               |
| ----------------------------------------------- | -------------- | ----------------------------------- |
| id                                              | String @id     |                                     |
| slug                                            | String @unique |                                     |
| title                                           | String         | «نقاشی ساختمان»                     |
| shortTitle                                      | String?        | برای کارت                           |
| icon                                            | String         | نام آیکون lucide                    |
| summary                                         | Text           | توضیح کوتاه                         |
| contentHtml                                     | LongText       | توضیحات کامل                        |
| heroImage                                       | String?        |                                     |
| heroAlt                                         | String?        |                                     |
| benefits                                        | Json?          | آرایه `{title, description, icon?}` |
| steps                                           | Json?          | آرایه `{title, description}`        |
| gallery                                         | Json?          | آرایه `{src, alt}`                  |
| ctaTitle, ctaText                               | String?        |                                     |
| priceNote                                       | String?        | «قیمت از ...» اختیاری               |
| status                                          | ContentStatus  |                                     |
| isFeatured                                      | Boolean        |                                     |
| order                                           | Int            | ترتیب در گرید                       |
| seoTitle, seoDescription, ogImage, canonicalUrl |                |                                     |
| noIndex                                         | Boolean        |                                     |
| faqs                                            | ServiceFaq[]   |                                     |

### ServiceFaq

`id, serviceId, question, answer, order`.

### Page (صفحه ثابت قابل ویرایش)

`id, slug @unique, title, contentHtml, seoTitle, seoDescription, ogImage, status, noIndex, updatedAt`.

صفحات seed: `about`, `terms`, `privacy`.

### Media

| فیلد                                                                             | نوع |
| -------------------------------------------------------------------------------- | --- |
| id, filename, path @unique, mimeType, sizeBytes, width?, height?, alt, createdAt |     |

### Lead (درخواست مشاوره/تماس)

| فیلد                                                                                                    | نوع |
| ------------------------------------------------------------------------------------------------------- | --- |
| id, fullName, phone, message, serviceId?, sourcePage, status (NEW, IN_PROGRESS, DONE), note?, createdAt |     |

### Setting (کی‌وی singleton)

`key @unique, value LongText (JSON)` — کلیدها: `site.name`, `site.description`, `site.logo`, `contact.phone`, `contact.email`, `contact.address`, `socials`, `seo.defaultTitle`, `seo.defaultDescription`, `seo.defaultOgImage`, `analytics.id`.

### Redirect

`id, fromPath @unique, toPath, statusCode @default(301), isActive, createdAt`.

### AuditLog (اختیاری، توصیه‌شده)

`id, userId, action, entity, entityId, diff Json?, createdAt` — برای ردیابی تغییرات محتوا.

## روابط

- `User 1—N Post`
- `Category 1—N Post`
- `Post N—M Tag`
- `Service 1—N ServiceFaq`
- `Service 1—N Lead`
- `User 1—N AuditLog`

## سیاست اسلاگ

- پیش‌فرض: از عنوان ساخته می‌شود؛ حروف فارسی مجاز و حفظ می‌شوند (`/blog/راهنمای-انتخاب-رنگ`).
- نرمال‌سازی: NFC، حذف فاصله اضافی، تبدیل فاصله به `-`، حذف کاراکترهای کنترلی.
- یکتا در سطح DB؛ در صورت تکرار پسوند `-2`.
- پس از انتشار، تغییر اسلاگ باید ریدایرکت ۳۰۱ خودکار ایجاد کند.
- اسلاگ لاتین نیز مجاز است؛ در UI پیشنهاد transliteration ارائه نمی‌شود تا ساده بماند.

## Seed اولیه

- ۱ کاربر ادمین از env (`ADMIN_EMAIL`, `ADMIN_PASSWORD` — فقط در seed).
- ۸ خدمت مطابق کارت‌های `index.html`.
- ۴ مقاله مطابق بخش مقالات، با دسته‌بندی متناظر.
- ۲ صفحه ثابت با محتوای نمونه.
- تنظیمات تماس و شبکه‌های اجتماعی از فوتر فعلی.
