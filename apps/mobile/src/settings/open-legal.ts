import { Linking } from 'react-native';

import { isOpenableUrl } from '../platform/openable-url';

export const LEGAL_OPEN_FAILED =
  "Couldn't open that page. Check your connection, or visit twring.com in your browser.";

/** Opens a legal page in the browser; resolves to a plain notice when it cannot, else undefined. */
export async function openLegal(url: string): Promise<string | undefined> {
  // A server notice can carry its own link: only web, mail and phone links are opened.
  if (!isOpenableUrl(url)) return LEGAL_OPEN_FAILED;
  try {
    await Linking.openURL(url);
    return undefined;
  } catch {
    return LEGAL_OPEN_FAILED;
  }
}
