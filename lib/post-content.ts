import { normalizeSlug } from "@/lib/slug";

export type TocItem = {
  id: string;
  text: string;
  level: 2 | 3;
};

const entityMap: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
};

function decodeEntities(value: string): string {
  return value.replace(
    /&(?:amp|lt|gt|quot|#39|apos|nbsp);/g,
    (entity) => entityMap[entity] ?? entity,
  );
}

export function stripHtml(html: string): string {
  return decodeEntities(html.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

/** Average Persian reading speed, rounded up to at least one minute. */
export function estimateReadingMinutes(html: string): number {
  const words = stripHtml(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 150));
}

/**
 * Adds stable ids to h2/h3 headings so an in-page table of contents can link to
 * them. Ids are generated at render time because stored HTML is sanitized and
 * unknown attributes (including id) are removed on save.
 */
export function buildArticleContent(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const usedIds = new Set<string>();

  const withIds = html.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_match, level: string, attributes: string, inner: string) => {
      const text = stripHtml(inner);
      if (!text) {
        return _match;
      }

      const base = normalizeSlug(text).slice(0, 60) || `section-${toc.length + 1}`;
      let id = base;
      let counter = 2;
      while (usedIds.has(id)) {
        id = `${base}-${counter}`;
        counter += 1;
      }
      usedIds.add(id);

      toc.push({ id, text, level: Number(level) === 3 ? 3 : 2 });

      const cleanAttributes = attributes.replace(/\sid=("[^"]*"|'[^']*')/gi, "");
      return `<h${level}${cleanAttributes} id="${id}">${inner}</h${level}>`;
    },
  );

  return { html: withIds, toc };
}
