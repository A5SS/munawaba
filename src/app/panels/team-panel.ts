import { Component, inject, output, signal } from '@angular/core';

import { Language } from '../i18n/language';
import { RosterStore } from '../roster/roster-store';
import { Panel } from '../ui/panel';
import { LimitsForm } from './limits-form';
import { RulesForm } from './rules-form';
import { ShiftForm } from './shift-form';
import { StaffForm } from './staff-form';
import { WrittenRules } from './written-rules';

type Tab = 'rules' | 'shifts' | 'staff';

@Component({
  selector: 'app-team-panel',
  imports: [LimitsForm, Panel, RulesForm, ShiftForm, StaffForm, WrittenRules],
  template: `
    @let text = language.text().team;
    <app-panel [heading]="text.title" (closed)="closed.emit()">
      <div class="tabs" role="tablist">
        @for (name of tabs; track name) {
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="tab() === name"
            (click)="tab.set(name)"
          >
            {{ text.tabs[name] }}
          </button>
        }
      </div>
      <div role="tabpanel" [attr.aria-label]="text.tabs[tab()]">
        @switch (tab()) {
          @case ('rules') {
            <app-limits-form />
            <app-rules-form />
            <app-written-rules />
          }
          @case ('shifts') {
            @for (type of store.team()?.shift_types; track type.id) {
              <app-shift-form [type]="type" />
            }
          }
          @case ('staff') {
            <app-staff-form />
          }
        }
        @if (store.cells().size > 0) {
          <p class="hint">{{ text.applyHint }}</p>
        }
      </div>
    </app-panel>
  `,
  styles: `
    .tabs {
      display: flex;
      gap: var(--space-5);
      margin-block-end: var(--space-4);
      border-block-end: 1px solid var(--line);
    }

    [role='tab'] {
      min-height: var(--control-height);
      padding: 0;
      border: 0;
      border-block-end: 3px solid transparent;
      background: none;
      color: var(--muted);
      font-size: var(--text-s);
      font-weight: 700;
    }

    [aria-selected='true'] {
      border-block-end-color: var(--navy);
      color: var(--ink);
    }

    .hint {
      padding-block-start: var(--space-4);
      color: var(--muted);
      font-size: var(--text-s);
    }
  `,
})
export class TeamPanel {
  protected readonly language = inject(Language);
  protected readonly store = inject(RosterStore);
  protected readonly tabs: Tab[] = ['rules', 'shifts', 'staff'];
  protected readonly tab = signal<Tab>('rules');

  readonly closed = output();
}
