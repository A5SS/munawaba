import { inject, Service } from '@angular/core';

import { RuleDraft } from '../core/models';
import { Language } from '../i18n/language';
import { RosterStore } from '../roster/roster-store';

@Service({ autoProvided: false })
export class RuleText {
  private readonly language = inject(Language);
  private readonly store = inject(RosterStore);

  describe(rule: RuleDraft): string {
    const text = this.language.text();
    const { describe, everyone } = text.team;
    const who = rule.employee_id ? this.nameOf(rule.employee_id) : everyone;

    switch (rule.kind) {
      case 'monthly_nights':
        return describe.monthly_nights(who, rule.limit ?? 0);
      case 'avoid_shift':
        return describe.avoid_shift(who, this.shiftName(rule.shift_type_id));
      case 'weekday_off':
        return describe.weekday_off(who, text.weekday[rule.weekday ?? 0]);
      case 'keep_apart':
        return describe.keep_apart(who, this.nameOf(rule.other_employee_id));
    }
  }

  private nameOf(employeeId: number | null | undefined): string {
    return this.language.nameOf(
      this.store.team()?.employees.find((employee) => employee.id === employeeId),
    );
  }

  private shiftName(shiftTypeId: number | null | undefined): string {
    const kind = this.store.team()?.shift_types.find((type) => type.id === shiftTypeId)?.kind;

    return kind ? this.language.text().shift[kind] : '';
  }
}
