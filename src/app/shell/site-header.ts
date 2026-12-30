import { Location } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LucideMenu, LucideX } from '@lucide/angular';
import { filter, map } from 'rxjs';

import { Language } from '../i18n/language';
import { Logo } from './logo';
import { SECTIONS } from './sections';

const isHome = (url: string) => /^\/?([?#]|$)/.test(url);

@Component({
  selector: 'app-site-header',
  imports: [Logo, LucideMenu, LucideX, RouterLink, RouterLinkActive],
  template: `
    @let text = language.text();
    <div class="page bar" [class.wide]="!onHome()">
      <a class="brand" routerLink="/" [attr.aria-label]="text.brand"><app-logo /></a>
      @if (onHome()) {
        <nav
          id="sections"
          class="sections"
          [class.open]="open()"
          [attr.aria-label]="text.nav.label"
        >
          @for (section of sections; track section) {
            <a routerLink="/" [fragment]="section" (click)="open.set(false)">{{
              text.nav[section]
            }}</a>
          }
        </nav>
      } @else {
        <nav [attr.aria-label]="text.nav.label">
          <a routerLink="/roster" routerLinkActive="current" ariaCurrentWhenActive="page">{{
            text.nav.roster
          }}</a>
          <a routerLink="/my-schedule" routerLinkActive="current" ariaCurrentWhenActive="page">{{
            text.nav.schedule
          }}</a>
        </nav>
      }
      <button type="button" class="link-button" (click)="language.toggle()">
        <span [lang]="language.code() === 'ar' ? 'en' : 'ar'">{{ text.otherLanguage }}</span>
      </button>
      @if (onHome()) {
        <a class="button primary start" routerLink="/roster">{{ text.nav.start }}</a>
        <button
          type="button"
          class="button icon-only menu"
          aria-controls="sections"
          [attr.aria-label]="text.nav.menu"
          [attr.aria-expanded]="open()"
          (click)="open.set(!open())"
        >
          @if (open()) {
            <svg lucideX size="20"></svg>
          } @else {
            <svg lucideMenu size="20"></svg>
          }
        </button>
      }
    </div>
  `,
  styleUrl: './site-header.css',
  host: {
    '[class.clear]': 'onHome() && atTop() && !open()',
    '(keydown.escape)': 'open.set(false)',
    '(window:scroll)': 'atTop.set(isAtTop())',
  },
})
export class SiteHeader {
  protected readonly language = inject(Language);
  private readonly router = inject(Router);

  protected readonly sections = SECTIONS;
  protected readonly open = signal(false);
  protected readonly atTop = signal(true);
  protected readonly onHome = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => isHome(event.urlAfterRedirects)),
    ),
    { initialValue: isHome(inject(Location).path()) },
  );

  protected isAtTop(): boolean {
    return scrollY < 40;
  }
}
