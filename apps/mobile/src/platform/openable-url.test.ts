import { describe, expect, it } from 'vitest';

import { isOpenableUrl } from './openable-url';

describe('isOpenableUrl (TWRING-APP-F)', () => {
  it('opens web, mail and phone links', () => {
    expect(isOpenableUrl('https://twring.com/join?a=1#top')).toBe(true);
    expect(isOpenableUrl('http://10.0.0.117:3001')).toBe(true);
    expect(isOpenableUrl('mailto:help@example.com')).toBe(true);
    expect(isOpenableUrl('tel:+15551234567')).toBe(true);
  });

  it('refuses other schemes and text that is not a URL', () => {
    expect(isOpenableUrl('javascript:alert(1)')).toBe(false);
    expect(isOpenableUrl('file:///etc/hosts')).toBe(false);
    expect(isOpenableUrl('intent://x#Intent;end')).toBe(false);
    expect(isOpenableUrl('twring.com')).toBe(false);
    expect(isOpenableUrl('')).toBe(false);
    expect(isOpenableUrl('https://')).toBe(false);
  });

  it('refuses a link with a backtick, quote or space left in it', () => {
    expect(isOpenableUrl('http://10.0.0.117:3001`')).toBe(false);
    expect(isOpenableUrl('https://twring.com"')).toBe(false);
    expect(isOpenableUrl('https://twring.com/a b')).toBe(false);
  });
});
