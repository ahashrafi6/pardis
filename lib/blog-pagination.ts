/** Page routes start at 2; `/blog/page/1` is redirected to `/blog`. */
export function parsePageParam(raw: string): number | null {
  if (!/^\d+$/.test(raw)) {
    return null;
  }

  const value = Number(raw);
  return Number.isSafeInteger(value) && value >= 2 ? value : null;
}
