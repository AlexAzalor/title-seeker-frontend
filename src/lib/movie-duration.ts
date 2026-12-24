/** Convert raw minutes or an API runtime to minutes. Invalid runtimes stay unknown.
 * @example parseMovieDuration("2h 22m") // 142
 */
export function parseMovieDuration(value: string): number | undefined {
  const text = value.trim();
  if (/^\d+$/.test(text)) return Number(text);
  const match = text.match(/^(\d+)\s*h(?:\s*(\d+)\s*m)?$/i);
  if (!match) return undefined;
  const minutes = Number(match[2] ?? 0);
  if (minutes >= 60) return undefined;
  return Number(match[1]) * 60 + minutes;
}
