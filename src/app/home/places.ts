import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import { Language } from '../i18n/language';
import { prefersStillness } from '../roster/replay';
import { Photo } from './photo';
import { followPinned } from './pinned';

@Component({
  selector: 'app-places',
  imports: [Photo],
  template: `
    @let home = language.text().home;
    <div #stage class="stage">
      @for (photo of photos; track photo) {
        <app-photo [name]="photo" [class.shown]="current() === $index" />
      }
      <div class="page">
        <h2>{{ home.sectorsTitle }}</h2>
        <ul>
          @for (sector of home.sectors; track $index) {
            <li>
              <button
                type="button"
                [attr.aria-expanded]="current() === $index"
                (click)="choose($index)"
                (pointerenter)="preview($event, $index)"
                (focus)="current.set($index)"
              >
                {{ sector[0] }}
              </button>
              <p [hidden]="current() !== $index">{{ sector[1] }}</p>
            </li>
          }
        </ul>
      </div>
    </div>
  `,
  styleUrl: './places.css',
  host: { '[class.pinned]': 'pinned()' },
})
export class Places {
  protected readonly language = inject(Language);

  protected readonly photos = ['nurses', 'hotel', 'factory', 'control'];
  protected readonly current = signal(0);
  protected readonly pinned = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (prefersStillness() || matchMedia('(hover: hover)').matches) {
        return;
      }

      this.pinned.set(true);
      destroyRef.onDestroy(
        followPinned(this.host, this.stage().nativeElement, (progress) =>
          this.current.set(
            Math.min(this.photos.length - 1, Math.floor(progress * this.photos.length)),
          ),
        ),
      );
    });
  }

  protected choose(index: number): void {
    if (!this.pinned()) {
      this.current.set(index);
      return;
    }

    const stage = this.stage().nativeElement;
    const travel = this.host.offsetHeight - stage.offsetHeight;
    const start = this.host.getBoundingClientRect().top + scrollY;
    const offset = parseFloat(getComputedStyle(stage).top) || 0;
    scrollTo({
      top: start - offset + ((index + 0.5) / this.photos.length) * travel,
      behavior: 'smooth',
    });
  }

  protected preview(event: PointerEvent, index: number): void {
    if (event.pointerType === 'mouse') {
      this.current.set(index);
    }
  }
}
