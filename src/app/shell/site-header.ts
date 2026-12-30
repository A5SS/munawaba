import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { Language } from '../i18n/language';
import { Logo } from './logo';

@Component({
  selector: 'app-site-header',
  imports: [Logo, RouterLink, RouterLinkActive],
  template: `
    @let text = language.text();
    <div class="page bar">
      <a class="brand" routerLink="/"><app-logo /></a>
      <nav [attr.aria-label]="text.nav.label">
        <a routerLink="/roster" routerLinkActive="current" ariaCurrentWhenActive="page">{{
          text.nav.roster
        }}</a>
        <a routerLink="/my-schedule" routerLinkActive="current" ariaCurrentWhenActive="page">{{
          text.nav.schedule
        }}</a>
      </nav>
      <button type="button" class="link-button" (click)="language.toggle()">
        <span [lang]="language.code() === 'ar' ? 'en' : 'ar'">{{ text.otherLanguage }}</span>
      </button>
    </div>
  `,
  styleUrl: './site-header.css',
})
export class SiteHeader {
  protected readonly language = inject(Language);
}
