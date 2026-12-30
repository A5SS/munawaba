import { computed, DOCUMENT, effect, inject, PLATFORM_ID, Service, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Title } from '@angular/platform-browser';

import { parseDate } from '../core/calendar';
import { Breach, Employee } from '../core/models';
import { ar, Dictionary } from './ar';
import { en } from './en';

export type LanguageCode = 'ar' | 'en';

const STORAGE_KEY = 'munawaba-language';
const DICTIONARIES: Record<LanguageCode, Dictionary> = { ar, en };
const LOCALES: Record<LanguageCode, string> = {
  ar: 'ar-SA-u-ca-gregory-nu-latn',
  en: 'en-GB',
};

@Service()
export class Language {
  private readonly formatters = new Map<string, Intl.DateTimeFormat>();
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly inBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly code = signal<LanguageCode>('ar');
  readonly text = computed(() => DICTIONARIES[this.code()]);

  constructor() {
    effect(() => {
      this.document.documentElement.lang = this.code();
      this.document.documentElement.dir = this.code() === 'ar' ? 'rtl' : 'ltr';
      this.title.setTitle(this.text().brand);
    });
  }

  restore(): void {
    if (this.inBrowser && localStorage.getItem(STORAGE_KEY) === 'en') {
      this.code.set('en');
    }
  }

  toggle(): void {
    this.code.update((code) => (code === 'ar' ? 'en' : 'ar'));
    localStorage.setItem(STORAGE_KEY, this.code());
  }

  nameOf(employee: Employee | undefined): string {
    return (this.code() === 'ar' ? employee?.name : employee?.name_en) ?? '';
  }

  month(month: string): string {
    return this.format(`${month}-01`, { month: 'long', year: 'numeric' });
  }

  day(date: string): string {
    return this.format(date, { weekday: 'long', day: 'numeric', month: 'long' });
  }

  weekday(date: string): string {
    return this.format(date, { weekday: 'short' });
  }

  shortDay(date: string): string {
    return this.format(date, { day: 'numeric', month: 'long' });
  }

  period(from: string, to: string): string {
    return from === to ? this.day(from) : `${this.shortDay(from)} – ${this.shortDay(to)}`;
  }

  list(...parts: string[]): string {
    return parts.filter(Boolean).join(this.text().comma);
  }

  breach(breach: Breach): string {
    return this.text().breach[breach.code]?.(breach.details) ?? breach.code;
  }

  private format(date: string, options: Intl.DateTimeFormatOptions): string {
    const key = `${this.code()} ${Object.keys(options)} ${Object.values(options)}`;
    let formatter = this.formatters.get(key);

    if (!formatter) {
      formatter = new Intl.DateTimeFormat(LOCALES[this.code()], { ...options, timeZone: 'UTC' });
      this.formatters.set(key, formatter);
    }

    return formatter.format(parseDate(date));
  }
}
