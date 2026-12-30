import { Component, computed, ElementRef, inject, signal, viewChildren } from '@angular/core';

import { Language } from '../i18n/language';

const SCREENS = ['build', 'edit', 'requests', 'rules'];

@Component({
  selector: 'app-product-tour',
  template: `
    <div role="tablist" [attr.aria-label]="language.text().nav.tour">
      @for (stop of stops(); track $index) {
        <button
          #tab
          type="button"
          role="tab"
          [id]="'tour-tab-' + $index"
          [attr.aria-selected]="current() === $index"
          aria-controls="tour-panel"
          [tabindex]="current() === $index ? 0 : -1"
          (click)="current.set($index)"
          (keydown)="move($event)"
        >
          {{ stop.name }}
        </button>
      }
    </div>
    @let stop = stops()[current()];
    <div
      id="tour-panel"
      class="panel"
      role="tabpanel"
      tabindex="0"
      [attr.aria-labelledby]="'tour-tab-' + current()"
    >
      <div class="words">
        <h3>{{ stop.title }}</h3>
        <p>{{ stop.text }}</p>
        <ul>
          @for (point of stop.points; track $index) {
            <li>{{ point }}</li>
          }
        </ul>
      </div>
      <picture>
        <source
          media="(max-width: 700px)"
          [srcset]="screen() + '-phone.webp'"
          width="780"
          height="960"
        />
        <img
          [src]="screen() + '.webp'"
          [alt]="stop.image"
          width="2360"
          height="1580"
          loading="lazy"
        />
      </picture>
    </div>
  `,
  styleUrl: './product-tour.css',
})
export class ProductTour {
  protected readonly language = inject(Language);
  private readonly tabs = viewChildren<ElementRef<HTMLButtonElement>>('tab');

  protected readonly current = signal(0);
  protected readonly stops = computed(() => this.language.text().home.tour);
  protected readonly screen = computed(
    () => `screens/${this.language.code()}/${SCREENS[this.current()]}`,
  );

  protected move(event: KeyboardEvent): void {
    const forward = this.language.code() === 'ar' ? 'ArrowLeft' : 'ArrowRight';
    const backward = this.language.code() === 'ar' ? 'ArrowRight' : 'ArrowLeft';
    const step = { [forward]: 1, [backward]: -1 }[event.key];

    if (!step) {
      return;
    }

    event.preventDefault();
    this.current.update((index) => (index + step + SCREENS.length) % SCREENS.length);
    this.tabs()[this.current()].nativeElement.focus();
  }
}
