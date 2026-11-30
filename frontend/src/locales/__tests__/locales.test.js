import { describe, it, expect } from 'vitest';
import en from '../en.json';
import hi from '../hi.json';

function collectKeys(obj, prefix = '') {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeys(v, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}

describe('i18n locale parity', () => {
  it('en.json and hi.json have identical key sets', () => {
    const enKeys = collectKeys(en);
    const hiKeys = collectKeys(hi);
    expect(enKeys).toEqual(hiKeys);
    expect(enKeys.length).toBeGreaterThan(50);
  });
});
