import { Component, computed, inject, input, output, signal, viewChild } from '@angular/core';

import { monthDays, today } from '../core/calendar';
import { Assignment, NewRequest, RequestKind } from '../core/models';
import { Language } from '../i18n/language';
import { Dialog } from '../ui/dialog';
import { ScheduleStore } from './schedule-store';

@Component({
  selector: 'app-request-form',
  imports: [Dialog],
  templateUrl: './request-form.html',
  styleUrl: './request-form.css',
})
export class RequestForm {
  protected readonly language = inject(Language);
  protected readonly store = inject(ScheduleStore);
  private readonly dialog = viewChild.required(Dialog);

  readonly kind = input.required<RequestKind>();
  readonly month = input.required<string>();
  readonly shift = input<Assignment>();
  readonly closed = output();

  protected readonly colleagueId = signal<number | null>(null);

  protected readonly heading = computed(() => {
    const text = this.language.text().mine;

    return { leave: text.leaveTitle, withdraw: text.withdrawTitle, swap: text.swapTitle }[
      this.kind()
    ];
  });

  protected readonly range = computed(() => {
    const days = monthDays(this.month());
    const first = days[0].date;

    return { from: first > today() ? first : today(), to: days[days.length - 1].date };
  });

  protected readonly leaveStart = signal<string | null>(null);

  protected readonly colleagues = computed(() => {
    const schedule = this.store.schedule();

    return (schedule?.employees ?? []).filter((employee) => employee.id !== schedule?.employee_id);
  });

  protected readonly offers = computed(() => {
    const schedule = this.store.schedule();
    const own = this.shift();
    const mine = new Map(this.store.shifts().map((shift) => [shift.date, shift.shift_type_id]));
    const theirs = (schedule?.assignments ?? []).filter(
      (shift) => shift.employee_id === this.colleagueId(),
    );
    const sameDay = theirs.find((shift) => shift.date === own?.date);

    if (sameDay) {
      return sameDay.shift_type_id === own?.shift_type_id ? [] : [sameDay];
    }

    return theirs.filter((shift) => shift.date >= today() && !mine.has(shift.date));
  });

  protected describe(shift: Assignment): string {
    const kind = this.store
      .schedule()
      ?.shift_types.find((type) => type.id === shift.shift_type_id)?.kind;

    return this.language.list(
      this.language.day(shift.date),
      kind ? this.language.text().shift[kind] : '',
    );
  }

  protected async submit(event: Event, form: HTMLFormElement): Promise<void> {
    event.preventDefault();

    if (await this.store.send(this.requestFrom(new FormData(form)))) {
      this.dialog().close();
    }
  }

  private requestFrom(values: FormData): NewRequest {
    const note = String(values.get('note') ?? '').trim() || undefined;
    const starts_on = this.shift()?.date ?? String(values.get('starts_on'));

    switch (this.kind()) {
      case 'leave':
        return { kind: 'leave', starts_on, ends_on: String(values.get('ends_on')), note };
      case 'withdraw':
        return { kind: 'withdraw', starts_on, note };
      case 'swap':
        return {
          kind: 'swap',
          starts_on,
          colleague_id: this.colleagueId() ?? 0,
          colleague_date: String(values.get('colleague_date')),
          note,
        };
    }
  }
}
