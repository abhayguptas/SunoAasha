import { describe, expect, it } from 'vitest';
import { COPY, formatAskField } from '../src/lib/i18n';
import { deriveDobIso, offsetIsoDays } from '../src/lib/dates';

describe('i18n and dates', () => {
  it('provides matching Hindi and English copy bundles', () => {
    expect(COPY.hi.tagline).toBe('एक बार बोलिए, रिकॉर्ड तैयार');
    expect(COPY.en.tagline).toBe('Speak once. Records done.');
    expect(formatAskField('hi', 'weight')).toBe('वज़न (किलो में) बताइए');
    expect(formatAskField('en', 'weight')).toBe('Tell us weight in kg');
  });

  it('computes relative dates and derived DOB accurately', () => {
    expect(offsetIsoDays('2026-11-27', -1)).toBe('2026-11-26');
    expect(deriveDobIso('2026-11-27', 70, null)).toBe('2026-09-18');
    expect(deriveDobIso('2026-11-27', null, 5)).toBe('2026-06-27');
  });
});
