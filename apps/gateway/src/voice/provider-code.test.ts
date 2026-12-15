import { describe, expect, it } from 'vitest';
import { closeError, providerCodeOf } from './types';

describe('providerCodeOf', () => {
  it('keeps short machine codes only', () => {
    expect(providerCodeOf('INVALID_AUTH')).toBe('INVALID_AUTH');
    expect(providerCodeOf('err.rate-limit_1')).toBe('err.rate-limit_1');
  });
  it('drops text, secrets with separators, oversize and non-strings', () => {
    expect(providerCodeOf('Invalid API key sk-123')).toBeUndefined();
    expect(providerCodeOf('Token abc')).toBeUndefined();
    expect(providerCodeOf('a'.repeat(33))).toBeUndefined();
    expect(providerCodeOf('')).toBeUndefined();
    expect(providerCodeOf('x\ny')).toBeUndefined();
    expect(providerCodeOf(401)).toBeUndefined();
    expect(providerCodeOf(undefined)).toBeUndefined();
    expect(providerCodeOf({ code: 'X' })).toBeUndefined();
  });
});

describe('closeError', () => {
  it('keeps the classification and adds only diagnostics', () => {
    expect(closeError(4001)).toEqual({
      code: 'auth_failed',
      recoverable: false,
      reason: 'socket_close',
      closeCode: 4001,
    });
    expect(closeError(1006, 'xai')).toMatchObject({
      code: 'connection_lost',
      recoverable: true,
      provider: 'xai',
    });
  });
});
