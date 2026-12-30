import { Component, inject, input, signal } from '@angular/core';

import { Breach, ShiftType } from '../core/models';
import { SupervisorApi } from '../core/supervisor-api';
import { Language } from '../i18n/language';
import { RosterStore } from '../roster/roster-store';
import { BreachList } from '../ui/breach-list';

@Component({
  selector: 'app-shift-form',
  imports: [BreachList],
  templateUrl: './shift-form.html',
  styleUrl: './forms.css',
})
export class ShiftForm {
  protected readonly language = inject(Language);
  protected readonly store = inject(RosterStore);
  private readonly api = inject(SupervisorApi);

  readonly type = input.required<ShiftType>();
  protected readonly breaches = signal<Breach[]>([]);

  protected async save(event: Event, form: HTMLFormElement): Promise<void> {
    event.preventDefault();
    const values = new FormData(form);
    const text = (name: keyof ShiftType) => String(values.get(name));
    const number = (name: keyof ShiftType) => Number(values.get(name));

    const saved = await this.store.editTeam(() =>
      this.api.updateShiftType({
        ...this.type(),
        starts_at: text('starts_at'),
        ends_at: text('ends_at'),
        break_minutes: number('break_minutes'),
        ramadan_starts_at: text('ramadan_starts_at'),
        ramadan_ends_at: text('ramadan_ends_at'),
        ramadan_break_minutes: number('ramadan_break_minutes'),
        needed_on_weekdays: number('needed_on_weekdays'),
        needed_on_weekends: number('needed_on_weekends'),
      }),
    );

    this.breaches.set(
      saved ? [] : ((this.store.problem()?.details['breaches'] as Breach[] | undefined) ?? []),
    );
  }
}
