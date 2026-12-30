import { TestBed } from '@angular/core/testing';

import { ar } from './ar';
import { en } from './en';
import { Language } from './language';

function texts(value: unknown, path = ''): Record<string, string> {
  if (typeof value === 'string') {
    return { [path]: value };
  }

  if (typeof value !== 'object' || value === null) {
    return {};
  }

  return Object.assign(
    {},
    ...Object.entries(value).map(([key, child]) => texts(child, `${path}.${key}`)),
  );
}

describe('Language', () => {
  beforeEach(() => localStorage.clear());

  it('has every text in both languages', () => {
    expect(Object.keys(texts(en)).sort()).toEqual(Object.keys(texts(ar)).sort());
    expect(Object.values(texts(en)).filter((text) => /[\u0600-\u06ff]/.test(text))).toEqual([
      en.otherLanguage,
    ]);
    expect(Object.values({ ...texts(ar), ...texts(en) }).filter((text) => !text.trim())).toEqual(
      [],
    );
  });

  it('switches language, direction and punctuation', () => {
    const language = TestBed.inject(Language);
    TestBed.tick();
    expect(document.documentElement.dir).toBe('rtl');
    expect(language.list('أ', 'ب')).toBe('أ، ب');

    language.toggle();
    TestBed.tick();
    expect(document.documentElement.dir).toBe('ltr');
    expect(language.list('a', '', 'b')).toBe('a, b');
    expect(localStorage.getItem('munawaba-language')).toBe('en');
  });

  it('explains a broken rule', () => {
    const language = TestBed.inject(Language);
    const breach = { code: 'short_rest', details: { rest: 480, limit: 660 } };

    expect(language.breach(breach as never)).toBe('ساعات الراحة بين المناوبتين 8 والحد 11');
  });
});
