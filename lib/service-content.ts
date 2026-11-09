export type BenefitItem = {
  title: string;
  description: string;
};

export type StepItem = {
  title: string;
  description: string;
};

export type GalleryItem = {
  src: string;
  alt: string;
};

export type FaqItem = {
  question: string;
  answer: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function parseBenefits(value: unknown): BenefitItem[] {
  if (!Array.isArray(value)) return [];

  return value.filter(isRecord).map((item) => ({
    title: asString(item.title),
    description: asString(item.description),
  }));
}

export function parseSteps(value: unknown): StepItem[] {
  if (!Array.isArray(value)) return [];

  return value.filter(isRecord).map((item) => ({
    title: asString(item.title),
    description: asString(item.description),
  }));
}

export function parseGallery(value: unknown): GalleryItem[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter(isRecord)
    .map((item) => ({ src: asString(item.src), alt: asString(item.alt) }))
    .filter((item) => item.src.length > 0);
}
