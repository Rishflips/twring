import { beforeEach, describe, expect, it, vi } from 'vitest';

const opened = vi.hoisted(() => [] as string[]);
vi.mock('react-native', () => ({
  Linking: {
    openURL: (url: string) => {
      opened.push(url);
      return url.includes('refuse') ? Promise.reject(new Error('no')) : Promise.resolve();
    },
  },
}));

const { LEGAL_OPEN_FAILED, openLegal } = await import('./open-legal');

beforeEach(() => {
  opened.length = 0;
});

describe('openLegal', () => {
  it('opens a web link', async () => {
    await expect(openLegal('https://twring.com/terms')).resolves.toBeUndefined();
    expect(opened).toEqual(['https://twring.com/terms']);
  });

  it('never hands another scheme to the phone (TWRING-APP-F)', async () => {
    await expect(openLegal('javascript:alert(1)')).resolves.toBe(LEGAL_OPEN_FAILED);
    await expect(openLegal('http://10.0.0.117:3001`')).resolves.toBe(LEGAL_OPEN_FAILED);
    expect(opened).toEqual([]);
  });

  it('says so when the phone refuses', async () => {
    await expect(openLegal('https://twring.com/refuse')).resolves.toBe(LEGAL_OPEN_FAILED);
  });
});
