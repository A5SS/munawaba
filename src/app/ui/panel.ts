import { Component, inject, input, output } from '@angular/core';
import { LucideX } from '@lucide/angular';

import { Language } from '../i18n/language';

@Component({
  selector: 'app-panel',
  imports: [LucideX],
  template: `
    <aside [attr.aria-label]="heading()">
      <header>
        <h2>{{ heading() }}</h2>
        <button
          type="button"
          class="button icon-only"
          [attr.aria-label]="language.text().close"
          (click)="closed.emit()"
        >
          <svg lucideX size="18"></svg>
        </button>
      </header>
      <ng-content />
    </aside>
  `,
  styles: `
    aside {
      padding: var(--space-3) var(--space-5) var(--space-6);
    }

    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-block-end: var(--space-3);
    }

    h2 {
      font-size: var(--text-l);
    }

    .button {
      border-color: transparent;
    }
  `,
})
export class Panel {
  protected readonly language = inject(Language);

  readonly heading = input.required<string>();
  readonly closed = output();
}
