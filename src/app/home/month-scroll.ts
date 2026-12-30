import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import { Language } from '../i18n/language';
import { prefersStillness } from '../roster/replay';
import { MonthCanvas } from './month-canvas';
import { followPinned } from './pinned';
import { EMPLOYEES, TALLIES } from './sample';

const FILLED_AT = 0.5;
const WEEKENDS_AT = 0.75;

@Component({
  selector: 'app-month-scroll',
  imports: [MonthCanvas],
  template: `
    @let home = language.text().home;
    <div #stage class="stage">
      <div class="captions">
        @for (caption of home.month; track $index) {
          <div [class.shown]="part() === $index">
            <h2>{{ caption[0] }}</h2>
            <p>{{ caption[1] }}</p>
          </div>
        }
      </div>
      <div class="grid" aria-hidden="true">
        <ul>
          @for (row of rows; track row.employee.id) {
            <li>{{ language.nameOf(row.employee) }}</li>
          }
        </ul>
        <app-month-canvas [filled]="filled()" [part]="part()" />
        <ul class="totals">
          @for (row of rows; track row.employee.id) {
            <li>{{ part() === 2 ? row.weekends : row.nights }}</li>
          }
        </ul>
      </div>
    </div>
  `,
  styleUrl: './month-scroll.css',
  host: { '[class.moving]': 'moving()', '[attr.data-part]': 'part()' },
})
export class MonthScroll {
  protected readonly language = inject(Language);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  protected readonly moving = signal(false);
  private readonly progress = signal(1);
  protected readonly filled = computed(() => this.progress() / (FILLED_AT - 0.06));
  protected readonly part = computed(() => {
    if (!this.moving() || this.progress() < FILLED_AT) {
      return 0;
    }

    return this.progress() < WEEKENDS_AT ? 1 : 2;
  });

  protected readonly rows = EMPLOYEES.map((employee) => ({
    employee,
    nights: TALLIES.get(employee.id)?.nights ?? 0,
    weekends: TALLIES.get(employee.id)?.weekends ?? 0,
  }));

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (prefersStillness()) {
        return;
      }

      this.moving.set(true);
      destroyRef.onDestroy(
        followPinned(this.host, this.stage().nativeElement, (progress) =>
          this.progress.set(progress),
        ),
      );
    });
  }
}
