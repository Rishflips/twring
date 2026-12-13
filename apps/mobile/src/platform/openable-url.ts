const OPENABLE = new Set(['http:', 'https:', 'mailto:', 'tel:']);

/**
 * Whether a link from outside the app (agent text, a server notice) may go to Linking.openURL.
 * Only web, mail and phone links: anything else, or text that is not a URL at all, iOS may resolve
 * as a file inside the app and reject (TWRING-APP-F).
 */
export function isOpenableUrl(url: string): boolean {
  if (/[\s`"<>]/.test(url)) return false;
  try {
    const parsed = new URL(url);
    if (!OPENABLE.has(parsed.protocol)) return false;
    return parsed.protocol === 'mailto:' || parsed.protocol === 'tel:' || parsed.host !== '';
  } catch {
    return false;
  }
}
