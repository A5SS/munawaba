import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Language } from './i18n/language';
import { SiteFooter } from './shell/site-footer';
import { SiteHeader } from './shell/site-header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteFooter, SiteHeader],
  template: `
    <a class="skip" href="#content" (click)="skip($event, main)">{{ language.text().skip }}</a>
    <app-site-header />
    <main id="content" tabindex="-1" #main><router-outlet /></main>
    <app-site-footer />
  `,
  styleUrl: './app.css',
})
export class App {
  protected readonly language = inject(Language);

  protected skip(event: Event, main: HTMLElement): void {
    event.preventDefault();
    main.focus();
  }
}
