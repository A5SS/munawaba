import { Component, inject, signal } from '@angular/core';
import { LucideX } from '@lucide/angular';

import { RuleDraft, RuleKind } from '../core/models';
import { SupervisorApi } from '../core/supervisor-api';
import { Language } from '../i18n/language';
import { RosterStore } from '../roster/roster-store';
import { RuleText } from './rule-text';

@Component({
  selector: 'app-rules-form',
  imports: [LucideX],
  providers: [RuleText],
  templateUrl: './rules-form.html',
  styleUrl: './forms.css',
})
export class RulesForm {
  protected readonly language = inject(Language);
  protected readonly store = inject(RosterStore);
  protected readonly ruleText = inject(RuleText);
  private readonly api = inject(SupervisorApi);

  protected readonly kinds: RuleKind[] = [
    'monthly_nights',
    'avoid_shift',
    'weekday_off',
    'keep_apart',
  ];
  protected readonly kind = signal<RuleKind>('avoid_shift');

  protected remove(id: number): void {
    void this.store.editTeam(() => this.api.removeRule(id));
  }

  protected add(event: Event, form: HTMLFormElement): void {
    event.preventDefault();
    const values = new FormData(form);
    const rule: RuleDraft = { kind: this.kind() };

    for (const field of [
      'employee_id',
      'other_employee_id',
      'shift_type_id',
      'weekday',
      'limit',
    ] as const) {
      const value = values.get(field);

      if (value) {
        rule[field] = Number(value);
      }
    }

    void this.store.editTeam(() => this.api.addRule(rule));
  }
}
