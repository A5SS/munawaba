import { afterNextRender, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Language } from '../i18n/language';
import { prefersStillness } from '../roster/replay';
import { Photo } from './photo';
import { DATES, EMPLOYEES, SHIFT_TYPES, shiftOn } from './sample';

const SHOWN_DATE = DATES[5];
const TOUR_STEP_MS = 3200;

@Component({
  selector: 'app-day-hero',
  imports: [Photo, RouterLink],
  template: `
    @let home = language.text().home;
    <app-photo name="day" [eager]="true" />
    <div class="page words">
      <h1>
        @for (line of home.title; track $index) {
          <span>{{ line }}</span>
        }
      </h1>
      <p>{{ home.lead }}</p>
      <div class="doors">
        <a class="button light" routerLink="/roster">{{ home.trySupervisor }}</a>
        <a class="button outline" routerLink="/my-schedule">{{ home.tryEmployee }}</a>
      </div>
    </div>
    <div class="shifts" role="group" [attr.aria-label]="home.shiftsLabel">
      @for (shift of shifts(); track shift.kind) {
        <button
          type="button"
          [attr.aria-pressed]="shown() === shift.kind"
          (click)="choose(shift.kind)"
          (pointerenter)="preview($event, shift.kind)"
          (pointerleave)="preview($event, null)"
        >
          <span class="head">
            <strong>{{ shift.name }}</strong>
            @if (current() === shift.kind) {
              <em>{{ home.now }} {{ clock() }}</em>
            }
          </span>
          <span class="hours">{{ shift.hours }}</span>
          <span class="names">{{ shift.names }}</span>
        </button>
      }
    </div>
  `,
  styleUrl: './day-hero.css',
  host: { '[attr.data-shift]': 'shown()' },
})
export class DayHero {
  protected readonly language = inject(Language);

  protected readonly clock = signal('');
  protected readonly chosen = signal<string | null>(null);
  private readonly toured = signal<string | null>(null);
  private tour = 0;
  protected readonly current = computed(() => this.shiftAt(this.clock()));
  protected readonly shown = computed(() => this.chosen() ?? this.toured() ?? this.current());
  protected readonly shifts = computed(() =>
    SHIFT_TYPES.map((type) => ({
      kind: type.kind,
      name: this.language.text().home.shiftNames[type.kind],
      hours: this.language.text().home.hours(type.starts_at, type.ends_at),
      names: this.language.list(
        ...EMPLOYEES.filter((employee) => shiftOn(employee.id, SHOWN_DATE) === type).map(
          (employee) => this.language.nameOf(employee),
        ),
      ),
    })),
  );

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const tick = () => this.clock.set(new Date().toTimeString().slice(0, 5));
      const timer = setInterval(tick, 15_000);
      tick();
      this.showWholeDay();
      destroyRef.onDestroy(() => {
        clearInterval(timer);
        clearInterval(this.tour);
      });
    });
  }

  protected choose(kind: string): void {
    clearInterval(this.tour);
    this.chosen.set(kind);
  }

  protected preview(event: PointerEvent, kind: string | null): void {
    if (event.pointerType === 'mouse') {
      this.chosen.set(kind);
    }
  }

  private showWholeDay(): void {
    if (prefersStillness() || !matchMedia('(max-width: 760px)').matches) {
      return;
    }

    const kinds = SHIFT_TYPES.map((type) => type.kind);
    const start = kinds.findIndex((kind) => kind === this.current());
    let step = 0;

    this.tour = window.setInterval(() => {
      step++;
      this.toured.set(kinds[(start + step) % kinds.length]);

      if (step === kinds.length) {
        clearInterval(this.tour);
      }
    }, TOUR_STEP_MS);
  }

  private shiftAt(time: string): string | null {
    if (!time) {
      return null;
    }

    const started = SHIFT_TYPES.filter((type) => type.starts_at <= time);
    return (started.at(-1) ?? SHIFT_TYPES[SHIFT_TYPES.length - 1]).kind;
  }
}
