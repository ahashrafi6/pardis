import type { BenefitItem, FaqItem, GalleryItem, StepItem } from "@/lib/service-content";

export type ServiceFormValues = {
  id?: string;
  title: string;
  slug: string;
  shortTitle: string;
  icon: string;
  summary: string;
  contentHtml: string;
  heroImage: string;
  heroAlt: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  isFeatured: boolean;
  order: string;
  ctaTitle: string;
  ctaText: string;
  priceNote: string;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
  canonicalUrl: string;
  noIndex: boolean;
  benefits: BenefitItem[];
  steps: StepItem[];
  gallery: GalleryItem[];
  faqs: FaqItem[];
};

export const emptyServiceForm: ServiceFormValues = {
  title: "",
  slug: "",
  shortTitle: "",
  icon: "paint-roller",
  summary: "",
  contentHtml: "",
  heroImage: "",
  heroAlt: "",
  status: "DRAFT",
  isFeatured: true,
  order: "0",
  ctaTitle: "",
  ctaText: "",
  priceNote: "",
  seoTitle: "",
  seoDescription: "",
  ogImage: "",
  canonicalUrl: "",
  noIndex: false,
  benefits: [
    { title: "", description: "" },
    { title: "", description: "" },
    { title: "", description: "" },
  ],
  steps: [
    { title: "", description: "" },
    { title: "", description: "" },
    { title: "", description: "" },
  ],
  gallery: [],
  faqs: [
    { question: "", answer: "" },
    { question: "", answer: "" },
  ],
};
