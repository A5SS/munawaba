import { Component, computed, inject, linkedSignal, output } from '@angular/core';

import { ShiftRequest } from '../core/models';
import { Language } from '../i18n/language';
import { RosterStore } from '../roster/roster-store';
import { Panel } from '../ui/panel';
import { RequestReview } from './request-review';

@Component({
  selector: 'app-requests-panel',
  imports: [Panel, RequestReview],
  templateUrl: './requests-panel.html',
  styleUrl: './requests-panel.css',
})
export class RequestsPanel {
  protected readonly language = inject(Language);
  protected readonly store = inject(RosterStore);

  readonly closed = output();

  protected readonly decided = computed(() =>
    this.store.requests().filter((request) => request.status !== 'pending'),
  );

  protected readonly open = linkedSignal<number | undefined>(() => this.store.pending()[0]?.id);

  protected nameOf(employeeId: number | null): string {
    return this.language.nameOf(
      this.store.team()?.employees.find((employee) => employee.id === employeeId),
    );
  }

  protected summary(request: ShiftRequest): string {
    const period = this.language.period(request.starts_on, request.ends_on);

    return request.kind === 'swap' && request.colleague_date
      ? `${period} ${this.language
          .text()
          .requests.swapWith(
            this.nameOf(request.colleague_id),
            this.language.day(request.colleague_date),
          )}`
      : period;
  }
}
