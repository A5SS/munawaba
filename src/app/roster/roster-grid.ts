import { Component, computed, ElementRef, inject, input, output, signal } from '@angular/core';

import { monthDays, MonthDay } from '../core/calendar';
import { CellBreaches, Employee, Roster, ShiftType } from '../core/models';
import { Language } from '../i18n/language';
import { cellKey, CellMap, Tally } from './cells';

export interface CellPosition {
  employeeId: number;
  date: string;
}

const NO_TALLY: Tally = { shifts: 0, nights: 0, weekends: 0 };

@Component({
  selector: 'app-roster-grid',
  templateUrl: './roster-grid.html',
  styleUrl: './roster-grid.css',
  host: { '(keydown)': 'move($event)' },
})
export class RosterGrid {
  protected readonly language = inject(Language);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly month = input.required<string>();
  readonly employees = input.required<readonly Employee[]>();
  readonly shiftTypes = input.required<readonly ShiftType[]>();
  readonly cells = input.required<CellMap>();
  readonly tallies = input.required<ReadonlyMap<number, Tally>>();
  readonly roster =
    input<Pick<Roster, 'ramadan_from' | 'ramadan_to' | 'leave' | 'breaches' | 'shortages'>>();
  readonly fresh = input<ReadonlySet<string>>(new Set());
  readonly editable = input(false);
  readonly settled = input(true);
  readonly picked = output<CellPosition>();

  protected readonly active = signal({ row: 0, column: 0 });

  protected readonly days = computed(() =>
    monthDays(this.month()).map((day) => ({ ...day, ramadan: this.isRamadan(day) })),
  );

  private readonly kinds = computed(
    () => new Map(this.shiftTypes().map((type) => [type.id, type.kind])),
  );

  private readonly leave = computed(
    () => new Set(this.roster()?.leave.map((cell) => cellKey(cell.employee_id, cell.date))),
  );

  private readonly breaches = computed(
    () =>
      new Map(this.roster()?.breaches.map((cell) => [cellKey(cell.employee_id, cell.date), cell])),
  );

  protected readonly rows = computed(() =>
    this.employees().map((employee) => ({
      employee,
      tally: this.tallies().get(employee.id) ?? NO_TALLY,
      cells: this.days().map((day) => {
        const key = cellKey(employee.id, day.date);
        const cell = this.cells().get(key);

        return {
          day,
          kind: cell ? this.kinds().get(cell.shiftTypeId) : undefined,
          leave: this.leave().has(key),
          breach: this.settled() ? this.breaches().get(key) : undefined,
          fresh: this.fresh().has(key),
        };
      }),
    })),
  );

  protected readonly staffing = computed(() => {
    const counts = new Map<string, number>();

    for (const [key, cell] of this.cells()) {
      const slot = `${cell.shiftTypeId}/${key.split('/')[1]}`;
      counts.set(slot, (counts.get(slot) ?? 0) + 1);
    }

    return this.shiftTypes().map((type) => ({
      type,
      days: this.days().map((day) => {
        const count = counts.get(`${type.id}/${day.date}`) ?? 0;
        const needed = day.weekend ? type.needed_on_weekends : type.needed_on_weekdays;

        return { day, count, short: this.settled() && this.cells().size > 0 && count < needed };
      }),
    }));
  });

  reveal(date: string): void {
    this.host.nativeElement
      .querySelector(`[data-date="${date}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }

  protected describe(
    employee: Employee,
    cell: ReturnType<typeof this.rows>[number]['cells'][number],
  ): string {
    const text = this.language.text();
    const state = cell.kind ? text.shift[cell.kind] : cell.leave ? text.leave : text.off;
    const warnings = this.warnings(cell.breach);

    return this.language.list(
      this.language.nameOf(employee),
      this.language.day(cell.day.date),
      state,
      warnings,
    );
  }

  protected pick(employeeId: number, date: string, row: number, column: number): void {
    this.active.set({ row, column });
    this.picked.emit({ employeeId, date });
  }

  protected move(event: KeyboardEvent): void {
    const forward = this.language.code() === 'ar' ? 'ArrowLeft' : 'ArrowRight';
    const backward = this.language.code() === 'ar' ? 'ArrowRight' : 'ArrowLeft';
    const steps: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      [forward]: [0, 1],
      [backward]: [0, -1],
    };
    const step = steps[event.key];

    if (!step) {
      return;
    }

    event.preventDefault();
    const { row, column } = this.active();
    const next = {
      row: clamp(row + step[0], this.employees().length),
      column: clamp(column + step[1], this.days().length),
    };
    this.active.set(next);
    this.host.nativeElement
      .querySelector<HTMLElement>(`[data-cell="${next.row}-${next.column}"]`)
      ?.focus();
  }

  private warnings(cell: CellBreaches | undefined): string {
    return this.language.list(
      ...(cell?.breaches ?? []).map((breach) => this.language.breach(breach)),
    );
  }

  private isRamadan(day: MonthDay): boolean {
    const { ramadan_from: from, ramadan_to: to } = this.roster() ?? {};

    return Boolean(from && to && day.date >= from && day.date <= to);
  }
}

function clamp(value: number, length: number): number {
  return Math.min(Math.max(value, 0), length - 1);
}
