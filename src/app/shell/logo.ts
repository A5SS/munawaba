import { Component, inject } from '@angular/core';

import { Language } from '../i18n/language';

@Component({
  selector: 'app-logo',
  template: `
    <svg viewBox="0 0 26 20" width="31" height="24" aria-hidden="true">
      <path class="morning" d="M0 0h11v6H0z" />
      <path class="evening" d="M7.5 7h11v6h-11z" />
      <path class="night" d="M15 14h11v6H15z" />
    </svg>
    <span>{{ language.text().brand }}</span>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--space-3);
      font-size: 1.375rem;
      font-weight: 700;
      line-height: 1;
    }

    .morning {
      fill: var(--logo-morning, #c3d0e0);
    }

    .evening {
      fill: var(--logo-evening, #7f9abd);
    }

    .night {
      fill: var(--logo-night, var(--ink));
    }

    :host-context([dir='rtl']) svg {
      transform: scaleX(-1);
    }
  `,
})
export class Logo {
  protected readonly language = inject(Language);
}
