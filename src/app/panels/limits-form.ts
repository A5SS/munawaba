import { Component, computed, inject } from '@angular/core';

import { monthDays, ramadanDays } from '../core/calendar';
import { HoursStandard, TeamSettings } from '../core/models';
import { SupervisorApi } from '../core/supervisor-api';
import { Language } from '../i18n/language';
import { RosterStore } from '../roster/roster-store';

@Component({
  selector: 'app-limits-form',
  template: `
    @let text = language.text().team;
    @if (store.team()?.settings; as settings) {
      <h3>{{ text.limits }}</h3>
      <label class="field">
        <span>{{ text.standard }}</span>
        <select #standard (change)="save({ hours_standard: asStandard(standard.value) })">
          @for (option of standards; track option) {
            <option [value]="option" [selected]="settings.hours_standard === option">
              {{ text.standards[option] }}
            </option>
          }
        </select>
      </label>
      <div class="pair">
        <label class="field">
          <span>{{ text.minRest }}</span>
          <input
            #rest
            type="number"
            min="8"
            max="24"
            [value]="settings.min_rest_hours"
            (change)="rest.reportValidity() && save({ min_rest_hours: rest.valueAsNumber })"
          />
        </label>
        <label class="field">
          <span>{{ text.maxDays }}</span>
          <input
            #days
            type="number"
            min="2"
            max="6"
            [value]="settings.max_consecutive_days"
            (change)="days.reportValidity() && save({ max_consecutive_days: days.valueAsNumber })"
          />
        </label>
      </div>
    }
    <label class="check">
      <input type="checkbox" #apply [checked]="ramadan()" (change)="toggleRamadan(apply.checked)" />
      <strong>{{ text.ramadanApply }}</strong>
    </label>
    @if (ramadan(); as range) {
      <div class="pair">
        <label class="field">
          <span>{{ text.from }}</span>
          <input
            #from
            type="date"
            [value]="range.from"
            [max]="range.to"
            (change)="from.reportValidity() && store.setRamadan(from.value, range.to)"
          />
        </label>
        <label class="field">
          <span>{{ text.to }}</span>
          <input
            #to
            type="date"
            [value]="range.to"
            [min]="range.from"
            (change)="to.reportValidity() && store.setRamadan(range.from, to.value)"
          />
        </label>
      </div>
      <p class="note">{{ text.ramadanNote }}</p>
    }
  `,
  styleUrl: './forms.css',
})
export class LimitsForm {
  protected readonly language = inject(Language);
  protected readonly store = inject(RosterStore);
  private readonly api = inject(SupervisorApi);
  protected readonly standards: HoursStandard[] = ['daily', 'weekly'];

  protected readonly ramadan = computed(() => {
    const roster = this.store.roster();

    return roster?.ramadan_from && roster.ramadan_to
      ? { from: roster.ramadan_from, to: roster.ramadan_to }
      : null;
  });

  protected asStandard(value: string): HoursStandard {
    return value === 'weekly' ? 'weekly' : 'daily';
  }

  protected save(settings: Partial<TeamSettings>): void {
    void this.store.editTeam(() => this.api.updateSettings(settings));
  }

  protected toggleRamadan(apply: boolean): void {
    const days = monthDays(this.store.month());
    const range = ramadanDays(this.store.month()) ?? {
      from: days[0].date,
      to: days[days.length - 1].date,
    };

    void this.store.setRamadan(apply ? range.from : null, apply ? range.to : null);
  }
}
