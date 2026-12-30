import { Component, input } from '@angular/core';

@Component({
  selector: 'app-photo',
  template: `
    <img
      [src]="'photos/' + name() + '.webp'"
      [srcset]="'photos/' + name() + '-small.webp 800w, photos/' + name() + '.webp 1536w'"
      [sizes]="sizes()"
      [alt]="alt()"
      [attr.loading]="eager() ? 'eager' : 'lazy'"
      [attr.fetchpriority]="eager() ? 'high' : null"
    />
  `,
  styles: `
    :host {
      display: block;
      overflow: hidden;
      background: var(--mist);
    }

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: var(--focus, center);
    }
  `,
})
export class Photo {
  readonly name = input.required<string>();
  readonly alt = input('');
  readonly sizes = input('100vw');
  readonly eager = input(false);
}
