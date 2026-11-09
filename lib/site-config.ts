export const siteConfig = {
  name: "پردیس سرویس",
  tagline: "همه خدمات ساختمانی در شهر پردیس",
  description:
    "بهترین متخصصان، کیفیت قابل اعتماد و قیمت مناسب؛ تمام خدمات ساختمانی مورد نیاز شما در پردیس، یک‌جا و در دسترس.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://pardis-service.ir",
  locale: "fa_IR",
  phone: "۰۲۱-۱۲۳۴۵۶۷۸",
  phoneHref: "tel:+982112345678",
  email: "info@pardisservice.ir",
  address: "پردیس، تهران",
} as const;

export const mainNav = [
  { label: "صفحه اصلی", href: "/" },
  { label: "خدمات", href: "/services" },
  { label: "مقالات", href: "/blog" },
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
