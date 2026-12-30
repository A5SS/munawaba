import { Component, computed, inject } from '@angular/core';

import { Language } from '../i18n/language';
import { BreachList } from '../ui/breach-list';
import { RosterStore } from './roster-store';

@Component({
  selector: 'app-roster-status',
  imports: [BreachList],
  templateUrl: './roster-status.html',
  styleUrl: './roster-status.css',
})
export class RosterStatus {
  protected readonly language = inject(Language);
  protected readonly store = inject(RosterStore);

  protected readonly gaps = computed(() => {
    const team = this.store.team();
    const night = team?.shift_types.find((type) => type.kind === 'night')?.id;
    const exempt = new Set(
      team?.rules
        .filter((rule) => rule.kind === 'avoid_shift' && rule.shift_type_id === night)
        .map((rule) => rule.employee_id),
    );
    const employees = team?.employees ?? [];
    const count = (id: number, measure: 'nights' | 'weekends') =>
      this.store.tallies().get(id)?.[measure] ?? 0;

    return {
      nights: gap(
        employees.filter(({ id }) => !exempt.has(id)).map(({ id }) => count(id, 'nights')),
      ),
      weekends: gap(employees.map(({ id }) => count(id, 'weekends'))),
    };
  });

  protected readonly shortages = computed(() => {
    const text = this.language.text();

    return (this.store.roster()?.shortages ?? []).map((shortage) => {
      const kind = this.store
        .team()
        ?.shift_types.find(({ id }) => id === shortage.shift_type_id)?.kind;

      return {
        title: text.roster.shortageLine(
          kind ? text.shift[kind] : '',
          this.language.day(shortage.date),
          shortage.missing,
        ),
        obstacles: Object.entries(shortage.obstacles).map(
          ([code, count]) => `${count} ${text.obstacle[code]}`,
        ),
      };
    });
  });

  protected readonly breaches = computed(() =>
    (this.store.roster()?.breaches ?? []).map((cell) => ({
      title: this.language
        .text()
        .cell.title(this.nameOf(cell.employee_id), this.language.day(cell.date)),
      breaches: cell.breaches,
    })),
  );

  private nameOf(employeeId: number): string {
    return this.language.nameOf(
      this.store.team()?.employees.find((employee) => employee.id === employeeId),
    );
  }
}

function gap(values: number[]): number {
  return values.length === 0 ? 0 : Math.max(...values) - Math.min(...values);
}
