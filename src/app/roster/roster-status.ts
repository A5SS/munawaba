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
    const tallies = (this.store.team()?.employees ?? []).map(
      ({ id }) => this.store.tallies().get(id) ?? { nights: 0, weekends: 0 },
    );

    return {
      nights: gap(tallies.map((t) => t.nights)),
      weekends: gap(tallies.map((t) => t.weekends)),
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
