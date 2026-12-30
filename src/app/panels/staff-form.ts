import { Component, inject, signal } from '@angular/core';
import { LucidePencil, LucideTrash2 } from '@lucide/angular';

import { Employee } from '../core/models';
import { SupervisorApi } from '../core/supervisor-api';
import { Language } from '../i18n/language';
import { RosterStore } from '../roster/roster-store';

@Component({
  selector: 'app-staff-form',
  imports: [LucidePencil, LucideTrash2],
  templateUrl: './staff-form.html',
  styleUrl: './forms.css',
})
export class StaffForm {
  protected readonly language = inject(Language);
  protected readonly store = inject(RosterStore);
  private readonly api = inject(SupervisorApi);

  protected readonly editing = signal<Employee | null>(null);

  protected async save(event: Event, form: HTMLFormElement): Promise<void> {
    event.preventDefault();
    const values = new FormData(form);
    const names = { name: String(values.get('name')), name_en: String(values.get('name_en')) };
    const employee = this.editing();

    const saved = await this.store.editTeam(() =>
      employee ? this.api.renameEmployee({ ...employee, ...names }) : this.api.addEmployee(names),
    );

    if (saved) {
      this.editing.set(null);
      form.reset();
    }
  }

  protected remove(employee: Employee): void {
    void this.store.editTeam(() => this.api.removeEmployee(employee.id));
  }
}
