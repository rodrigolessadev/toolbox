import { describe, it, expect } from 'vitest';
import { toPascalCase, isImageIcon, resolveLucideIcon, FallbackPluginIcon } from './icons';

describe('icons utilities', () => {
  it('converts kebab-case, snake_case, and spaces to PascalCase', () => {
    expect(toPascalCase('clock-3')).toBe('Clock3');
    expect(toPascalCase('badge_check')).toBe('BadgeCheck');
    expect(toPascalCase('search code')).toBe('SearchCode');
    expect(toPascalCase('')).toBe('');
  });

  it('detects image icons correctly', () => {
    expect(isImageIcon('data:image/svg+xml;base64,abc')).toBe(true);
    expect(isImageIcon('https://example.com/icon.png')).toBe(true);
    expect(isImageIcon('http://localhost/icon.png')).toBe(true);
    expect(isImageIcon('terminal')).toBe(false);
    expect(isImageIcon(null)).toBe(false);
  });

  it('resolves known Lucide icons and returns null for unknown names', () => {
    expect(resolveLucideIcon('terminal')).not.toBeNull();
    expect(resolveLucideIcon('workflow')).not.toBeNull();
    expect(resolveLucideIcon('definitely-not-a-real-icon-xyz')).toBeNull();
    expect(resolveLucideIcon(undefined)).toBeNull();
    expect(FallbackPluginIcon).toBeDefined();
  });
});
