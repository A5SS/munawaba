import {
  Component,
  computed,
  inject,
  input,
  output,
  resource,
  signal,
  viewChild,
} from '@angular/core';

import { ShiftType } from '../core/models';
import { SupervisorApi } from '../core/supervisor-api';
import { Language } from '../i18n/language';
import { BreachList } from '../ui/breach-list';
import { Dialog } from '../ui/dialog';
import { cellKey } from './cells';
import { CellPosition } from './roster-grid';
import { RosterStore } from './roster-store';

@Component({
  selector: 'app-cell-editor',
  imports: [BreachList, Dialog],
  templateUrl: './cell-editor.html',
  styleUrl: './cell-editor.css',
})
export class CellEditor {
  protected readonly language = inject(Language);
  protected readonly store = inject(RosterStore);
  private readonly api = inject(SupervisorApi);
  private readonly dialog = viewChild.required(Dialog);

  readonly position = input.required<CellPosition>();
  readonly closed = output();

  protected readonly selected = signal<number | null>(null);

  protected readonly current = computed(() =>
    this.store.cells().get(cellKey(this.position().employeeId, this.position().date)),
  );

  protected readonly heading = computed(() => {
    const employee = this.store
      .team()
      ?.employees.find(({ id }) => id === this.position().employeeId);

    return this.language
      .text()
      .cell.title(this.language.nameOf(employee), this.language.day(this.position().date));
  });

  protected readonly choices = resource({
    params: () => this.position(),
    loader: async ({ params }) =>
      (await this.api.cellBreaches(this.store.month(), params.employeeId, params.date))
        .breaches_by_shift,
  });

  protected breachesOf(type: ShiftType) {
    return this.choices.hasValue() ? (this.choices.value()[type.id] ?? []) : [];
  }

  protected choose(type: ShiftType): void {
    if (this.breachesOf(type).length > 0) {
      this.selected.set(type.id);
    } else {
      this.assign(type.id);
    }
  }

  protected async assign(shiftTypeId: number | null): Promise<void> {
    const { employeeId, date } = this.position();
    this.dialog().close();
    await this.store.setCell(employeeId, date, shiftTypeId);
  }
}
