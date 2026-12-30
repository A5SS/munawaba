import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from '@angular/core';

import { parseDate } from '../core/calendar';
import { Language } from '../i18n/language';
import { prefersStillness } from '../roster/replay';
import { DATES, EMPLOYEES, placementOf, shiftOn, TALLIES } from './sample';

const FILLED_AT = 0.5;
const WEEKENDS_AT = 0.76;

@Component({
  selector: 'app-month-scroll',
  template: `
    @let home = language.text().home;
    <div class="stage">
      <div class="captions">
        @for (caption of home.month; track $index) {
          <div [class.shown]="part() === $index">
            <h2>{{ caption[0] }}</h2>
            <p>{{ caption[1] }}</p>
          </div>
        }
      </div>
      <div class="grid" aria-hidden="true">
        @for (row of rows; track row.employee.id) {
          <div class="row">
            <span class="name">{{ language.nameOf(row.employee) }}</span>
            @for (cell of row.cells; track $index) {
              <i [class]="cell.kind" [class.weekend]="cell.weekend" [style.--at]="cell.at"></i>
            }
            <b>{{ part() === 2 ? row.weekends : row.nights }}</b>
          </div>
        }
      </div>
    </div>
  `,
  styleUrl: './month-scroll.css',
  host: { '[class.moving]': 'moving()', '[attr.data-part]': 'part()' },
})
export class MonthScroll {
  protected readonly language = inject(Language);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly moving = signal(false);
  private readonly progress = signal(1);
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
    cells: DATES.map((date) => ({
      kind: shiftOn(employee.id, date)?.kind ?? 'off',
      weekend: parseDate(date).getUTCDay() >= 5,
      at: placementOf(employee.id, date),
    })),
  }));

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (prefersStillness()) {
        return;
      }

      const follow = () => {
        const box = this.host.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight)));
        this.progress.set(progress);
        this.host.style.setProperty('--filled', String(progress / (FILLED_AT - 0.06)));
      };

      this.moving.set(true);
      addEventListener('scroll', follow, { passive: true });
      follow();
      destroyRef.onDestroy(() => removeEventListener('scroll', follow));
    });
  }
}
