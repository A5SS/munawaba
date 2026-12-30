import { Component, inject, signal } from '@angular/core';

import { ApiProblem } from '../core/api';
import { currentMonth, shiftMonth } from '../core/calendar';
import { SupervisorApi } from '../core/supervisor-api';
import { Language } from '../i18n/language';
import { MySchedule } from './my-schedule';

@Component({
  selector: 'app-my-schedule-page',
  imports: [MySchedule],
  template: `
    @let text = language.text();
    <h1>{{ language.month(month) }}</h1>
    @if (employeeId(); as id) {
      <app-my-schedule
        [employeeId]="id"
        [month]="month"
        (employeeChange)="employeeId.set($event)"
      />
      <p class="demo">{{ text.demo }}</p>
    } @else if (problem(); as code) {
      <div class="warning" role="alert">
        <p>{{ text.problem[code] ?? text.problem['unexpected'] }}</p>
        <button type="button" class="link-button" (click)="open()">{{ text.retry }}</button>
      </div>
    } @else {
      <p class="demo" role="status">{{ text.loading }}</p>
    }
  `,
  styles: `
    :host {
      display: block;
      width: min(100%, 520px);
      margin-inline: auto;
      padding-block: var(--space-4) var(--space-6);
    }

    h1,
    .demo {
      padding-inline: var(--space-4);
      color: var(--muted);
      font-size: var(--text-s);
      font-weight: 400;
    }

    .warning {
      margin: var(--space-4);
    }
  `,
})
export class MySchedulePage {
  protected readonly language = inject(Language);
  private readonly api = inject(SupervisorApi);

  protected readonly month = shiftMonth(currentMonth(), 1);
  protected readonly employeeId = signal<number | null>(null);
  protected readonly problem = signal<string | null>(null);

  constructor() {
    void this.open();
  }

  protected async open(): Promise<void> {
    this.problem.set(null);

    try {
      this.employeeId.set((await this.api.team()).employees[0].id);
    } catch (failure) {
      this.problem.set(failure instanceof ApiProblem ? failure.code : 'unexpected');
    }
  }
}
