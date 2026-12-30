import {
  Component,
  computed,
  ElementRef,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';

import { daysBetween, monthDays, today } from '../core/calendar';
import { Assignment, RequestKind, ShiftRequest } from '../core/models';
import { SupervisorApi } from '../core/supervisor-api';
import { Language } from '../i18n/language';
import { prefersStillness } from '../roster/replay';
import { MonthGlance } from './month-glance';
import { RequestForm } from './request-form';
import { ScheduleStore } from './schedule-store';

export interface OpenForm {
  kind: RequestKind;
  shift?: Assignment;
}

@Component({
  selector: 'app-my-schedule',
  imports: [MonthGlance, RequestForm],
  providers: [ScheduleStore],
  templateUrl: './my-schedule.html',
  styleUrl: './my-schedule.css',
})
export class MySchedule {
  protected readonly language = inject(Language);
  protected readonly store = inject(ScheduleStore);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly supervisor = inject(SupervisorApi);

  readonly employeeId = input.required<number>();
  readonly month = input.required<string>();
  readonly employeeChange = output<number>();

  protected readonly form = signal<OpenForm | null>(null);
  protected readonly preparing = signal(false);

  protected readonly next = computed(() => this.store.upcoming()[0]);

  protected readonly nights = computed(
    () => this.store.shifts().filter((shift) => this.typeOf(shift)?.kind === 'night').length,
  );

  protected readonly days = computed(() => {
    const schedule = this.store.schedule();
    const shifts = new Map(this.store.shifts().map((shift) => [shift.date, shift]));
    const leave = new Set(
      schedule?.leave.flatMap((period) =>
        daysBetween(period.starts_on.slice(0, 10), period.ends_on.slice(0, 10)),
      ),
    );

    return monthDays(this.month())
      .filter((day) => day.date >= today())
      .map((day) => {
        const shift = shifts.get(day.date);

        return {
          ...day,
          shift,
          kind: shift && this.typeOf(shift)?.kind,
          leave: leave.has(day.date),
          fresh: this.store.fresh().has(day.date),
          pending: this.pendingOn(day.date),
        };
      });
  });

  constructor() {
    effect(() => {
      const employeeId = this.employeeId();
      const month = this.month();
      untracked(() => {
        this.form.set(null);
        void this.store.open(employeeId, month);
      });
    });
  }

  protected show(date: string): void {
    this.host
      .querySelector(`li[data-date="${date}"]`)
      ?.scrollIntoView({ block: 'center', behavior: prefersStillness() ? 'auto' : 'smooth' });
  }

  protected typeOf(shift: Assignment) {
    return this.store.schedule()?.shift_types.find((type) => type.id === shift.shift_type_id);
  }

  protected hoursOf(shift: Assignment): string {
    const type = this.typeOf(shift);
    const { ramadan_from: from, ramadan_to: to } = this.store.schedule() ?? {};
    const ramadan = from && to && shift.date >= from && shift.date <= to;

    if (!type) {
      return '';
    }

    const { times } = this.language.text();

    return ramadan
      ? times(type.ramadan_starts_at, type.ramadan_ends_at)
      : times(type.starts_at, type.ends_at);
  }

  protected pendingOn(date: string): boolean {
    return (this.store.schedule()?.requests ?? []).some(
      (request) =>
        request.status === 'pending' && date >= request.starts_on && date <= request.ends_on,
    );
  }

  protected summary(request: ShiftRequest): string {
    const text = this.language.text().requests;
    const period = this.language.period(request.starts_on, request.ends_on);
    const colleague = this.store
      .schedule()
      ?.employees.find((employee) => employee.id === request.colleague_id);

    return colleague && request.colleague_date
      ? `${period} ${text.swapWith(this.language.nameOf(colleague), this.language.day(request.colleague_date))}`
      : period;
  }

  protected async prepareRoster(): Promise<void> {
    this.preparing.set(true);

    try {
      await this.supervisor.build(this.month());
      await this.supervisor.publish(this.month());
    } finally {
      await this.store.refresh();
      this.preparing.set(false);
    }
  }
}
