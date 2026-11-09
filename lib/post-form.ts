export type PostFormValues = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  categoryId: string;
  contentHtml: string;
  coverImage: string;
  coverAlt: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  isFeatured: boolean;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
  canonicalUrl: string;
  noIndex: boolean;
};

export const emptyPostForm: PostFormValues = {
  title: "",
  slug: "",
  excerpt: "",
  categoryId: "",
  contentHtml: "",
  coverImage: "",
  coverAlt: "",
  status: "DRAFT",
  isFeatured: false,
  seoTitle: "",
  seoDescription: "",
  ogImage: "",
  canonicalUrl: "",
  noIndex: false,
};
