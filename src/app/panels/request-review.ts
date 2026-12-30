import { Component, computed, inject, input, linkedSignal, resource } from '@angular/core';

import { AffectedDuty, Decision, Reason, Replacement, ShiftRequest } from '../core/models';
import { SupervisorApi } from '../core/supervisor-api';
import { Language } from '../i18n/language';
import { RosterStore } from '../roster/roster-store';
import { BreachList } from '../ui/breach-list';

@Component({
  selector: 'app-request-review',
  imports: [BreachList],
  templateUrl: './request-review.html',
  styleUrl: './request-review.css',
})
export class RequestReview {
  protected readonly language = inject(Language);
  protected readonly store = inject(RosterStore);
  private readonly api = inject(SupervisorApi);

  readonly request = input.required<ShiftRequest>();

  protected readonly proposal = resource({
    params: () => ({ id: this.request().id, version: this.store.roster()?.version }),
    loader: ({ params }) => this.api.proposal(params.id),
  });

  protected readonly duties = computed(() =>
    this.proposal.hasValue() ? this.proposal.value().duties : [],
  );

  protected readonly breaches = computed(() =>
    this.proposal.hasValue() ? this.proposal.value().breaches : [],
  );

  protected readonly withdrawal = computed(() =>
    this.request().kind === 'withdraw' ? this.duties()[0] : undefined,
  );

  protected readonly chosen = linkedSignal(() => this.withdrawal()?.options[0]?.employee_id);

  protected readonly changedShifts = computed(
    () =>
      (this.withdrawal()?.options.find((option) => option.employee_id === this.chosen())?.changes
        .length ?? 1) - 1,
  );

  protected nameOf(employeeId: number): string {
    return this.language.nameOf(
      this.store.team()?.employees.find((employee) => employee.id === employeeId),
    );
  }

  protected shiftOf(duty: AffectedDuty): string {
    const kind = this.store.team()?.shift_types.find(({ id }) => id === duty.shift_type_id)?.kind;

    return kind ? this.language.text().shift[kind] : '';
  }

  protected reasonText(reason: Reason): string {
    return this.language.text().reason[reason.code]?.(reason.details) ?? reason.code;
  }

  protected obstacles(duty: AffectedDuty): string {
    return this.language.list(
      ...Object.entries(duty.obstacles).map(
        ([code, count]) => `${count} ${this.language.text().obstacle[code]}`,
      ),
    );
  }

  protected coverOf(option: Replacement): string {
    return this.language.text().requests.covers(this.nameOf(option.employee_id));
  }

  protected decide(decision: Decision): void {
    void this.store.decide(this.request().id, decision);
  }

  protected approveWithdrawal(): void {
    this.decide(
      this.chosen() === undefined
        ? { approve: true, leave_open: true }
        : { approve: true, replacement_id: this.chosen() },
    );
  }
}
