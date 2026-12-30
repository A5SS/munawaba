import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Language } from '../i18n/language';
import { Logo } from './logo';
import { SECTIONS } from './sections';

@Component({
  selector: 'app-site-footer',
  imports: [Logo, RouterLink],
  template: `
    @let text = language.text();
    <div class="page columns">
      <div class="about">
        <app-logo />
        <p>{{ text.footer.about }}</p>
      </div>
      <nav [attr.aria-label]="text.footer.site">
        <h2>{{ text.footer.site }}</h2>
        @for (section of sections; track section) {
          <a routerLink="/" [fragment]="section">{{ text.nav[section] }}</a>
        }
      </nav>
      <nav [attr.aria-label]="text.footer.trial">
        <h2>{{ text.footer.trial }}</h2>
        <a routerLink="/roster">{{ text.nav.roster }}</a>
        <a routerLink="/my-schedule">{{ text.nav.schedule }}</a>
      </nav>
      <div class="links">
        <h2>{{ text.footer.developer }}</h2>
        <a href="https://s6.sa">{{ text.footer.author }}</a>
      </div>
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
  protected readonly sections = SECTIONS;
  protected readonly year = 2026;
}
