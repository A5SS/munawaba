import { Component, inject } from '@angular/core';

import { Language } from '../i18n/language';
import { EMPLOYEES, TALLIES } from './sample';

@Component({
  selector: 'app-balance-chart',
  template: `
    @let text = language.text();
    <p class="key">
      <span><i class="night"></i>{{ text.roster.nights }}</span>
      <span><i class="weekend"></i>{{ text.roster.weekends }}</span>
    </p>
    <ul>
      @for (row of rows; track row.employee.id) {
        <li>
          <span class="name">{{ language.nameOf(row.employee) }}</span>
          <span class="marks" aria-hidden="true">
            @for (mark of row.nights; track $index) {
              <i class="night"></i>
            } @empty {
              <span class="exempt">{{ text.home.balanceExempt }}</span>
            }
          </span>
          <span class="marks" aria-hidden="true">
            @for (mark of row.weekends; track $index) {
              <i class="weekend"></i>
            }
          </span>
          <span class="visually-hidden">
            {{ text.roster.nights }} {{ row.nights.length }}, {{ text.roster.weekends }}
            {{ row.weekends.length }}
          </span>
        </li>
      }
    </ul>
  `,
  styleUrl: './balance-chart.css',
})
export class BalanceChart {
  protected readonly language = inject(Language);

  protected readonly rows = EMPLOYEES.map((employee) => ({
    employee,
    nights: Array(TALLIES.get(employee.id)?.nights ?? 0).fill(0),
    weekends: Array(TALLIES.get(employee.id)?.weekends ?? 0).fill(0),
  }));
}
