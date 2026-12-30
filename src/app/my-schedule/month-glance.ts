import { Component, computed, inject, input, output } from '@angular/core';

import { monthDays, parseDate } from '../core/calendar';
import { Assignment, ShiftType } from '../core/models';
import { Language } from '../i18n/language';

@Component({
  selector: 'app-month-glance',
  template: `
    @let text = language.text();
    <div class="weekdays" aria-hidden="true">
      @for (letter of text.weekdayLetter; track $index) {
        <span>{{ letter }}</span>
      }
    </div>
    <div class="days">
      @for (day of days(); track day.date) {
        <button
          type="button"
          [class]="day.kind ?? ''"
          [class.fresh]="fresh().has(day.date)"
          [style.grid-column-start]="$first ? firstColumn() : null"
          [attr.aria-label]="
            language.list(language.day(day.date), day.kind ? text.shift[day.kind] : text.off)
          "
          (click)="picked.emit(day.date)"
        >
          <b>{{ day.number }}</b>
          <span>{{ day.kind ? text.shift[day.kind] : '' }}</span>
        </button>
      }
    </div>
  `,
  styleUrl: './month-glance.css',
})
export class MonthGlance {
  protected readonly language = inject(Language);

  readonly month = input.required<string>();
  readonly shifts = input.required<readonly Assignment[]>();
  readonly shiftTypes = input.required<readonly ShiftType[]>();
  readonly fresh = input<ReadonlySet<string>>(new Set());
  readonly picked = output<string>();

  protected readonly firstColumn = computed(() => parseDate(`${this.month()}-01`).getUTCDay() + 1);

  protected readonly days = computed(() => {
    const kinds = new Map(this.shiftTypes().map((type) => [type.id, type.kind]));
    const shifts = new Map(
      this.shifts().map((shift) => [shift.date, kinds.get(shift.shift_type_id)]),
    );

    return monthDays(this.month()).map((day) => ({ ...day, kind: shifts.get(day.date) }));
  });
}
