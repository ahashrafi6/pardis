export const siteConfig = {
  name: "شهرخدمات",
  tagline: "همه خدمات ساختمانی در شهر شما",
  description:
    "بهترین متخصصان، کیفیت قابل اعتماد و قیمت مناسب؛ تمام خدمات مورد نیاز ساختمان، یک‌جا و در دسترس شماست.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://shahrekhadamat.ir",
  locale: "fa_IR",
  phone: "۰۲۱-۱۲۳۴۵۶۷۸",
  phoneHref: "tel:+982112345678",
  email: "info@shahrekhadamat.ir",
  address: "تهران، خیابان آزادی، پلاک ۱۲۳",
} as const;

export const mainNav = [
  { label: "صفحه اصلی", href: "/" },
  { label: "خدمات", href: "/#services" },
  { label: "مقالات", href: "/#articles" },
  { label: "درباره ما", href: "/#about" },
  { label: "تماس با ما", href: "/#contact" },
] as const;

export const services = [
  { slug: "paint", title: "نقاشی ساختمان", icon: "paint-roller" },
  { slug: "mdf-cabinet", title: "کابینت MDF", icon: "cabinet" },
  { slug: "plumbing", title: "لوله‌کشی", icon: "wrench" },
  { slug: "knauf", title: "کناف", icon: "layers" },
  { slug: "electrical", title: "برق ساختمان", icon: "zap" },
  { slug: "tiling", title: "کاشی و سرامیک", icon: "grid" },
  { slug: "renovation", title: "تعمیرات و بازسازی", icon: "hammer" },
  { slug: "masonry", title: "بنایی و سنگ‌کاری", icon: "brick-wall" },
] as const;

export type ServiceIconName = (typeof services)[number]["icon"];

export const articles = [
  {
    slug: "choosing-color-for-building",
    title: "راهنمای انتخاب رنگ مناسب ساختمان",
    category: "نقاشی ساختمان",
    image: "/images/article-paint.jpg",
    imageAlt: "نمای داخلی ساختمان با رنگ‌آمیزی جدید",
    readingTime: "۴ دقیقه مطالعه",
    date: "۱۴۰۵/۰۷/۱۵",
  },
  {
    slug: "electrical-safety-guide",
    title: "راهنمای ایمنی در برق ساختمان",
    category: "برق ساختمان",
    image: "/images/article-electrical.jpg",
    imageAlt: "تابلو برق و تجهیزات برق ساختمان",
    readingTime: "۷ دقیقه مطالعه",
    date: "۱۴۰۵/۰۷/۲۰",
  },
  {
    slug: "knauf-benefits",
    title: "مزایای استفاده از کناف در ساختمان",
    category: "کناف",
    image: "/images/article-knauf.jpg",
    imageAlt: "سقف و دیوار کناف در فضای داخلی مدرن",
    readingTime: "۵ دقیقه مطالعه",
    date: "۱۴۰۵/۰۷/۱۸",
  },
  {
    slug: "interior-design-tips",
    title: "۵ نکته مهم برای دکوراسیون داخلی",
    category: "دکوراسیون",
    image: "/images/article-decor.jpg",
    imageAlt: "دکوراسیون داخلی نشیمن با مبلمان مدرن",
    readingTime: "۶ دقیقه مطالعه",
    date: "۱۴۰۵/۰۷/۲۵",
  },
] as const;

export const whyUs = [
  {
    icon: "headset",
    title: "پشتیبانی حرفه‌ای",
    description: "پاسخگویی سریع ۲۴/۷",
  },
  {
    icon: "badge-check",
    title: "تضمین کیفیت",
    description: "ضمانت خدمات ارائه‌شده",
  },
  {
    icon: "shield-check",
    title: "اعزام متخصص مجرب",
    description: "با سابقه و قابل اعتماد",
  },
  {
    icon: "zap",
    title: "سرعت در ارائه خدمات",
    description: "در کوتاه‌ترین زمان",
  },
] as const;

export type WhyUsIconName = (typeof whyUs)[number]["icon"];

export const socialLinks = [
  { label: "تلگرام", href: "#", icon: "send" },
  { label: "اینستاگرام", href: "#", icon: "instagram" },
  { label: "لینکدین", href: "#", icon: "linkedin" },
  { label: "یوتیوب", href: "#", icon: "youtube" },
] as const;

export type SocialIconName = (typeof socialLinks)[number]["icon"];
