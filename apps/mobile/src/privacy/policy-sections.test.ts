import { expect, it } from 'vitest';

import { PRIVACY_POLICY_URL, PRIVACY_SECTIONS } from './policy-sections';

const text = PRIVACY_SECTIONS.flatMap((s) => s.body).join(' ');

it('names every way to sign in', () => {
  expect(text).toContain('Google, Apple or an email code');
});

it('does not deny transcripts the app can save', () => {
  expect(text).not.toContain('does not keep call transcripts');
  expect(text).toContain('Call transcripts are saved in a chat only if you turn that on.');
});

it('still says typed messages are kept in chats', () => {
  expect(text).toContain('The messages you type to an agent');
});

it('links the full policy on twring.com', () => {
  expect(PRIVACY_POLICY_URL).toBe('https://twring.com/privacy');
});

it('says Twring is for adults', () => {
  expect(PRIVACY_SECTIONS.find((s) => s.title === 'Who can use Twring')?.body).toEqual([
    'Twring is for adults 18 and over.',
  ]);
});

it('names who handles purchases', () => {
  expect(text).toContain('RevenueCat');
  expect(text).toContain('Apple or Google takes the payment');
});

it('explains purchases in plain words, with no jargon or em dashes', () => {
  expect(text).not.toMatch(/entitlement|webhook|MCP|connector/i);
  expect(text).not.toContain('\u2014');
  expect(text).toContain('Twring never sees your card');
});
