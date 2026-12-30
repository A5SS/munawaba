import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Language } from '../i18n/language';
import { Logo } from './logo';

@Component({
  selector: 'app-site-footer',
  imports: [Logo, RouterLink],
  template: `
    @let text = language.text();
    <div class="page about">
      <app-logo />
      <p>{{ text.footer.about }}</p>
      <nav [attr.aria-label]="text.brand">
        <a routerLink="/">{{ text.nav.home }}</a>
        <a routerLink="/roster">{{ text.nav.roster }}</a>
        <a routerLink="/my-schedule">{{ text.nav.schedule }}</a>
      </nav>
    </div>
    <div class="rights">
      <p class="page">
        <span>© {{ year }} {{ text.footer.author }}. {{ text.footer.rights }}.</span>
        <a href="https://s6.sa" dir="ltr">s6.sa</a>
      </p>
    </div>
  `,
  styleUrl: './site-footer.css',
})
export class SiteFooter {
  protected readonly language = inject(Language);
  protected readonly year = 2026;
}
