/** "ch" → "Ch", "nous chantons" → "Nous chantons". */
export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** The blank shown where the child's answer goes. */
export const BLANK = '___';

/** "2 345": thousands separated by a no-break space, as written in French. */
export function formatNumber(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** "3,75", "1 250,5": decimal comma, thousands separated, no trailing zero (floating noise rounded away). */
export function formatDecimal(value: number): string {
  const [whole = '', decimals] = String(Math.round(value * 1000) / 1000).split('.');
  return decimals === undefined ? formatNumber(Number(whole)) : `${formatNumber(Number(whole))},${decimals}`;
}

/** "1 dizaine", "0 dizaine", "3 dizaines": the plural starts at 2 in French. */
export function counted(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count >= 2 ? plural : singular}`;
}
