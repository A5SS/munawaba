import { Component, inject, input } from '@angular/core';

import { Breach } from '../core/models';
import { Language } from '../i18n/language';
import { LAW_URL } from './law';

@Component({
  selector: 'app-breach-list',
  template: `
    <ul class="warning">
      @for (breach of breaches(); track breach.code) {
        <li>
          {{ language.breach(breach) }}
          @if (breach.article; as article) {
            <a [href]="lawUrl" target="_blank" rel="noopener">{{
              language.text().article(article)
            }}</a>
          }
        </li>
      }
    </ul>
  `,
  styles: `
    ul {
      display: grid;
      gap: var(--space-1);
      list-style: none;
    }

    a {
      display: inline-block;
      margin-inline-start: var(--space-1);
    }
  `,
})
export class BreachList {
  protected readonly language = inject(Language);
  protected readonly lawUrl = LAW_URL;

  readonly breaches = input.required<readonly Breach[]>();
}
